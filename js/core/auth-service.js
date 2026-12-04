/* ==========================================================================
   CHERIÉ BOX — Dual-Mode Authentication Service
   - Live Mode (when FIREBASE_CONFIG is set): Real Firebase Auth v10 via CDN
     supporting Google ("Choose an account"), Facebook Login, and Email Auth.
   - Safe Demo Fallback (when keys are empty): Local Account Chooser (zero
     external passwords requested) + Local Email Sign-In / Sign-Up.
   ========================================================================== */

import {
  FIREBASE_CONFIG,
  LIVE_AUTH_PROVIDERS,
  isLiveFirebaseAuthEnabled
} from './auth-config.js';
import {
  syncAuthenticatedUser,
  signInWithEmail,
  signUpWithEmail,
  signInWithSocial,
  signOutUser
} from './store.js';

const FIREBASE_VERSION = '10.14.1';
const FIREBASE_APP_CDN = `https://www.gstatic.com/firebasejs/${FIREBASE_VERSION}/firebase-app.js`;
const FIREBASE_AUTH_CDN = `https://www.gstatic.com/firebasejs/${FIREBASE_VERSION}/firebase-auth.js`;

let firebaseRuntimePromise = null;
let observerBound = false;

async function getFirebaseAuthRuntime() {
  if (!isLiveFirebaseAuthEnabled()) return null;
  if (!firebaseRuntimePromise) {
    firebaseRuntimePromise = (async () => {
      const [appMod, authMod] = await Promise.all([
        import(FIREBASE_APP_CDN),
        import(FIREBASE_AUTH_CDN)
      ]);
      const app = appMod.getApps().length
        ? appMod.getApp()
        : appMod.initializeApp(FIREBASE_CONFIG);
      const auth = authMod.getAuth(app);
      return { auth, authMod };
    })();
  }
  return firebaseRuntimePromise;
}

function mapFirebaseUserToStoreProfile(fbUser, fallbackProvider = 'email') {
  if (!fbUser) return null;
  const providerDataId = fbUser.providerData?.[0]?.providerId || '';
  let provider = fallbackProvider;
  if (providerDataId.includes('google')) provider = 'google';
  else if (providerDataId.includes('facebook')) provider = 'facebook';
  else if (providerDataId.includes('password')) provider = 'email';

  const email = fbUser.email || `${fbUser.uid}@cheriebox.user`;
  const derivedName =
    fbUser.displayName ||
    email
      .split('@')[0]
      .replace(/[._-]+/g, ' ')
      .replace(/\b\w/g, (ch) => ch.toUpperCase());

  return {
    id: fbUser.uid,
    name: derivedName,
    email,
    photoURL: fbUser.photoURL || '',
    provider
  };
}

/**
 * Validates that a returnTo URL stays strictly inside this storefront
 * (blocks external URLs / javascript: / protocol-relative open redirects).
 */
export function sanitizeReturnUrl(rawUrl = '') {
  const cleaned = String(rawUrl || '').trim();
  if (!cleaned) return './index.html';
  if (/^(?:[a-z]+:|\/\/)/i.test(cleaned)) return './index.html';
  if (cleaned.startsWith('./') || /^[a-z0-9_-]+\.html/i.test(cleaned)) {
    const normalized = cleaned.startsWith('./') ? cleaned : `./${cleaned}`;
    if (normalized.startsWith('./auth.html')) return './index.html';
    return normalized;
  }
  return './index.html';
}

export function buildAuthPageUrl(mode = 'login', customReturnTo = '') {
  let target = customReturnTo;
  if (!target && typeof window !== 'undefined') {
    const fileName = window.location.pathname.split('/').pop() || 'index.html';
    const qs = window.location.search || '';
    const hash = window.location.hash || '';
    target = fileName === 'auth.html' ? './index.html' : `./${fileName}${qs}${hash}`;
  }
  const safeTarget = sanitizeReturnUrl(target);
  const safeMode = mode === 'signup' ? 'signup' : 'login';
  return `./auth.html?mode=${safeMode}&returnTo=${encodeURIComponent(safeTarget)}`;
}

/**
 * Keeps local store synced whenever Firebase Auth state changes across pages.
 */
export async function initAuthObserver() {
  if (!isLiveFirebaseAuthEnabled() || observerBound) return;
  observerBound = true;
  try {
    const rt = await getFirebaseAuthRuntime();
    if (!rt) return;
    rt.authMod.onAuthStateChanged(rt.auth, (fbUser) => {
      if (fbUser) {
        syncAuthenticatedUser(mapFirebaseUserToStoreProfile(fbUser));
      }
    });
  } catch (err) {
    console.warn('[CheriéBox Auth] Observer fallback to local store:', err?.message || err);
  }
}

/**
 * Checks if returning from a Firebase OAuth redirect (e.g., mobile Safari / popup blocked).
 */
export async function completePendingOAuthRedirect() {
  if (!isLiveFirebaseAuthEnabled()) return null;
  try {
    const rt = await getFirebaseAuthRuntime();
    if (!rt) return null;
    const result = await rt.authMod.getRedirectResult(rt.auth);
    if (result?.user) {
      const profile = mapFirebaseUserToStoreProfile(result.user);
      return syncAuthenticatedUser(profile);
    }
  } catch (err) {
    throw new Error(formatFirebaseAuthError(err));
  }
  return null;
}

/**
 * Initiates Google Sign-In.
 * - Live Mode: Opens official Google OAuth "Choose an account" (accounts.google.com).
 * - Demo Mode: Instructs auth.html to open the safe Demo Account Chooser.
 */
export async function loginWithGoogle() {
  if (!isLiveFirebaseAuthEnabled() || !LIVE_AUTH_PROVIDERS.google) {
    return { status: 'demo-chooser', provider: 'google' };
  }
  const rt = await getFirebaseAuthRuntime();
  const provider = new rt.authMod.GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  try {
    const result = await rt.authMod.signInWithPopup(rt.auth, provider);
    const user = syncAuthenticatedUser(mapFirebaseUserToStoreProfile(result.user, 'google'));
    return { status: 'authenticated', user };
  } catch (err) {
    if (err?.code === 'auth/popup-blocked') {
      await rt.authMod.signInWithRedirect(rt.auth, provider);
      return { status: 'redirecting', provider: 'google' };
    }
    throw new Error(formatFirebaseAuthError(err));
  }
}

/**
 * Initiates Facebook Sign-In.
 * - Live Mode (only when LIVE_AUTH_PROVIDERS.facebook is true): Opens Facebook OAuth.
 * - Demo Mode: Instructs auth.html to open the safe Demo Account Chooser.
 */
export async function loginWithFacebook() {
  if (!isLiveFirebaseAuthEnabled() || !LIVE_AUTH_PROVIDERS.facebook) {
    return { status: 'demo-chooser', provider: 'facebook' };
  }
  const rt = await getFirebaseAuthRuntime();
  const provider = new rt.authMod.FacebookAuthProvider();
  provider.addScope('email');
  try {
    const result = await rt.authMod.signInWithPopup(rt.auth, provider);
    const user = syncAuthenticatedUser(mapFirebaseUserToStoreProfile(result.user, 'facebook'));
    return { status: 'authenticated', user };
  } catch (err) {
    if (err?.code === 'auth/popup-blocked') {
      await rt.authMod.signInWithRedirect(rt.auth, provider);
      return { status: 'redirecting', provider: 'facebook' };
    }
    throw new Error(formatFirebaseAuthError(err));
  }
}

/**
 * Completes Demo Preview social selection (never collects external passwords).
 */
export function completeDemoSocialSignIn(provider = 'google', customProfile = null) {
  return signInWithSocial(provider, customProfile);
}

/**
 * Email + Password Sign-In (Live Firebase or Local Store).
 */
export async function loginWithEmailAccount({ email, password }) {
  if (!isLiveFirebaseAuthEnabled()) {
    return signInWithEmail({ email, password });
  }
  try {
    const rt = await getFirebaseAuthRuntime();
    const cred = await rt.authMod.signInWithEmailAndPassword(rt.auth, email.trim(), password);
    return syncAuthenticatedUser(mapFirebaseUserToStoreProfile(cred.user, 'email'));
  } catch (err) {
    throw new Error(formatFirebaseAuthError(err));
  }
}

/**
 * Email + Password Sign-Up (Live Firebase or Local Store).
 */
export async function registerWithEmailAccount({ name, email, password }) {
  if (!isLiveFirebaseAuthEnabled()) {
    return signUpWithEmail({ name, email, password });
  }
  try {
    const rt = await getFirebaseAuthRuntime();
    const cred = await rt.authMod.createUserWithEmailAndPassword(rt.auth, email.trim(), password);
    if (name && name.trim()) {
      await rt.authMod.updateProfile(cred.user, { displayName: name.trim() });
    }
    const profile = mapFirebaseUserToStoreProfile(
      { ...cred.user, displayName: name?.trim() || cred.user.displayName },
      'email'
    );
    return syncAuthenticatedUser(profile);
  } catch (err) {
    throw new Error(formatFirebaseAuthError(err));
  }
}

/**
 * Password Reset Email (Live Firebase Mode).
 */
export async function sendEmailPasswordReset(email) {
  const cleanEmail = (email || '').trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error('Please enter a valid email address first.');
  }
  if (!isLiveFirebaseAuthEnabled()) {
    return 'Demo Mode: Password reset emails are enabled once Firebase Auth is configured in auth-config.js.';
  }
  try {
    const rt = await getFirebaseAuthRuntime();
    await rt.authMod.sendPasswordResetEmail(rt.auth, cleanEmail);
    return `Password reset email sent to ${cleanEmail}. Please check your inbox.`;
  } catch (err) {
    throw new Error(formatFirebaseAuthError(err));
  }
}

/**
 * Signs out from both Firebase Auth (if enabled) and local store.
 */
export async function logoutEverywhere() {
  if (isLiveFirebaseAuthEnabled()) {
    try {
      const rt = await getFirebaseAuthRuntime();
      if (rt) await rt.authMod.signOut(rt.auth);
    } catch {
      // Proceed with local sign-out even if offline
    }
  }
  signOutUser();
}

function formatFirebaseAuthError(err) {
  const code = err?.code || '';
  if (code === 'auth/popup-closed-by-user') return 'Sign-in window was closed before completing login.';
  if (code === 'auth/cancelled-popup-request') return 'Another sign-in request is already open.';
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password') return 'Incorrect email or password. Please try again.';
  if (code === 'auth/user-not-found') return 'No account found with this email. Try signing up instead.';
  if (code === 'auth/email-already-in-use') return 'This email is already registered. Please log in instead.';
  if (code === 'auth/weak-password') return 'Password must be at least 6 characters.';
  if (code === 'auth/account-exists-with-different-credential') {
    return 'An account already exists with this email using a different sign-in provider.';
  }
  if (code === 'auth/unauthorized-domain') {
    return 'This domain is not yet whitelisted in Firebase Authentication -> Authorized domains.';
  }
  return err?.message || 'Unable to complete sign-in. Please try again.';
}
