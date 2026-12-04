/* ==========================================================================
   CHERIÉ BOX — Live OAuth / Firebase Authentication Configuration
   ==========================================================================
   Live Firebase Web App config (cherie-b9916) is active for Google & Email.
   Facebook remains on safe Demo Preview Mode until a Meta Developer App is
   linked in Firebase Authentication -> Sign-in method -> Facebook.
   ========================================================================== */

export const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyCv7NP0wH8BkfwNIErMI7rtlaImKbX9boM',
  authDomain: 'cherie-b9916.firebaseapp.com',
  projectId: 'cherie-b9916',
  storageBucket: 'cherie-b9916.firebasestorage.app',
  messagingSenderId: '948685807498',
  appId: '1:948685807498:web:5234790c05b4240e7b3273'
};

export const LIVE_AUTH_PROVIDERS = {
  google: true,
  email: true,
  facebook: false // Set true after configuring Facebook App ID/Secret in Firebase
};

export function isLiveFirebaseAuthEnabled() {
  return Boolean(
    FIREBASE_CONFIG.apiKey &&
      FIREBASE_CONFIG.authDomain &&
      FIREBASE_CONFIG.projectId &&
      FIREBASE_CONFIG.appId
  );
}
