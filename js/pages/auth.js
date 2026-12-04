/* ==========================================================================
   CHERIÉ BOX — Dedicated Auth Portal Controller (auth.html)
   Supports:
   - Step 1: Full-screen minimalist landing (Google, Facebook, or Email)
             matching image.png with Log In <-> Sign Up switching
   - Live Firebase OAuth Mode (opens real accounts.google.com when enabled)
     + Automatic local fallback when Firebase provider is not yet enabled
   - Boutique Account Chooser (matching image_2.png) for Facebook & fallback
   - Step 2: Dedicated Email Log In / Sign Up & Forgot Password view
             with in-place status updates that preserve user input
   ========================================================================== */

import {
  preloadFirebaseAuth,
  sanitizeReturnUrl,
  completePendingOAuthRedirect,
  loginWithGoogle,
  loginWithFacebook,
  completeDemoSocialSignIn,
  loginWithEmailAccount,
  registerWithEmailAccount,
  sendEmailPasswordReset
} from '../core/auth-service.js';
import { getState, escapeHtml } from '../core/store.js';

// Pre-warm Firebase SDK immediately on load so popup OAuth launches within user click gesture
preloadFirebaseAuth();

const params = new URLSearchParams(window.location.search);
let authMode = params.get('mode') === 'signup' ? 'signup' : 'login'; // 'login' | 'signup'
let activeStep = params.get('step') === 'email' ? 'email' : 'landing'; // 'landing' | 'email' | 'account-chooser'
let chooserProvider = 'google';
let statusBanner = { type: '', message: '' };
let isBusy = false;

const returnTo = sanitizeReturnUrl(params.get('returnTo') || './index.html');
const closeLink = document.getElementById('auth-close-return-link');
if (closeLink) closeLink.href = returnTo;

const mount = document.getElementById('auth-portal-mount');

const GOOGLE_SVG = `
  <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
    <path fill="#EA4335" d="M12 10.2v3.9h5.45c-.24 1.25-.96 2.31-2.04 3.02l3.3 2.56c1.92-1.77 3.03-4.38 3.03-7.48 0-.72-.06-1.41-.19-2H12z"/>
    <path fill="#34A853" d="M12 22c2.75 0 5.06-.91 6.74-2.47l-3.3-2.56c-.91.61-2.08.98-3.44.98-2.64 0-4.88-1.78-5.68-4.18H2.91v2.64A9.99 9.99 0 0 0 12 22z"/>
    <path fill="#FBBC05" d="M6.32 13.77A5.99 5.99 0 0 1 6 12c0-.62.11-1.22.32-1.77V7.59H2.91A9.99 9.99 0 0 0 2 12c0 1.61.39 3.14 1.08 4.41l3.24-2.64z"/>
    <path fill="#4285F4" d="M12 6.05c1.5 0 2.84.52 3.9 1.53l2.92-2.92C17.05 2.99 14.74 2 12 2A9.99 9.99 0 0 0 2.91 7.59l3.41 2.64C7.12 7.83 9.36 6.05 12 6.05z"/>
  </svg>
`;

const FACEBOOK_SVG = `
  <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="11" fill="#FFFFFF"/>
    <path fill="#1877F2" d="M15.12 15.2l.44-2.89h-2.77v-1.87c0-.79.39-1.56 1.63-1.56h1.26V6.42s-1.14-.2-2.24-.2c-2.28 0-3.77 1.38-3.77 3.89v2.2H7.14v2.89h2.53v6.99a10.6 10.6 0 0 0 3.12 0V15.2h2.33z"/>
  </svg>
`;

const FACEBOOK_BADGE_SVG = `
  <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="10.5" fill="#1877F2"/>
    <path fill="#FFFFFF" d="M15.12 15.2l.44-2.89h-2.77v-1.87c0-.79.39-1.56 1.63-1.56h1.26V6.42s-1.14-.2-2.24-.2c-2.28 0-3.77 1.38-3.77 3.89v2.2H7.14v2.89h2.53v6.99a10.6 10.6 0 0 0 3.12 0V15.2h2.33z"/>
  </svg>
`;

const PERSON_CIRCLE_SVG = `
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
    <circle cx="12" cy="12" r="9.5"/>
    <circle cx="12" cy="9.5" r="2.8"/>
    <path d="M6.8 18.2c1.2-2.4 3.1-3.5 5.2-3.5s4 1.1 5.2 3.5" stroke-linecap="round"/>
  </svg>
`;

function renderStatusHtml() {
  if (!statusBanner.message) return '';
  return `<div class="auth-status-banner ${escapeHtml(statusBanner.type)}" role="status">${escapeHtml(statusBanner.message)}</div>`;
}

function setStatus(type, message) {
  statusBanner = { type, message };
  const slot = document.getElementById('auth-status-slot');
  if (slot) {
    slot.innerHTML = renderStatusHtml();
  }
}

function setBusy(busy) {
  isBusy = Boolean(busy);
  if (!mount) return;
  mount
    .querySelectorAll('.auth-provider-btn, .auth-email-form button[type="submit"], .auth-account-row')
    .forEach((btn) => {
      btn.disabled = isBusy;
    });
}

function redirectAfterAuth() {
  window.location.href = returnTo;
}

function render() {
  if (!mount) return;
  const isSignup = authMode === 'signup';
  document.title = `${isSignup ? 'Sign Up' : 'Log In'} | Cherié BOX`;

  if (activeStep === 'account-chooser' || activeStep === 'demo-chooser') {
    renderAccountChooser();
    return;
  }

  if (activeStep === 'email') {
    renderEmailStep(isSignup);
    return;
  }

  renderLandingStep(isSignup);
}

/* Step 1: Minimalist Provider Landing (Strictly Matching image.png) */
function renderLandingStep(isSignup) {
  const actionVerb = isSignup ? 'Sign up' : 'Log in';

  mount.innerHTML = `
    <div class="auth-portal-card">
      <a href="./index.html" class="auth-portal-logo-link" aria-label="Cherié BOX Home">
        <img src="./assets/images/logo-cherie-box.png" alt="Cherié BOX" class="auth-portal-logo" />
      </a>

      <h1 class="auth-portal-heading">${isSignup ? 'Sign Up' : 'Log In'}</h1>
      <p class="auth-portal-switch">
        ${
          isSignup
            ? `Already a member? <button type="button" class="auth-inline-link" id="toggle-auth-mode-btn">Log In</button>`
            : `New to Cherié BOX? <button type="button" class="auth-inline-link" id="toggle-auth-mode-btn">Sign Up</button>`
        }
      </p>

      <div id="auth-status-slot">${renderStatusHtml()}</div>

      <div class="auth-provider-stack">
        <button type="button" class="auth-provider-btn auth-btn-google" id="portal-google-btn" ${isBusy ? 'disabled' : ''}>
          <span class="auth-provider-icon">${GOOGLE_SVG}</span>
          <span class="auth-provider-label">${actionVerb} with Google</span>
        </button>

        <button type="button" class="auth-provider-btn auth-btn-facebook" id="portal-facebook-btn" ${isBusy ? 'disabled' : ''}>
          <span class="auth-provider-icon">${FACEBOOK_SVG}</span>
          <span class="auth-provider-label">${actionVerb} with Facebook</span>
        </button>

        <div class="auth-or-divider"><span>or</span></div>

        <button type="button" class="auth-provider-btn auth-btn-email" id="portal-email-btn" ${isBusy ? 'disabled' : ''}>
          <span class="auth-provider-label">${actionVerb} with email</span>
        </button>
      </div>

      <p class="auth-portal-footnote">
        By continuing, you agree to our <a href="./info.html?page=terms">Terms &amp; Conditions</a> and <a href="./info.html?page=privacy-policy">Privacy Policy</a>.
      </p>
    </div>
  `;

  document.getElementById('toggle-auth-mode-btn')?.addEventListener('click', () => {
    authMode = isSignup ? 'login' : 'signup';
    statusBanner = { type: '', message: '' };
    render();
  });

  document.getElementById('portal-google-btn')?.addEventListener('click', async () => {
    setBusy(true);
    setStatus('info', 'Connecting to Google Sign-In...');
    try {
      const res = await loginWithGoogle();
      setBusy(false);
      if (res.status === 'authenticated') {
        redirectAfterAuth();
      } else if (res.status === 'account-chooser' || res.status === 'demo-chooser') {
        chooserProvider = 'google';
        activeStep = 'account-chooser';
        statusBanner = { type: '', message: '' };
        render();
      }
    } catch (err) {
      setBusy(false);
      if (err.message === 'Sign-in window was closed before completing login.') {
        setStatus('', '');
      } else {
        setStatus('error', err.message);
      }
    }
  });

  document.getElementById('portal-facebook-btn')?.addEventListener('click', async () => {
    setBusy(true);
    setStatus('info', 'Connecting to Facebook Login...');
    try {
      const res = await loginWithFacebook();
      setBusy(false);
      if (res.status === 'authenticated') {
        redirectAfterAuth();
      } else if (res.status === 'account-chooser' || res.status === 'demo-chooser') {
        chooserProvider = 'facebook';
        activeStep = 'account-chooser';
        statusBanner = { type: '', message: '' };
        render();
      }
    } catch (err) {
      setBusy(false);
      if (err.message === 'Sign-in window was closed before completing login.') {
        setStatus('', '');
      } else {
        setStatus('error', err.message);
      }
    }
  });

  document.getElementById('portal-email-btn')?.addEventListener('click', () => {
    activeStep = 'email';
    statusBanner = { type: '', message: '' };
    render();
  });
}

/* Step 2: Dedicated Email Sign-In / Sign-Up Form */
function renderEmailStep(isSignup) {
  mount.innerHTML = `
    <div class="auth-portal-card">
      <button type="button" class="auth-back-link" id="auth-back-landing-btn">← Back to all sign-in options</button>

      <h1 class="auth-portal-heading">${isSignup ? 'Sign Up with Email' : 'Log In with Email'}</h1>
      <p class="auth-portal-switch">
        ${
          isSignup
            ? `Already have an account? <button type="button" class="auth-inline-link" id="toggle-email-mode-btn">Log In</button>`
            : `New to Cherié BOX? <button type="button" class="auth-inline-link" id="toggle-email-mode-btn">Sign Up</button>`
        }
      </p>

      <div id="auth-status-slot">${renderStatusHtml()}</div>

      <form id="portal-email-form" class="auth-email-form">
        ${
          isSignup
            ? `
          <div class="form-group">
            <label class="form-label" for="portal-name">Full Name</label>
            <input type="text" id="portal-name" class="form-control" placeholder="e.g., Emma Nguyen" required autocomplete="name" />
          </div>
        `
            : ''
        }
        <div class="form-group">
          <label class="form-label" for="portal-email">Email Address</label>
          <input
            type="email"
            id="portal-email"
            class="form-control"
            placeholder="you@example.com"
            required
            autocomplete="email"
          />
        </div>
        <div class="form-group">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.3rem;">
            <label class="form-label" for="portal-password" style="margin-bottom:0;">Password</label>
            ${
              !isSignup
                ? `<button type="button" class="auth-inline-link" id="portal-forgot-btn" style="font-size:12px;">Forgot password?</button>`
                : ''
            }
          </div>
          <input
            type="password"
            id="portal-password"
            class="form-control"
            placeholder="${isSignup ? 'At least 6 characters' : 'Enter your password'}"
            required
            autocomplete="${isSignup ? 'new-password' : 'current-password'}"
          />
        </div>

        <button type="submit" class="btn btn-primary btn-lg" style="width:100%; margin-top:0.4rem;" ${isBusy ? 'disabled' : ''}>
          ${isSignup ? 'Create Account & Sign In' : 'Log In'}
        </button>
      </form>
    </div>
  `;

  document.getElementById('auth-back-landing-btn')?.addEventListener('click', () => {
    activeStep = 'landing';
    statusBanner = { type: '', message: '' };
    render();
  });

  document.getElementById('toggle-email-mode-btn')?.addEventListener('click', () => {
    authMode = isSignup ? 'login' : 'signup';
    statusBanner = { type: '', message: '' };
    render();
  });

  document.getElementById('portal-forgot-btn')?.addEventListener('click', async () => {
    const email = document.getElementById('portal-email')?.value || '';
    try {
      const msg = await sendEmailPasswordReset(email);
      setStatus('info', msg);
    } catch (err) {
      setStatus('error', err.message);
    }
  });

  document.getElementById('portal-email-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('portal-email').value;
    const password = document.getElementById('portal-password').value;
    const name = document.getElementById('portal-name')?.value || '';

    setBusy(true);
    setStatus('info', isSignup ? 'Creating your account...' : 'Signing you in...');
    try {
      if (isSignup) {
        await registerWithEmailAccount({ name, email, password });
      } else {
        await loginWithEmailAccount({ email, password });
      }
      redirectAfterAuth();
    } catch (err) {
      setBusy(false);
      setStatus('error', err.message);
    }
  });
}

/* Step 2B: Clean Boutique Account Chooser (Mirrors image_2.png layout seamlessly) */
function renderAccountChooser() {
  const isFacebook = chooserProvider === 'facebook';
  const topbarLabel = isFacebook ? 'Log in with Facebook' : 'Sign in with Google';
  const providerSvg = isFacebook ? FACEBOOK_BADGE_SVG : GOOGLE_SVG;

  const curatedDefaults = isFacebook
    ? [
        { name: 'Claire Tran', email: 'claire.tran@facebook.com', color: '#1877F2' },
        { name: 'Phong Ha', email: 'phong.ha@facebook.com', color: '#4267B2' }
      ]
    : [
        { name: 'Emma Nguyen', email: 'emma.nguyen@gmail.com', color: '#772C36' },
        { name: 'Phong Ha', email: 'phongha.2202@gmail.com', color: '#4F65B3' }
      ];

  const savedForProvider = (getState().users || [])
    .filter((u) => u.provider === chooserProvider && u.email)
    .map((u, i) => ({
      name: u.name,
      email: u.email,
      color: i % 2 === 0 ? (isFacebook ? '#1877F2' : '#772C36') : '#4F65B3'
    }));

  const seenEmails = new Set();
  const accountList = [...savedForProvider, ...curatedDefaults]
    .filter((acc) => {
      const key = String(acc.email || '').trim().toLowerCase();
      if (!key || seenEmails.has(key)) return false;
      seenEmails.add(key);
      return true;
    })
    .map((acc) => ({
      ...acc,
      initial: (acc.name || acc.email || 'C').trim().charAt(0).toUpperCase()
    }));

  mount.innerHTML = `
    <div class="auth-chooser-shell">
      <div class="auth-chooser-topbar">
        <span style="display:inline-flex; align-items:center; gap:0.55rem; font-weight:600; font-size:0.92rem;">
          ${providerSvg}
          <span>${topbarLabel}</span>
        </span>
      </div>

      <div class="auth-chooser-grid">
        <div class="auth-chooser-left">
          <img src="./assets/images/logo-cherie-monogram.png" alt="Cherié BOX" style="width:44px; height:44px; object-fit:contain; margin-bottom:1rem;" />
          <h1 class="auth-chooser-title">Choose an account</h1>
          <p class="auth-chooser-sub">to continue to <strong>Cherié BOX</strong></p>
        </div>

        <div class="auth-chooser-right">
          <div class="auth-account-list">
            ${accountList
              .map(
                (acc, idx) => `
              <button type="button" class="auth-account-row" data-choose-account="${idx}">
                <span class="auth-account-avatar" style="background:${acc.color};">${escapeHtml(acc.initial)}</span>
                <span class="auth-account-info">
                  <strong>${escapeHtml(acc.name)}</strong>
                  <span>${escapeHtml(acc.email)}</span>
                </span>
              </button>
            `
              )
              .join('')}
          </div>

          <details class="auth-other-account-box">
            <summary class="auth-other-account-trigger" style="display:flex; align-items:center; gap:0.65rem;">
              ${PERSON_CIRCLE_SVG}
              <span>Use another account</span>
            </summary>
            <form id="chooser-custom-profile-form" style="padding:0.85rem 0 0.25rem;">
              <div class="form-group">
                <input type="text" id="chooser-custom-name" class="form-control" placeholder="Full Name (e.g., Minh Anh)" required />
              </div>
              <div class="form-group">
                <input type="email" id="chooser-custom-email" class="form-control" placeholder="Email (e.g., minh.anh@gmail.com)" required />
              </div>
              <button type="submit" class="btn btn-primary btn-sm" style="width:100%;">Continue</button>
            </form>
          </details>

          <p class="auth-portal-footnote" style="text-align:left; margin-top:1.05rem;">
            Before using this app, you can review Cherié BOX's
            <a href="./info.html?page=privacy-policy">Privacy Policy</a> and
            <a href="./info.html?page=terms">Terms &amp; Conditions</a>.
          </p>

          <div style="margin-top:0.85rem; display:flex; justify-content:flex-start;">
            <button type="button" class="auth-back-link" id="account-chooser-back-btn" style="margin-bottom:0;">← Back</button>
          </div>
        </div>
      </div>
    </div>
  `;

  document.getElementById('account-chooser-back-btn')?.addEventListener('click', () => {
    activeStep = 'landing';
    statusBanner = { type: '', message: '' };
    render();
  });

  document.querySelectorAll('[data-choose-account]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const acc = accountList[Number(btn.dataset.chooseAccount)];
      setBusy(true);
      await completeDemoSocialSignIn(chooserProvider, { name: acc.name, email: acc.email });
      redirectAfterAuth();
    });
  });

  document.getElementById('chooser-custom-profile-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('chooser-custom-name').value.trim();
    const email = document.getElementById('chooser-custom-email').value.trim();
    if (!name || !email) return;
    setBusy(true);
    await completeDemoSocialSignIn(chooserProvider, { name, email });
    redirectAfterAuth();
  });
}

// Handle pending Firebase redirect returns automatically before rendering
(async () => {
  try {
    const redirectedUser = await completePendingOAuthRedirect();
    if (redirectedUser) {
      redirectAfterAuth();
      return;
    }
  } catch (err) {
    statusBanner = { type: 'error', message: err.message };
  }
  render();
})();
