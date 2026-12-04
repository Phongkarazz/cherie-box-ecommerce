/* ==========================================================================
   CHERIÉ BOX — Dedicated Auth Portal Controller (auth.html)
   Supports:
   - Step 1: Full-screen minimalist landing (Google, Facebook, or Email)
             matching image.png with Log In <-> Sign Up switching
   - Live Firebase OAuth Mode (opens real accounts.google.com / facebook.com)
   - Safe Demo Preview Chooser (when Firebase keys are not yet configured)
   - Step 2: Dedicated Email Log In / Sign Up & Forgot Password view
   ========================================================================== */

import { isLiveFirebaseAuthEnabled } from '../core/auth-config.js';
import {
  sanitizeReturnUrl,
  completePendingOAuthRedirect,
  loginWithGoogle,
  loginWithFacebook,
  completeDemoSocialSignIn,
  loginWithEmailAccount,
  registerWithEmailAccount,
  sendEmailPasswordReset
} from '../core/auth-service.js';
import { escapeHtml } from '../core/store.js';

const params = new URLSearchParams(window.location.search);
let authMode = params.get('mode') === 'signup' ? 'signup' : 'login'; // 'login' | 'signup'
let activeStep = params.get('step') === 'email' ? 'email' : 'landing'; // 'landing' | 'email' | 'demo-chooser'
let demoProvider = 'google';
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

function setStatus(type, message) {
  statusBanner = { type, message };
  render();
}

function redirectAfterAuth() {
  window.location.href = returnTo;
}

function renderStatusHtml() {
  if (!statusBanner.message) return '';
  return `<div class="auth-status-banner ${escapeHtml(statusBanner.type)}" role="status">${escapeHtml(statusBanner.message)}</div>`;
}

function render() {
  if (!mount) return;
  const isSignup = authMode === 'signup';
  document.title = `${isSignup ? 'Sign Up' : 'Log In'} | Cherié BOX`;

  if (activeStep === 'demo-chooser') {
    renderDemoChooser();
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
  const liveReady = isLiveFirebaseAuthEnabled();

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

      ${renderStatusHtml()}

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
        ${
          liveReady
            ? 'You will be redirected to your chosen provider to sign in securely.'
            : 'By continuing, you agree to our <a href="./info.html?page=terms">Terms &amp; Conditions</a> and <a href="./info.html?page=privacy-policy">Privacy Policy</a>.'
        }
      </p>
    </div>
  `;

  document.getElementById('toggle-auth-mode-btn')?.addEventListener('click', () => {
    authMode = isSignup ? 'login' : 'signup';
    statusBanner = { type: '', message: '' };
    render();
  });

  document.getElementById('portal-google-btn')?.addEventListener('click', async () => {
    isBusy = true;
    setStatus('info', 'Connecting to Google Sign-In...');
    try {
      const res = await loginWithGoogle();
      isBusy = false;
      if (res.status === 'authenticated') {
        redirectAfterAuth();
      } else if (res.status === 'demo-chooser') {
        demoProvider = 'google';
        activeStep = 'demo-chooser';
        statusBanner = { type: '', message: '' };
        render();
      }
    } catch (err) {
      isBusy = false;
      setStatus('error', err.message);
    }
  });

  document.getElementById('portal-facebook-btn')?.addEventListener('click', async () => {
    isBusy = true;
    setStatus('info', 'Connecting to Facebook Login...');
    try {
      const res = await loginWithFacebook();
      isBusy = false;
      if (res.status === 'authenticated') {
        redirectAfterAuth();
      } else if (res.status === 'demo-chooser') {
        demoProvider = 'facebook';
        activeStep = 'demo-chooser';
        statusBanner = { type: '', message: '' };
        render();
      }
    } catch (err) {
      isBusy = false;
      setStatus('error', err.message);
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

      ${renderStatusHtml()}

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
            value="${!isSignup && !isLiveFirebaseAuthEnabled() ? 'emma.nguyen@cheriebox.vn' : ''}"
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
            value="${!isSignup && !isLiveFirebaseAuthEnabled() ? 'Password123' : ''}"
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

    isBusy = true;
    setStatus('info', isSignup ? 'Creating your account...' : 'Signing you in...');
    try {
      if (isSignup) {
        await registerWithEmailAccount({ name, email, password });
      } else {
        await loginWithEmailAccount({ email, password });
      }
      redirectAfterAuth();
    } catch (err) {
      isBusy = false;
      setStatus('error', err.message);
    }
  });
}

/* Step 2B: Transparent Safe Demo Preview Account Chooser (active only when Firebase keys are empty) */
function renderDemoChooser() {
  const isFacebook = demoProvider === 'facebook';
  const providerLabel = isFacebook ? 'Facebook' : 'Google';
  const providerSvg = isFacebook ? FACEBOOK_SVG : GOOGLE_SVG;

  const sampleAccounts = isFacebook
    ? [
        { name: 'Claire Tran', email: 'claire.tran@facebook.com', initial: 'C', color: '#1877F2' },
        { name: 'Phong Ha', email: 'phong.ha@facebook.com', initial: 'P', color: '#4267B2' }
      ]
    : [
        { name: 'Emma Nguyen', email: 'emma.nguyen@gmail.com', initial: 'E', color: '#772C36' },
        { name: 'Phong Ha', email: 'phongha.2202@gmail.com', initial: 'P', color: '#4F65B3' }
      ];

  mount.innerHTML = `
    <div class="auth-chooser-shell">
      <div class="auth-chooser-topbar">
        <span style="display:inline-flex; align-items:center; gap:0.55rem; font-weight:600; font-size:0.9rem;">
          ${providerSvg}
          <span>Sign in with ${providerLabel}</span>
        </span>
        <span class="auth-demo-pill">Demo Preview Mode</span>
      </div>

      <div class="auth-chooser-grid">
        <div class="auth-chooser-left">
          <img src="./assets/images/logo-cherie-monogram.png" alt="Cherié BOX" style="width:44px; height:44px; object-fit:contain; margin-bottom:1rem;" />
          <h1 class="auth-chooser-title">Choose an account</h1>
          <p class="auth-chooser-sub">to continue to <strong>Cherié BOX</strong></p>
          <p class="auth-chooser-notice">
            Live ${providerLabel} OAuth activates automatically once you add your free Firebase config in <code>js/core/auth-config.js</code>.
          </p>
        </div>

        <div class="auth-chooser-right">
          <div class="auth-account-list">
            ${sampleAccounts
              .map(
                (acc, idx) => `
              <button type="button" class="auth-account-row" data-demo-account="${idx}">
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
            <summary class="auth-other-account-trigger">
              <span>+ Use another demo name &amp; email</span>
            </summary>
            <form id="demo-custom-profile-form" style="padding:0.85rem 0 0.25rem;">
              <div class="form-group">
                <input type="text" id="demo-custom-name" class="form-control" placeholder="Display Name (e.g., Minh Anh)" required />
              </div>
              <div class="form-group">
                <input type="email" id="demo-custom-email" class="form-control" placeholder="Email (e.g., minh.anh@gmail.com)" required />
              </div>
              <button type="submit" class="btn btn-primary btn-sm" style="width:100%;">Continue as this account</button>
            </form>
          </details>

          <div style="margin-top:1.15rem; display:flex; justify-content:space-between; align-items:center;">
            <button type="button" class="auth-back-link" id="demo-chooser-back-btn" style="margin-bottom:0;">← Back</button>
            <a href="./info.html?page=privacy-policy" class="auth-inline-link" style="font-size:12px;">Privacy Policy</a>
          </div>
        </div>
      </div>
    </div>
  `;

  document.getElementById('demo-chooser-back-btn')?.addEventListener('click', () => {
    activeStep = 'landing';
    render();
  });

  document.querySelectorAll('[data-demo-account]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const acc = sampleAccounts[Number(btn.dataset.demoAccount)];
      completeDemoSocialSignIn(demoProvider, { name: acc.name, email: acc.email });
      redirectAfterAuth();
    });
  });

  document.getElementById('demo-custom-profile-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('demo-custom-name').value.trim();
    const email = document.getElementById('demo-custom-email').value.trim();
    if (!name || !email) return;
    completeDemoSocialSignIn(demoProvider, { name, email });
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
