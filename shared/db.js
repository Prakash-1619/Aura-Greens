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
    customerTheme: PREFIX + 'customer_theme',   // 'light' | 'dark' (Customer-controlled)
    b2bTheme: PREFIX + 'b2b_theme',             // 'light' | 'dark' (Partner-controlled)
    crmTasks: PREFIX + 'crm_tasks',             // Admin-assigned tasks & ownership
    intentEvents: PREFIX + 'intent_events',     // Customer & partner intent signals
    activityLog: PREFIX + 'activity_log',
    adminUsers: PREFIX + 'admin_users',         // multi-admin profiles (SHA-256 password hashes only)
    currentAdmin: PREFIX + 'active_admin',      // logged-in admin session profile
    adminHash: PREFIX + 'admin_pass_hash'       // legacy hash key kept for cleanup/compatibility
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
      if (k === 'adminHash' || k === 'adminUsers' || k === 'currentAdmin') return; // Never export auth hashes
      out[k] = safeRead(storageKey, null);
    });
    return out;
  }

  function importAllJson(obj) {
    if (!obj || typeof obj !== 'object') throw new Error('Invalid backup object');
    Object.entries(KEYS).forEach(([k, storageKey]) => {
      if (k === 'adminHash' || k === 'adminUsers' || k === 'currentAdmin') return;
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
    const demoPending = {
      uid: 'b2b_demo_pending_cafe',
      businessName: 'Indiranagar Roastery & Kitchen',
      name: 'Chef Rohan Verma',
      email: 'rohan@roasterykitchen.example',
      phone: '9845112233',
      businessType: 'Café & Brunch',
      city: 'Indiranagar, Bangalore',
      estWeeklyVolume: '10–15 trays / week',
      notes: 'Test partner registration awaiting admin approval.',
      template: 'sheet',
      approvalStatus: 'Pending',
      approvedTierPct: 0,
      provider: 'partner_registration',
      createdAt: new Date().toLocaleString('en-IN'),
      lastLogin: new Date().toLocaleString('en-IN'),
      loginCount: 1
    };
    const demoApproved = {
      uid: 'b2b_demo_approved_verdant',
      businessName: 'Verdant Kitchen Bangalore',
      name: 'Chef Meera Nair',
      email: 'chef@verdantkitchen.example',
      phone: '9845001122',
      businessType: 'Fine Dining',
      city: 'Koramangala, Bangalore',
      estWeeklyVolume: '15–25 trays / week',
      notes: 'Pre-approved test partner account for exploring full wholesale ordering.',
      adminNote: 'Verified test partner (10% floor tier unlocked).',
      template: 'sheet',
      approvalStatus: 'Approved',
      approvedTierPct: 10,
      provider: 'partner_registration',
      createdAt: new Date().toLocaleString('en-IN'),
      lastLogin: new Date().toLocaleString('en-IN'),
      loginCount: 3
    };
    if (!Array.isArray(existing) || existing.length === 0) {
      safeWrite(KEYS.b2bAccounts, [demoApproved, demoPending], false);
    } else {
      const next = [...existing];
      if (!next.some(a => String(a.email || '').toLowerCase() === demoApproved.email)) {
        next.unshift(demoApproved);
        safeWrite(KEYS.b2bAccounts, next, false);
      }
    }
  }

  function registerB2bPartner(data) {
    const accounts = safeRead(KEYS.b2bAccounts, []);
    const emailKey = String(data.email || '').trim().toLowerCase();
    const idx = accounts.findIndex(a => (emailKey && String(a.email || '').toLowerCase() === emailKey) || (data.phone && a.phone === data.phone));
    const nowStr = new Date().toLocaleString('en-IN');
    let saved;
    if (idx >= 0) {
      // Strictly preserve admin-controlled approval fields — partners cannot self-approve!
      const prev = accounts[idx];
      saved = {
        ...prev,
        businessName: String(data.businessName || prev.businessName || '').trim(),
        name: String(data.name || prev.name || '').trim(),
        email: emailKey || prev.email,
        phone: String(data.phone || prev.phone || '').trim(),
        businessType: data.businessType || prev.businessType || 'Café & Brunch',
        city: data.city || prev.city || 'Bangalore',
        estWeeklyVolume: data.estWeeklyVolume || prev.estWeeklyVolume || '5–10 trays / week',
        notes: data.notes !== undefined && String(data.notes).trim() ? String(data.notes).slice(0, 1000) : (prev.notes || ''),
        template: data.template || prev.template || 'sheet',
        approvalStatus: prev.approvalStatus || 'Pending',
        approvedTierPct: Number(prev.approvedTierPct || 0),
        showExactPricing: prev.showExactPricing === true,
        accountManager: prev.accountManager || 'Unassigned',
        adminNote: prev.adminNote || '',
        lastLogin: nowStr,
        loginCount: (prev.loginCount || 1) + 1
      };
      accounts[idx] = saved;
    } else {
      // All new partner registrations ALWAYS start as Pending until Admin approves.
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
        approvalStatus: 'Pending',
        approvedTierPct: 0,
        showExactPricing: false,
        accountManager: 'Unassigned',
        adminNote: '',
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

  function updateB2bApproval(uidOrEmail, approvalStatus, approvedTierPct = 5, adminNote = '', accountManager = undefined, showExactPricing = undefined) {
    const accounts = safeRead(KEYS.b2bAccounts, []);
    const key = String(uidOrEmail || '').toLowerCase();
    let updated = null;
    const next = accounts.map(a => {
      if (String(a.uid || '').toLowerCase() === key || String(a.email || '').toLowerCase() === key) {
        const nextShowPrice = showExactPricing !== undefined
          ? !!showExactPricing
          : (approvalStatus === 'Approved' ? (a.showExactPricing !== false) : false);
        updated = {
          ...a,
          approvalStatus,
          approvedTierPct: approvalStatus === 'Approved' ? Number(approvedTierPct || 0) : 0,
          showExactPricing: nextShowPrice,
          accountManager: accountManager !== undefined ? accountManager : (a.accountManager || 'Unassigned'),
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
        detail: `${updated.businessName}${approvalStatus === 'Approved' ? ` (Slab ${updated.approvedTierPct}% • Prices ${updated.showExactPricing ? 'Visible' : 'Hidden'} • Owner: ${updated.accountManager})` : ''}`
      });
    }
    return updated;
  }

  // ---- Multi-Admin Auth & RBAC (Local Preview Mode; Firebase mode uses Google Allowlist) ----
  const DEFAULT_ADMIN_SEED = {
    username: 'admin',
    email: 'admin@goaura.in',
    name: 'Prakash (Super Admin)',
    role: 'Super Admin',
    permissions: { customer: true, b2b: true, approvals: true, admins: true }
  };

  async function ensureDefaultAdminSeed() {
    const existing = safeRead(KEYS.adminUsers, null);
    if (Array.isArray(existing) && existing.length > 0) return existing;
    const defaultHash = await sha256('GoAura@2026');
    const seeded = [{
      id: 'adm_super_initial',
      ...DEFAULT_ADMIN_SEED,
      passwordHash: defaultHash,
      status: 'Active',
      isDefaultPassword: true,
      createdBy: 'System Seed',
      createdAt: new Date().toLocaleString('en-IN'),
      lastLogin: '',
      loginCount: 0
    }];
    safeWrite(KEYS.adminUsers, seeded, false);
    return seeded;
  }

  function sanitizeAdmin(a) {
    if (!a) return null;
    const { passwordHash, ...safe } = a;
    return safe;
  }

  async function verifyAdminLogin(identifier, password) {
    const list = await ensureDefaultAdminSeed();
    const idKey = String(identifier || '').trim().toLowerCase();
    const match = list.find(a =>
      String(a.username || '').toLowerCase() === idKey ||
      String(a.email || '').toLowerCase() === idKey
    );
    if (!match) return { ok: false, reason: 'Admin username/email not found.' };
    if (match.status !== 'Active') return { ok: false, reason: 'This admin profile is disabled. Contact a Super Admin.' };
    const hash = await sha256(String(password || ''));
    if (hash !== match.passwordHash) return { ok: false, reason: 'Incorrect password.' };
    const nowStr = new Date().toLocaleString('en-IN');
    const updated = { ...match, lastLogin: nowStr, loginCount: (match.loginCount || 0) + 1 };
    const next = list.map(a => a.id === match.id ? updated : a);
    safeWrite(KEYS.adminUsers, next);
    const safeProfile = sanitizeAdmin(updated);
    safeWrite(KEYS.currentAdmin, safeProfile);
    recordActivity({
      portal: 'admin',
      actor: safeProfile.name,
      action: 'Admin Login',
      detail: `${safeProfile.role} (${safeProfile.username})`
    });
    return { ok: true, admin: safeProfile };
  }

  async function createAdminUser({ name, username, email, role, password, permissions, createdBy = 'Super Admin' }) {
    const list = await ensureDefaultAdminSeed();
    const cleanUser = String(username || '').trim().toLowerCase();
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!name?.trim() || !cleanUser || !cleanEmail) return { ok: false, reason: 'Name, username, and email are required.' };
    if (!password || password.length < 6) return { ok: false, reason: 'Password must be at least 6 characters.' };
    if (list.some(a => String(a.username || '').toLowerCase() === cleanUser || String(a.email || '').toLowerCase() === cleanEmail)) {
      return { ok: false, reason: 'An admin with that username or email already exists.' };
    }
    const rolePerms =
      role === 'Super Admin' ? { customer: true, b2b: true, approvals: true, admins: true } :
      role === 'Customer Admin' ? { customer: true, b2b: false, approvals: false, admins: false } :
      role === 'B2B Manager' ? { customer: false, b2b: true, approvals: true, admins: false } :
      { customer: true, b2b: true, approvals: false, admins: false };
    const hash = await sha256(password);
    const newAdm = {
      id: uniqueId('ADM'),
      name: String(name).trim(),
      username: cleanUser,
      email: cleanEmail,
      role: role || 'Operations Admin',
      permissions: permissions || rolePerms,
      passwordHash: hash,
      status: 'Active',
      isDefaultPassword: false,
      createdBy,
      createdAt: new Date().toLocaleString('en-IN'),
      lastLogin: '',
      loginCount: 0
    };
    const next = [...list, newAdm];
    safeWrite(KEYS.adminUsers, next);
    recordActivity({
      portal: 'admin',
      actor: createdBy,
      action: 'Admin Created',
      detail: `${newAdm.name} (${newAdm.role} • ${newAdm.username})`
    });
    return { ok: true, admin: sanitizeAdmin(newAdm) };
  }

  async function updateAdminUser(id, patch) {
    const list = await ensureDefaultAdminSeed();
    const target = list.find(a => a.id === id);
    if (!target) return { ok: false, reason: 'Admin profile not found.' };
    if (patch.status === 'Disabled' && target.role === 'Super Admin') {
      const otherActive = list.filter(a => a.id !== id && a.role === 'Super Admin' && a.status === 'Active');
      if (otherActive.length === 0) return { ok: false, reason: 'Cannot disable the last active Super Admin.' };
    }
    const nextObj = { ...target, ...patch };
    if (patch.newPassword) {
      if (patch.newPassword.length < 6) return { ok: false, reason: 'Password must be at least 6 characters.' };
      nextObj.passwordHash = await sha256(patch.newPassword);
      nextObj.isDefaultPassword = false;
      delete nextObj.newPassword;
    }
    const next = list.map(a => a.id === id ? nextObj : a);
    safeWrite(KEYS.adminUsers, next);
    const cur = safeRead(KEYS.currentAdmin, null);
    if (cur && cur.id === id) safeWrite(KEYS.currentAdmin, sanitizeAdmin(nextObj));
    recordActivity({
      portal: 'admin',
      actor: cur?.name || 'Super Admin',
      action: 'Admin Updated',
      detail: `${nextObj.name} (${nextObj.role} • ${nextObj.status})`
    });
    return { ok: true, admin: sanitizeAdmin(nextObj) };
  }

  async function deleteAdminUser(id) {
    const list = await ensureDefaultAdminSeed();
    const target = list.find(a => a.id === id);
    if (!target) return { ok: false, reason: 'Admin not found.' };
    if (target.role === 'Super Admin') {
      const otherActive = list.filter(a => a.id !== id && a.role === 'Super Admin' && a.status === 'Active');
      if (otherActive.length === 0) return { ok: false, reason: 'Cannot delete the last active Super Admin.' };
    }
    const next = list.filter(a => a.id !== id);
    safeWrite(KEYS.adminUsers, next);
    recordActivity({ portal: 'admin', actor: 'Super Admin', action: 'Admin Removed', detail: `${target.name} (${target.username})` });
    return { ok: true };
  }

  // ---- CRM Tasks, Ownership & Intent Intelligence ----
  function recordIntent({ portal = 'customer', actor = 'Guest', contact = '', intent = 'Browsing', source = 'web', detail = '' }) {
    const list = safeRead(KEYS.intentEvents, []);
    const item = {
      id: uniqueId('INT'),
      portal,
      actor: String(actor || 'Guest').slice(0, 120),
      contact: String(contact || '').slice(0, 200),
      intent: String(intent || 'General Interest').slice(0, 80),
      source: String(source || 'web').slice(0, 40),
      detail: String(detail || '').slice(0, 260),
      at: new Date().toLocaleString('en-IN'),
      ts: Date.now()
    };
    safeWrite(KEYS.intentEvents, [item, ...list].slice(0, 300));
    return item;
  }

  function createCrmTask(task) {
    const list = safeRead(KEYS.crmTasks, []);
    const nowStr = new Date().toLocaleString('en-IN');
    const item = {
      id: uniqueId('TSK'),
      title: String(task.title || '').trim(),
      category: task.category || 'Follow-up',
      priority: task.priority || 'Normal',
      status: task.status || 'Pending',
      assigneeName: task.assigneeName || 'Unassigned',
      linkedType: task.linkedType || 'Partner',
      linkedName: String(task.linkedName || '').trim(),
      dueDate: task.dueDate || '',
      notes: String(task.notes || '').slice(0, 1000),
      createdAt: nowStr,
      updatedAt: nowStr
    };
    safeWrite(KEYS.crmTasks, [item, ...list].slice(0, 300));
    recordActivity({
      portal: 'admin',
      actor: item.assigneeName,
      action: 'Task Created',
      detail: `${item.title} [${item.priority}]${item.linkedName ? ` • ${item.linkedName}` : ''}`
    });
    return item;
  }

  function updateCrmTask(id, patch) {
    const list = safeRead(KEYS.crmTasks, []);
    let updated = null;
    const next = list.map(t => {
      if (t.id === id) {
        updated = { ...t, ...patch, updatedAt: new Date().toLocaleString('en-IN') };
        return updated;
      }
      return t;
    });
    safeWrite(KEYS.crmTasks, next);
    if (updated) {
      recordActivity({
        portal: 'admin',
        actor: updated.assigneeName || 'Admin',
        action: `Task ${updated.status}`,
        detail: `${updated.title}${updated.linkedName ? ` • ${updated.linkedName}` : ''}`
      });
    }
    return updated;
  }

  function deleteCrmTask(id) {
    const list = safeRead(KEYS.crmTasks, []);
    safeWrite(KEYS.crmTasks, list.filter(t => t.id !== id));
  }

  function seedDemoCrmIfEmpty() {
    const tasks = safeRead(KEYS.crmTasks, null);
    if (!Array.isArray(tasks) || tasks.length === 0) {
      const today = new Date().toISOString().slice(0, 10);
      safeWrite(KEYS.crmTasks, [
        {
          id: 'TSK-DEMO-1',
          title: 'Review pending partner & share commission slab',
          category: 'Commission Slab',
          priority: 'Urgent',
          status: 'Pending',
          assigneeName: 'Prakash (Super Admin)',
          linkedType: 'Partner',
          linkedName: 'Indiranagar Roastery & Kitchen',
          dueDate: today,
          notes: 'Verify kitchen address and confirm 10–15 tray weekly drop schedule before approving.',
          createdAt: new Date().toLocaleString('en-IN'),
          updatedAt: new Date().toLocaleString('en-IN')
        },
        {
          id: 'TSK-DEMO-2',
          title: 'Dispatch complimentary tasting flight (3 × 80g)',
          category: 'Sample Drop',
          priority: 'High',
          status: 'In Progress',
          assigneeName: 'Prakash (Super Admin)',
          linkedType: 'RFQ',
          linkedName: 'Indiranagar Bistro Demo',
          dueDate: today,
          notes: 'Send Red Amaranth, Radish & Sunflower with printed pitch booklet.',
          createdAt: new Date().toLocaleString('en-IN'),
          updatedAt: new Date().toLocaleString('en-IN')
        },
        {
          id: 'TSK-DEMO-3',
          title: 'Check weekly retention & follow up VIP repeat customers',
          category: 'Follow-up',
          priority: 'Normal',
          status: 'Pending',
          assigneeName: 'Unassigned',
          linkedType: 'Customer',
          linkedName: 'Bangalore Weekly Subscribers',
          dueDate: today,
          notes: 'Assign to Customer Admin once team member is added.',
          createdAt: new Date().toLocaleString('en-IN'),
          updatedAt: new Date().toLocaleString('en-IN')
        }
      ], false);
    }

    const intents = safeRead(KEYS.intentEvents, null);
    if (!Array.isArray(intents) || intents.length === 0) {
      safeWrite(KEYS.intentEvents, [
        { id: 'INT-DEMO-1', portal: 'b2b', actor: 'Indiranagar Roastery & Kitchen', contact: 'rohan@roasterykitchen.example', intent: 'Commission Slab Request', source: 'partner_signup', detail: 'Café & Brunch • 10–15 trays / week', at: new Date().toLocaleString('en-IN'), ts: Date.now() - 3600000 },
        { id: 'INT-DEMO-2', portal: 'b2b', actor: 'Verdant Kitchen Bangalore', contact: 'chef@verdantkitchen.example', intent: 'Fine Dining Plating', source: 'partner_profile', detail: 'Interested in Ruby Amaranth & Basil contrast shoots', at: new Date().toLocaleString('en-IN'), ts: Date.now() - 7200000 }
      ], false);
    }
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
  seedDemoCrmIfEmpty();
  // Seed initial hashed Super Admin asynchronously in local preview mode
  ensureDefaultAdminSeed();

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
    recordIntent,
    createCrmTask,
    updateCrmTask,
    deleteCrmTask,
    registerB2bPartner,
    updateB2bApproval,
    ensureDefaultAdminSeed,
    verifyAdminLogin,
    createAdminUser,
    updateAdminUser,
    deleteAdminUser,
    exportAllJson,
    importAllJson,
    downloadFile,
    csvCell,
    resetAllData,
    logFirestoreError
  };
})(window);
