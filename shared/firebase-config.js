/* =========================================================================
   GoAura v3 — Firebase & Database Configuration
   -------------------------------------------------------------------------
   To connect a live Cloud Firestore database + Firebase Auth (Google Sign-In):
   1. Create a Firebase project (or run Starter Tier / BYOP setup).
   2. Register a Web App and paste your config values below (or place
      firebase-applet-config.json at the repo root).
   3. Deploy firestore.rules to your named Firestore database.
   4. Leave fields empty to run automatically in Local Real-Time Sync Mode
      (localStorage + BroadcastChannel across all 3 portal tabs).
   ========================================================================= */
window.GOAURA_FIREBASE_CONFIG = {
  apiKey: '',
  authDomain: '',
  projectId: '',
  storageBucket: '',
  messagingSenderId: '',
  appId: '',
  firestoreDatabaseId: ''
};

// Single verified admin email allowed to access /admin-studio when Firebase Auth is live.
// Must match isAdmin() inside firestore.rules.
window.GOAURA_ADMIN_EMAIL = 'poojariprakash88@gmail.com';
