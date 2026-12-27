/* =========================================================================
   GoAura v3 — Unified Real-Time Database & Auth Adapter
   Supports:
     • Live Firebase Auth (Google Sign-In) + Cloud Firestore when configured
     • Seamless Local Sync fallback (localStorage + BroadcastChannel) across
       Customer (/), B2B (/b2b), and Dual Admin Studio (/admin-studio) tabs
   ========================================================================= */
(function (global) {
  'use strict';

  const PREFIX = 'goaura_v3_';
  const CHANNEL_NAME = 'goaura_v3_realtime_sync';
  const channel = (typeof BroadcastChannel !== 'undefined') ? new BroadcastChannel(CHANNEL_NAME) : null;
  const listeners = new Set();

  let fbApp = null;
  let fbAuth = null;
  let fbDb = null;
  let fbReady = false;
  let fbMode = 'local'; // 'local' | 'firebase'

  const KEYS = {
    products: PREFIX + 'products',
    categories: PREFIX + 'categories',
    customerSettings: PREFIX + 'customer_settings',
    b2bSettings: PREFIX + 'b2b_settings',
    faqs: PREFIX + 'faqs',
    plans: PREFIX + 'plans',
    customers: PREFIX + 'customers',       // registered/logged-in customer profiles
    b2bAccounts: PREFIX + 'b2b_accounts',  // hospitality partner accounts
    sessions: PREFIX + 'sessions',         // login & activity tracking
    orders: PREFIX + 'orders',             // customer orders
    b2bQuotes: PREFIX + 'b2b_quotes',      // B2B quotes & standing orders
    quizResults: PREFIX + 'quiz_results',  // customer & B2B quiz completions
    chatLogs: PREFIX + 'chat_logs',        // Broccy & Chef Desk transcripts
    inquiries: PREFIX + 'inquiries',       // About Us / contact messages
    currentCustomer: PREFIX + 'active_customer',
    currentB2b: PREFIX + 'active_b2b',
    customerTemplate: PREFIX + 'customer_template',
    b2bTemplate: PREFIX + 'b2b_template',
    adminTemplate: PREFIX + 'admin_template',
    activityLog: PREFIX + 'activity_log',
    adminHash: PREFIX + 'admin_pass_hash'  // SHA-256 hash for local preview mode only
  };

  function safeRead(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed === null || parsed === undefined ? fallback : parsed;
    } catch (e) {
      return fallback;
    }
  }

  function safeWrite(key, value, broadcast = true) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      if (broadcast && channel) {
        channel.postMessage({ key, ts: Date.now() });
      }
      listeners.forEach(fn => {
        try { fn(key, value); } catch (e) {}
      });
    } catch (e) {
      console.warn('GoAuraDB storage write failed:', e);
    }
  }

  if (channel) {
    channel.onmessage = (ev) => {
      if (!ev || !ev.data || !ev.data.key) return;
      const key = ev.data.key;
      listeners.forEach(fn => {
        try { fn(key, safeRead(key, null)); } catch (e) {}
      });
    };
  }
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', (ev) => {
      if (!ev.key || !ev.key.startsWith(PREFIX)) return;
      listeners.forEach(fn => {
        try { fn(ev.key, safeRead(ev.key, null)); } catch (e) {}
      });
    });
  }

  // SHA-256 helper for local admin workspace passphrase (never stores plaintext!)
  async function sha256(text) {
    if (window.crypto && window.crypto.subtle) {
      const buf = new TextEncoder().encode('goaura_v3_salt::' + text);
      const digest = await window.crypto.subtle.digest('SHA-256', buf);
      return Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, '0')).join('');
    }
    // Fallback deterministic hash only if SubtleCrypto unavailable
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) {
      h ^= text.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return 'fb_' + (h >>> 0).toString(16);
  }

  // Structured Firestore error logger matching Firebase guidelines
  function logFirestoreError(operationType, path, err) {
    const info = {
      error: err && err.message ? err.message : String(err),
      operationType,
      path,
      authInfo: fbAuth && fbAuth.currentUser ? {
        userId: fbAuth.currentUser.uid,
        email: fbAuth.currentUser.email,
        emailVerified: fbAuth.currentUser.emailVerified
      } : null
    };
    console.error('FirestoreErrorInfo:', JSON.stringify(info));
    return info;
  }

  // Optional dynamic Firebase initialization (only when real config is supplied)
  async function initFirebaseIfConfigured() {
    if (fbReady) return fbMode;
    let cfg = global.GOAURA_FIREBASE_CONFIG || {};
    if ((!cfg.apiKey || !cfg.projectId) && global.GOAURA_AUTOLOAD_FIREBASE_CONFIG === true) {
      // Attempt loading firebase-applet-config.json when auto-load is enabled
      try {
        const base = global.GOAURA_BASE_PATH || '.';
        const res = await fetch(`${base}/firebase-applet-config.json`, { cache: 'no-store' });
        if (res.ok) {
          const json = await res.json();
          if (json && json.apiKey && json.projectId) cfg = json;
        }
      } catch (e) { /* offline / missing config -> stay in local sync mode */ }
    }

    if (!cfg.apiKey || !cfg.projectId) {
      fbReady = true;
      fbMode = 'local';
      return 'local';
    }

    try {
      const [{ initializeApp }, authMod, fsMod] = await Promise.all([
        import('https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js'),
        import('https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js'),
        import('https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js')
      ]);
      fbApp = initializeApp(cfg);
      fbAuth = authMod.getAuth(fbApp);
      fbDb = cfg.firestoreDatabaseId
        ? fsMod.getFirestore(fbApp, cfg.firestoreDatabaseId)
        : fsMod.getFirestore(fbApp);
      global.GOAURA_FB = { app: fbApp, auth: fbAuth, db: fbDb, authMod, fsMod, config: cfg };
      fbMode = 'firebase';
      fbReady = true;
      return 'firebase';
    } catch (err) {
      console.warn('Firebase SDK could not load; using Local Sync Mode:', err.message);
      fbReady = true;
      fbMode = 'local';
      return 'local';
    }
  }

  async function mirrorToFirestore(collectionName, docId, data) {
    if (fbMode !== 'firebase' || !global.GOAURA_FB) return;
    const { db, fsMod } = global.GOAURA_FB;
    try {
      await fsMod.setDoc(fsMod.doc(db, collectionName, docId), {
        ...data,
        updatedAt: fsMod.serverTimestamp ? fsMod.serverTimestamp() : new Date().toISOString()
      }, { merge: true });
    } catch (err) {
      logFirestoreError('write', `${collectionName}/${docId}`, err);
    }
  }

  async function signInWithGoogle() {
    const mode = await initFirebaseIfConfigured();
    if (mode !== 'firebase' || !global.GOAURA_FB) {
      return { ok: false, reason: 'firebase_not_configured' };
    }
    try {
      const { auth, authMod } = global.GOAURA_FB;
      const provider = new authMod.GoogleAuthProvider();
      const result = await authMod.signInWithPopup(auth, provider);
      return {
        ok: true,
        user: {
          uid: result.user.uid,
          name: result.user.displayName || result.user.email.split('@')[0],
          email: result.user.email,
          emailVerified: result.user.emailVerified,
          photoURL: result.user.photoURL || '',
          provider: 'google'
        }
      };
    } catch (err) {
      return { ok: false, reason: err.message || 'Sign-in cancelled' };
    }
  }

  async function signOutGoogle() {
    if (fbMode === 'firebase' && global.GOAURA_FB) {
      try { await global.GOAURA_FB.authMod.signOut(global.GOAURA_FB.auth); } catch (e) {}
    }
  }

  // Ensure seeded defaults exist
  function ensureDefaults() {
    const D = global.GOAURA_DATA;
    if (!D) return;
    if (!localStorage.getItem(KEYS.products)) safeWrite(KEYS.products, D.DEFAULT_PRODUCTS, false);
    if (!localStorage.getItem(KEYS.categories)) safeWrite(KEYS.categories, D.DEFAULT_CATEGORIES, false);
    if (!localStorage.getItem(KEYS.customerSettings)) safeWrite(KEYS.customerSettings, D.DEFAULT_CUSTOMER_SETTINGS, false);
    if (!localStorage.getItem(KEYS.b2bSettings)) safeWrite(KEYS.b2bSettings, D.DEFAULT_B2B_SETTINGS, false);
    if (!localStorage.getItem(KEYS.faqs)) safeWrite(KEYS.faqs, D.DEFAULT_FAQS, false);
    if (!localStorage.getItem(KEYS.plans)) safeWrite(KEYS.plans, D.DEFAULT_PLANS, false);
    if (!localStorage.getItem(KEYS.b2bQuotes)) safeWrite(KEYS.b2bQuotes, D.DEFAULT_B2B_QUOTES, false);
  }

  function uniqueId(prefix) {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return `${prefix}-${window.crypto.randomUUID().slice(0, 12)}`;
    }
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  }

  function activeFirebaseUid() {
    return (fbMode === 'firebase' && fbAuth && fbAuth.currentUser) ? fbAuth.currentUser.uid : null;
  }

  // High-level tracking helpers
  function recordSessionEvent({ portal, user, page, event }) {
    const sessions = safeRead(KEYS.sessions, []);
    const nowIso = new Date().toISOString();
    const fbUid = activeFirebaseUid();
    const uid = fbUid || user?.uid || user?.phone || user?.email || 'anon_' + portal;
    const stableId = `${portal}_${uid}`;
    const idx = sessions.findIndex(s => s.portal === portal && s.userKey === uid);
    let savedDoc;
    if (idx >= 0) {
      const cur = sessions[idx];
      const pages = Array.isArray(cur.pages) ? cur.pages : [];
      if (page && !pages.includes(page)) pages.push(page);
      savedDoc = {
        ...cur,
        id: stableId,
        ownerUid: fbUid || cur.ownerUid || '',
        name: String(user?.name || cur.name || 'Guest').slice(0, 120),
        email: String(user?.email || cur.email || '').slice(0, 320),
        phone: String(user?.phone || cur.phone || '').slice(0, 32),
        location: String(user?.location || user?.city || cur.location || '').slice(0, 200),
        provider: String(user?.provider || cur.provider || 'local').slice(0, 40),
        lastActive: nowIso,
        lastActiveDisplay: new Date().toLocaleString('en-IN'),
        loginCount: event === 'login' ? (cur.loginCount || 1) + 1 : (cur.loginCount || 1),
        eventCount: (cur.eventCount || 0) + 1,
        pages: pages.slice(-50),
        lastEvent: String(event || cur.lastEvent || 'visit').slice(0, 40)
      };
      sessions[idx] = savedDoc;
    } else {
      savedDoc = {
        id: stableId,
        ownerUid: fbUid || '',
        portal,
        userKey: uid,
        name: String(user?.name || 'Guest').slice(0, 120),
        email: String(user?.email || '').slice(0, 320),
        phone: String(user?.phone || '').slice(0, 32),
        businessName: String(user?.businessName || '').slice(0, 160),
        location: String(user?.location || user?.city || 'Bangalore').slice(0, 200),
        provider: String(user?.provider || 'local').slice(0, 40),
        device: typeof navigator !== 'undefined' ? (navigator.userAgent.includes('Android') ? 'Android' : navigator.userAgent.includes('iPhone') ? 'iPhone' : 'Desktop') : 'Web',
        firstSeen: nowIso,
        lastActive: nowIso,
        lastActiveDisplay: new Date().toLocaleString('en-IN'),
        loginCount: 1,
        eventCount: 1,
        pages: page ? [String(page).slice(0, 40)] : ['home'],
        lastEvent: String(event || 'login').slice(0, 40)
      };
      sessions.unshift(savedDoc);
    }
    safeWrite(KEYS.sessions, sessions.slice(0, 200));
    if (fbUid) {
      const fbPayload = { ...savedDoc, ownerUid: fbUid, id: `${portal}_${fbUid}` };
      if (idx >= 0) delete fbPayload.firstSeen;
      mirrorToFirestore('sessions', `${portal}_${fbUid}`, fbPayload);
    }
  }

  function recordQuizResult(entry) {
    const list = safeRead(KEYS.quizResults, []);
    const fbUid = activeFirebaseUid();
    const item = {
      id: uniqueId('QUIZ'),
      ownerUid: fbUid || '',
      portal: entry.portal,
      userName: String(entry.userName || 'Guest').slice(0, 120),
      userEmail: String(entry.userEmail || '').slice(0, 320),
      userPhone: String(entry.userPhone || '').slice(0, 32),
      archetype: String(entry.archetype || 'Explorer').slice(0, 120),
      matchPct: Number(entry.matchPct || 90),
      recommended: Array.isArray(entry.recommended) ? entry.recommended.slice(0, 10) : [],
      answers: entry.answers || {},
      createdAt: new Date().toLocaleString('en-IN'),
      createdIso: new Date().toISOString()
    };
    list.unshift(item);
    safeWrite(KEYS.quizResults, list.slice(0, 200));
    if (fbUid) mirrorToFirestore('quiz_results', item.id, item);
    return item;
  }

  function recordChatMessage({ portal, user, role, text, threadId }) {
    const logs = safeRead(KEYS.chatLogs, []);
    const fbUid = activeFirebaseUid();
    const tid = threadId || uniqueId(`THR-${portal.toUpperCase()}`);
    const idx = logs.findIndex(t => t.id === tid);
    const msg = { role: role === 'user' ? 'user' : 'ai', text: String(text || '').slice(0, 1000), at: new Date().toLocaleTimeString('en-IN') };
    let savedDoc;
    if (idx >= 0) {
      savedDoc = {
        ...logs[idx],
        ownerUid: fbUid || logs[idx].ownerUid || '',
        messages: [...(logs[idx].messages || []), msg].slice(-40),
        updatedAt: new Date().toLocaleString('en-IN'),
        userName: String(user?.name || logs[idx].userName || 'Guest').slice(0, 120)
      };
      logs[idx] = savedDoc;
    } else {
      savedDoc = {
        id: tid,
        ownerUid: fbUid || '',
        portal,
        userName: String(user?.name || 'Guest').slice(0, 120),
        userContact: String(user?.email || user?.phone || 'Anonymous').slice(0, 320),
        businessName: String(user?.businessName || '').slice(0, 160),
        messages: [msg],
        updatedAt: new Date().toLocaleString('en-IN')
      };
      logs.unshift(savedDoc);
    }
    safeWrite(KEYS.chatLogs, logs.slice(0, 150));
    if (fbUid) mirrorToFirestore('chat_logs', tid, { ...savedDoc, ownerUid: fbUid });
    return tid;
  }

  function recordOrder(order) {
    const list = safeRead(KEYS.orders, []);
    const fbUid = activeFirebaseUid();
    const item = {
      id: uniqueId('ORD'),
      ownerUid: fbUid || '',
      portal: order.portal || 'customer',
      customerName: String(order.customerName || 'Guest').slice(0, 120),
      customerPhone: String(order.customerPhone || '').slice(0, 32),
      customerEmail: String(order.customerEmail || '').slice(0, 320),
      location: String(order.location || '').slice(0, 200),
      items: Array.isArray(order.items) ? order.items.slice(0, 50) : [],
      total: Number(order.total || 0),
      isEstimateOnly: true,
      status: 'Confirmed',
      createdAt: new Date().toLocaleString('en-IN'),
      createdIso: new Date().toISOString()
    };
    list.unshift(item);
    safeWrite(KEYS.orders, list.slice(0, 300));
    if (fbUid && item.total > 0) mirrorToFirestore('orders', item.id, item);
    return item;
  }

  function recordB2bQuote(quote) {
    const list = safeRead(KEYS.b2bQuotes, []);
    const fbUid = activeFirebaseUid();
    const item = {
      id: uniqueId('B2B'),
      ownerUid: fbUid || '',
      businessName: String(quote.businessName || '').slice(0, 160),
      contactName: String(quote.contactName || '').slice(0, 120),
      phone: String(quote.phone || '').slice(0, 32),
      email: String(quote.email || '').slice(0, 320),
      cuisine: String(quote.cuisine || '').slice(0, 80),
      schedule: String(quote.schedule || '').slice(0, 80),
      type: String(quote.type || 'Standing Order Quote').slice(0, 80),
      items: Array.isArray(quote.items) ? quote.items.slice(0, 50) : [],
      discountPct: Math.min(25, Math.max(0, Number(quote.discountPct || 0))),
      estimatedTotal: Math.max(0, Number(quote.estimatedTotal || 0)),
      isEstimateOnly: true,
      notes: String(quote.notes || '').slice(0, 2000),
      status: 'New',
      createdAt: new Date().toLocaleString('en-IN'),
      createdIso: new Date().toISOString()
    };
    list.unshift(item);
    safeWrite(KEYS.b2bQuotes, list.slice(0, 300));
    if (fbUid) mirrorToFirestore('b2b_quotes', item.id, item);
    return item;
  }

  function recordInquiry(inq) {
    const list = safeRead(KEYS.inquiries, []);
    const fbUid = activeFirebaseUid();
    const item = {
      id: uniqueId('INQ'),
      ownerUid: fbUid || '',
      portal: inq.portal || 'customer',
      name: String(inq.name || '').slice(0, 120),
      phone: String(inq.phone || '').slice(0, 32),
      email: String(inq.email || '').slice(0, 320),
      type: String(inq.type || 'Customer Inquiry').slice(0, 80),
      message: String(inq.message || '').slice(0, 2000),
      status: 'New',
      createdAt: new Date().toLocaleString('en-IN')
    };
    list.unshift(item);
    safeWrite(KEYS.inquiries, list.slice(0, 200));
    if (fbUid) mirrorToFirestore('inquiries', item.id, item);
    return item;
  }

  function exportAllJson() {
    const out = { exportedAt: new Date().toISOString(), version: 'goaura_v3', mode: fbMode };
    Object.entries(KEYS).forEach(([k, storageKey]) => {
      if (k === 'adminHash') return; // Never export auth hashes
      out[k] = safeRead(storageKey, null);
    });
    return out;
  }

  function importAllJson(obj) {
    if (!obj || typeof obj !== 'object') throw new Error('Invalid backup object');
    Object.entries(KEYS).forEach(([k, storageKey]) => {
      if (k === 'adminHash') return;
      if (obj[k] !== undefined && obj[k] !== null) {
        safeWrite(storageKey, obj[k]);
      }
    });
  }

  function downloadFile(content, filename, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function csvCell(v) {
    return `"${String(v ?? '').replace(/"/g, '""')}"`;
  }

  function recordActivity({ portal = 'system', actor = 'Guest', action = 'Event', detail = '' }) {
    const list = safeRead(KEYS.activityLog, []);
    const item = {
      id: uniqueId('ACT'),
      portal,
      actor: String(actor || 'Guest').slice(0, 120),
      action: String(action || 'Event').slice(0, 80),
      detail: String(detail || '').slice(0, 300),
      at: new Date().toLocaleString('en-IN'),
      ts: Date.now()
    };
    safeWrite(KEYS.activityLog, [item, ...list].slice(0, 250));
    return item;
  }

  function seedDemoApprovalIfEmpty() {
    const existing = safeRead(KEYS.b2bAccounts, null);
    if (!Array.isArray(existing) || existing.length === 0) {
      safeWrite(KEYS.b2bAccounts, [
        {
          uid: 'b2b_demo_pending_cafe',
          businessName: 'Indiranagar Roastery & Kitchen',
          name: 'Chef Rohan Verma',
          email: 'rohan@roasterykitchen.example',
          phone: '9845112233',
          businessType: 'Café & Brunch',
          city: 'Indiranagar, Bangalore',
          estWeeklyVolume: '10–15 trays / week',
          notes: 'Demo partner registration awaiting admin approval.',
          template: 'sheet',
          approvalStatus: 'Pending',
          approvedTierPct: 5,
          provider: 'partner_registration',
          createdAt: new Date().toLocaleString('en-IN'),
          lastLogin: new Date().toLocaleString('en-IN'),
          loginCount: 1
        }
      ], false);
    }
  }

  function registerB2bPartner(data) {
    const accounts = safeRead(KEYS.b2bAccounts, []);
    const emailKey = String(data.email || '').trim().toLowerCase();
    const idx = accounts.findIndex(a => (emailKey && String(a.email || '').toLowerCase() === emailKey) || (data.phone && a.phone === data.phone));
    const nowStr = new Date().toLocaleString('en-IN');
    let saved;
    if (idx >= 0) {
      saved = {
        ...accounts[idx],
        ...data,
        lastLogin: nowStr,
        loginCount: (accounts[idx].loginCount || 1) + 1
      };
      accounts[idx] = saved;
    } else {
      saved = {
        uid: data.uid || uniqueId('B2BUSER'),
        businessName: String(data.businessName || '').trim(),
        name: String(data.name || '').trim(),
        email: emailKey,
        phone: String(data.phone || '').trim(),
        businessType: data.businessType || 'Café & Brunch',
        city: data.city || 'Bangalore',
        estWeeklyVolume: data.estWeeklyVolume || '5–10 trays / week',
        notes: String(data.notes || '').slice(0, 1000),
        template: data.template || 'sheet',
        approvalStatus: data.approvalStatus || 'Pending',
        approvedTierPct: Number(data.approvedTierPct || 0),
        provider: data.provider || 'partner_registration',
        createdAt: nowStr,
        lastLogin: nowStr,
        loginCount: 1
      };
      accounts.unshift(saved);
    }
    safeWrite(KEYS.b2bAccounts, accounts);
    safeWrite(KEYS.currentB2b, saved);
    if (saved.template) safeWrite(KEYS.b2bTemplate, saved.template);
    recordActivity({
      portal: 'b2b',
      actor: saved.businessName || saved.name,
      action: idx >= 0 ? 'Partner Login' : 'Partner Registered',
      detail: `Status: ${saved.approvalStatus} • ${saved.businessType} (${saved.city})`
    });
    return saved;
  }

  function updateB2bApproval(uidOrEmail, approvalStatus, approvedTierPct = 5, adminNote = '') {
    const accounts = safeRead(KEYS.b2bAccounts, []);
    const key = String(uidOrEmail || '').toLowerCase();
    let updated = null;
    const next = accounts.map(a => {
      if (String(a.uid || '').toLowerCase() === key || String(a.email || '').toLowerCase() === key) {
        updated = {
          ...a,
          approvalStatus,
          approvedTierPct: approvalStatus === 'Approved' ? Number(approvedTierPct || 5) : 0,
          adminNote: adminNote !== undefined ? adminNote : (a.adminNote || ''),
          reviewedAt: new Date().toLocaleString('en-IN')
        };
        return updated;
      }
      return a;
    });
    safeWrite(KEYS.b2bAccounts, next);
    const active = safeRead(KEYS.currentB2b, null);
    if (active && updated && (active.uid === updated.uid || (active.email && active.email.toLowerCase() === String(updated.email || '').toLowerCase()))) {
      safeWrite(KEYS.currentB2b, updated);
    }
    if (updated) {
      recordActivity({
        portal: 'b2b',
        actor: 'Admin Studio',
        action: `Partner ${approvalStatus}`,
        detail: `${updated.businessName}${approvalStatus === 'Approved' ? ` (Tier ${updated.approvedTierPct}% off)` : ''}`
      });
    }
    return updated;
  }

  function resetAllData() {
    const D = global.GOAURA_DATA;
    safeWrite(KEYS.products, D.DEFAULT_PRODUCTS);
    safeWrite(KEYS.categories, D.DEFAULT_CATEGORIES);
    safeWrite(KEYS.customerSettings, D.DEFAULT_CUSTOMER_SETTINGS);
    safeWrite(KEYS.b2bSettings, D.DEFAULT_B2B_SETTINGS);
    safeWrite(KEYS.faqs, D.DEFAULT_FAQS);
    safeWrite(KEYS.plans, D.DEFAULT_PLANS);
    safeWrite(KEYS.b2bQuotes, D.DEFAULT_B2B_QUOTES);
  }

  ensureDefaults();
  seedDemoApprovalIfEmpty();

  global.GoAuraDB = {
    KEYS,
    get: safeRead,
    set: safeWrite,
    subscribe: (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
    initFirebase: initFirebaseIfConfigured,
    getMode: () => fbMode,
    signInWithGoogle,
    signOutGoogle,
    sha256,
    recordSessionEvent,
    recordQuizResult,
    recordChatMessage,
    recordOrder,
    recordB2bQuote,
    recordInquiry,
    recordActivity,
    registerB2bPartner,
    updateB2bApproval,
    exportAllJson,
    importAllJson,
    downloadFile,
    csvCell,
    resetAllData,
    logFirestoreError
  };
})(window);
