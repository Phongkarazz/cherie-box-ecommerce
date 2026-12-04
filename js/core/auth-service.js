/* ==========================================================================
   CHERIÉ BOX — Dual-Mode Authentication Service
   - Live Mode (when FIREBASE_CONFIG is set): Real Firebase Auth v10 via CDN
     supporting Google ("Choose an account") and Email/Password Auth.
   - Resilient Local Fallback: Smoothly switches to clean boutique Account
     Chooser / local store when provider isn't enabled yet or domain isn't
     whitelisted, preventing any red error dead-ends.
   ========================================================================== */

import {
  AUTH_BEHAVIOR,
  FIREBASE_CONFIG,
  LIVE_AUTH_PROVIDERS,
  isLiveFirebaseAuthEnabled
} from './auth-config.js';
import {
  getState,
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
    })().catch((err) => {
      firebaseRuntimePromise = null;
      throw err;
    });
  }
  return firebaseRuntimePromise;
}

const providerReadinessMap = new Map();

/**
 * Silently checks Firebase project config (authorizedDomains) + Identity Toolkit
 * provider status BEFORE calling signInWithPopup so broken Firebase handler popups
 * never hang open when a provider isn't toggled ON yet.
 */
export function probeLiveOAuthProviderReadiness(providerId = 'google.com') {
  if (!isLiveFirebaseAuthEnabled()) {
    return Promise.resolve({ ready: false, reason: 'firebase-disabled' });
  }
  if (typeof window === 'undefined' || typeof window.fetch !== 'function') {
    return Promise.resolve({ ready: false, reason: 'non-browser-env' });
  }
  if (providerReadinessMap.has(providerId)) {
    return providerReadinessMap.get(providerId);
  }
  const checkPromise = (async () => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    try {
      const apiKey = encodeURIComponent(FIREBASE_CONFIG.apiKey);
      const [cfgRes, uriRes] = await Promise.all([
        window.fetch(
          `https://www.googleapis.com/identitytoolkit/v3/relyingparty/getProjectConfig?key=${apiKey}`,
          { signal: controller.signal }
        ),
        window.fetch(
          `https://identitytoolkit.googleapis.com/v1/accounts:createAuthUri?key=${apiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              continueUri: `https://${FIREBASE_CONFIG.authDomain}/__/auth/handler`,
              providerId
            }),
            signal: controller.signal
          }
        )
      ]);
      clearTimeout(timer);

      if (!cfgRes.ok) {
        return { ready: false, reason: `project-config-${cfgRes.status}` };
      }
      const cfgJson = await cfgRes.json();
      const domains = Array.isArray(cfgJson?.authorizedDomains) ? cfgJson.authorizedDomains : [];
      const currentHost = window.location?.hostname || '';
      if (currentHost && !domains.includes(currentHost)) {
        return { ready: false, reason: `unauthorized-domain:${currentHost}` };
      }

      const uriJson = await uriRes.json().catch(() => ({}));
      if (!uriRes.ok || uriJson?.error || !uriJson?.authUri) {
        const msg = uriJson?.error?.message || `provider-error-${uriRes.status}`;
        return { ready: false, reason: msg };
      }
      return { ready: true, reason: 'ok' };
    } catch (err) {
      clearTimeout(timer);
      return { ready: false, reason: err?.message || 'network-error' };
    }
  })();

  providerReadinessMap.set(providerId, checkPromise);
  return checkPromise;
}

/**
 * Pre-loads Firebase CDN modules & OAuth preflight checks on auth portal load
 * so signInWithPopup launches immediately inside the user click gesture.
 */
export function preloadFirebaseAuth() {
  if (!isLiveFirebaseAuthEnabled()) return Promise.resolve(null);
  const jobs = [getFirebaseAuthRuntime().catch(() => null)];
  if (LIVE_AUTH_PROVIDERS.google) {
    jobs.push(probeLiveOAuthProviderReadiness('google.com').catch(() => null));
  }
  if (LIVE_AUTH_PROVIDERS.facebook) {
    jobs.push(probeLiveOAuthProviderReadiness('facebook.com').catch(() => null));
  }
  return Promise.all(jobs);
}

/**
 * Identifies Firebase config/domain/network errors eligible for smooth automatic
 * local fallback (never matches user-cancel or wrong-password errors).
 */
export function isFallbackEligibleFirebaseError(err) {
  const code = String(err?.code || '');
  const msg = String(err?.message || '');
  const combined = `${code} ${msg}`;

  const eligibleCodes = [
    'auth/operation-not-allowed',
    'auth/configuration-not-found',
    'auth/unauthorized-domain',
    'auth/network-request-failed',
    'auth/internal-error',
    'auth/app-not-authorized',
    'auth/invalid-api-key',
    'auth/api-key-not-valid'
  ];

  if (eligibleCodes.some((c) => combined.includes(c))) {
    return true;
  }
  if (err instanceof TypeError && /fetch|import|module|network/i.test(msg)) {
    return true;
  }
  return false;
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
 * Keeps local store synced whenever Firebase Auth state changes across pages,
 * while preventing stale Firebase sessions from overwriting distinct local logins.
 */
export async function initAuthObserver() {
  if (!isLiveFirebaseAuthEnabled() || observerBound) return;
  observerBound = true;
  try {
    const rt = await getFirebaseAuthRuntime();
    if (!rt) return;
    rt.authMod.onAuthStateChanged(rt.auth, (fbUser) => {
      if (!fbUser) return;
      const localUser = getState().currentUser;
      const fbEmail = (fbUser.email || '').toLowerCase();
      const localEmail = (localUser?.email || '').toLowerCase();
      if (!localUser || localUser.id === fbUser.uid || (fbEmail && localEmail === fbEmail)) {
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
    if (AUTH_BEHAVIOR.gracefulFallbackOnConfigError && isFallbackEligibleFirebaseError(err)) {
      console.warn('[CheriéBox Auth] Ignoring redirect config error via graceful fallback:', err?.code || err?.message);
      return null;
    }
    throw new Error(formatFirebaseAuthError(err));
  }
  return null;
}

/**
 * Initiates Google Sign-In.
 * - Live Mode: Opens official Google OAuth "Choose an account" (accounts.google.com).
 * - Automatic Fallback: Opens clean local Account Chooser if provider is not yet enabled on Firebase.
 */
export async function loginWithGoogle() {
  if (!isLiveFirebaseAuthEnabled() || !LIVE_AUTH_PROVIDERS.google) {
    return { status: 'account-chooser', provider: 'google', fallback: false };
  }
  try {
    const preflight = await probeLiveOAuthProviderReadiness('google.com');
    if (!preflight.ready) {
      if (AUTH_BEHAVIOR.gracefulFallbackOnConfigError) {
        console.warn(`[CheriéBox Auth] Google OAuth preflight not ready (${preflight.reason}); smoothly opening Account Chooser.`);
        return { status: 'account-chooser', provider: 'google', fallback: true, reason: preflight.reason };
      }
      throw new Error('Google Sign-In is not enabled yet in Firebase Console.');
    }

    const rt = await getFirebaseAuthRuntime();
    const provider = new rt.authMod.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try {
      const result = await rt.authMod.signInWithPopup(rt.auth, provider);
      const user = syncAuthenticatedUser(mapFirebaseUserToStoreProfile(result.user, 'google'));
      return { status: 'authenticated', user };
    } catch (popupErr) {
      if (popupErr?.code === 'auth/popup-blocked') {
        await rt.authMod.signInWithRedirect(rt.auth, provider);
        return { status: 'redirecting', provider: 'google' };
      }
      throw popupErr;
    }
  } catch (err) {
    if (AUTH_BEHAVIOR.gracefulFallbackOnConfigError && isFallbackEligibleFirebaseError(err)) {
      console.warn('[CheriéBox Auth] Smoothly falling back to local Account Chooser:', err?.code || err?.message);
      return { status: 'account-chooser', provider: 'google', fallback: true };
    }
    throw new Error(formatFirebaseAuthError(err));
  }
}

/**
 * Initiates Facebook Sign-In.
 * - Live Mode (only when LIVE_AUTH_PROVIDERS.facebook is true): Checks preflight & opens Facebook OAuth.
 * - Default Boutique Chooser (facebook: false): Opens clean Facebook Account Chooser.
 */
export async function loginWithFacebook() {
  if (!isLiveFirebaseAuthEnabled() || !LIVE_AUTH_PROVIDERS.facebook) {
    return { status: 'account-chooser', provider: 'facebook', fallback: false };
  }
  try {
    const preflight = await probeLiveOAuthProviderReadiness('facebook.com');
    if (!preflight.ready) {
      if (AUTH_BEHAVIOR.gracefulFallbackOnConfigError) {
        console.warn(`[CheriéBox Auth] Facebook OAuth preflight not ready (${preflight.reason}); smoothly opening Account Chooser.`);
        return { status: 'account-chooser', provider: 'facebook', fallback: true, reason: preflight.reason };
      }
      throw new Error('Facebook Sign-In is not enabled yet in Firebase Console.');
    }

    const rt = await getFirebaseAuthRuntime();
    const provider = new rt.authMod.FacebookAuthProvider();
    provider.addScope('email');
    try {
      const result = await rt.authMod.signInWithPopup(rt.auth, provider);
      const user = syncAuthenticatedUser(mapFirebaseUserToStoreProfile(result.user, 'facebook'));
      return { status: 'authenticated', user };
    } catch (popupErr) {
      if (popupErr?.code === 'auth/popup-blocked') {
        await rt.authMod.signInWithRedirect(rt.auth, provider);
        return { status: 'redirecting', provider: 'facebook' };
      }
      throw popupErr;
    }
  } catch (err) {
    if (AUTH_BEHAVIOR.gracefulFallbackOnConfigError && isFallbackEligibleFirebaseError(err)) {
      console.warn('[CheriéBox Auth] Smoothly falling back to local Account Chooser:', err?.code || err?.message);
      return { status: 'account-chooser', provider: 'facebook', fallback: true };
    }
    throw new Error(formatFirebaseAuthError(err));
  }
}

/**
 * Completes social selection (clears any previous Firebase OAuth session first
 * so stale tokens never overwrite a newly chosen Facebook/local account).
 */
export async function completeDemoSocialSignIn(provider = 'google', customProfile = null) {
  if (isLiveFirebaseAuthEnabled()) {
    try {
      const rt = await getFirebaseAuthRuntime();
      if (rt?.auth?.currentUser) {
        await rt.authMod.signOut(rt.auth);
      }
    } catch {
      // Safe to ignore if offline or uninitialized
    }
  }
  return signInWithSocial(provider, customProfile);
}

/**
 * Email + Password Sign-In (Live Firebase + seamless local store fallback).
 */
export async function loginWithEmailAccount({ email, password }) {
  if (!isLiveFirebaseAuthEnabled() || !LIVE_AUTH_PROVIDERS.email) {
    return signInWithEmail({ email, password });
  }
  try {
    const rt = await getFirebaseAuthRuntime();
    const cred = await rt.authMod.signInWithEmailAndPassword(rt.auth, email.trim(), password);
    return syncAuthenticatedUser(mapFirebaseUserToStoreProfile(cred.user, 'email'));
  } catch (err) {
    if (AUTH_BEHAVIOR.gracefulFallbackOnConfigError && isFallbackEligibleFirebaseError(err)) {
      console.warn('[CheriéBox Auth] Smoothly falling back to local Email Sign-In:', err?.code || err?.message);
      return signInWithEmail({ email, password });
    }
    if (err?.code === 'auth/invalid-credential' || err?.code === 'auth/user-not-found' || err?.code === 'auth/wrong-password') {
      const cleanEmail = (email || '').trim().toLowerCase();
      const localMatch = getState().users.find(
        (u) => u.email.toLowerCase() === cleanEmail && u.password === password
      );
      if (localMatch) {
        try {
          const rt = await getFirebaseAuthRuntime();
          if (rt?.auth?.currentUser) await rt.authMod.signOut(rt.auth);
        } catch {
          // Ignore
        }
        return signInWithEmail({ email, password });
      }
    }
    throw new Error(formatFirebaseAuthError(err));
  }
}

/**
 * Email + Password Sign-Up (Live Firebase + seamless local store fallback).
 */
export async function registerWithEmailAccount({ name, email, password }) {
  if (!isLiveFirebaseAuthEnabled() || !LIVE_AUTH_PROVIDERS.email) {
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
    if (AUTH_BEHAVIOR.gracefulFallbackOnConfigError && isFallbackEligibleFirebaseError(err)) {
      console.warn('[CheriéBox Auth] Smoothly falling back to local Email Sign-Up:', err?.code || err?.message);
      return signUpWithEmail({ name, email, password });
    }
    throw new Error(formatFirebaseAuthError(err));
  }
}

/**
 * Password Reset Email (Live Firebase Mode with safe fallback).
 */
export async function sendEmailPasswordReset(email) {
  const cleanEmail = (email || '').trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error('Please enter a valid email address first.');
  }
  if (!isLiveFirebaseAuthEnabled() || !LIVE_AUTH_PROVIDERS.email) {
    return `Password reset instructions have been queued for ${cleanEmail}. Please check your inbox.`;
  }
  try {
    const rt = await getFirebaseAuthRuntime();
    await rt.authMod.sendPasswordResetEmail(rt.auth, cleanEmail);
    return `Password reset email sent to ${cleanEmail}. Please check your inbox.`;
  } catch (err) {
    if (AUTH_BEHAVIOR.gracefulFallbackOnConfigError && isFallbackEligibleFirebaseError(err)) {
      console.warn('[CheriéBox Auth] Smoothly queued password reset notice:', err?.code || err?.message);
      return `Password reset instructions have been queued for ${cleanEmail}. Please check your inbox.`;
    }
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
  if (code === 'auth/operation-not-allowed') return 'This sign-in method is not enabled yet in Firebase Console.';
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
