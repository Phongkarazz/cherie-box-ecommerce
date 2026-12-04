/* ==========================================================================
   CHERIÉ BOX — Live OAuth / Firebase Authentication Configuration
   ==========================================================================
   To enable REAL Google ("Choose an account" via accounts.google.com),
   REAL Facebook Login (facebook.com), and cloud Email/Password Auth on
   Vercel & GitHub Pages (100% Free Firebase Spark Plan, zero backend):

   1. Open https://console.firebase.google.com and create a free project.
   2. Enable Authentication -> Sign-in method -> Google, Facebook, Email/Password.
   3. Add your Vercel domain (*.vercel.app) and phongkarazz.github.io under
      Authentication -> Settings -> Authorized domains.
   4. Paste your Web App config values below. See docs/OAUTH_SETUP_GUIDE.md.

   When left empty, CHERIÉ BOX automatically runs in safe Demo Preview Mode
   so the storefront works offline and during classroom presentations.
   ========================================================================== */

export const FIREBASE_CONFIG = {
  apiKey: '',
  authDomain: '',
  projectId: '',
  appId: ''
};

export function isLiveFirebaseAuthEnabled() {
  return Boolean(
    FIREBASE_CONFIG.apiKey &&
      FIREBASE_CONFIG.authDomain &&
      FIREBASE_CONFIG.projectId &&
      FIREBASE_CONFIG.appId
  );
}
