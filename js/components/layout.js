/* ==========================================================================
   CHERIÉ BOX V2 — Shared Global Shell (Header, 4-Tab Nav, Auth, Noti Bell
   with Inline Rating & 2-Option Return Modals, Cart Drawer, Footer & Chatbot)
   ========================================================================== */

import {
  BRAND_INFO,
  READY_MADE_SKUS,
  ALL_STUDIO_ITEMS,
  formatVND
} from '../data/catalog.js';
import {
  getState,
  escapeHtml,
  signInWithEmail,
  signUpWithEmail,
  signInWithSocial,
  signOutUser,
  updateCartQty,
  removeCartItem,
  getCartSummary,
  markNotificationRead,
  markAllNotificationsRead,
  markOrderAsDelivered,
  submitOrderRating,
  submitOrderReturn,
  RETURN_REASONS
} from '../core/store.js';
import { mountChatbotWidget } from './chatbot-widget.js';

export function showToast(message) {
  let stack = document.getElementById('toast-container');
  if (!stack) {
    stack = document.createElement('div');
    stack.id = 'toast-container';
    stack.className = 'toast-container';
    document.body.appendChild(stack);
  }
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  stack.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 220ms ease';
    setTimeout(() => el.remove(), 240);
  }, 3000);
}

export function initLayout(activeTab = 'home') {
  const headerMount = document.getElementById('site-header-mount');
  const footerMount = document.getElementById('site-footer-mount');

  if (headerMount) headerMount.innerHTML = renderHeaderMarkup(activeTab);
  if (footerMount) footerMount.innerHTML = renderFooterMarkup();

  injectGlobalModalsAndDrawers();
  syncHeaderAndCartState();
  bindGlobalEvents();
  mountChatbotWidget();

  window.addEventListener('cherie:statechange', syncHeaderAndCartState);
}

function renderHeaderMarkup(activeTab) {
  const promo = escapeHtml(BRAND_INFO.promoBanner);
  const promoGroup = Array.from({ length: 6 }, () => `<span>✦ ${promo}</span><span class="promo-dot">•</span>`).join('');
  return `
    <!-- Top Christmas Sale Animated Marquee Bar -->
    <a href="./shop.html?occasion=holidays&sub=christmas" class="top-promo-bar" id="top-promo-bar">
      <div class="top-promo-track">
        <div class="top-promo-group">${promoGroup}</div>
        <div class="top-promo-group" aria-hidden="true">${promoGroup}</div>
      </div>
    </a>

    <!-- Main Sticky Header -->
    <header class="site-header">
      <div class="container header-main-row">
        <a href="./index.html" class="brand-logo" id="header-brand-logo" aria-label="Cherié BOX Home">
          <img src="./assets/images/logo-cherie-box.png" alt="Cherié BOX" class="header-logo-img" />
        </a>

        <!-- Centered Search Bar -->
        <div class="header-search-wrap">
          <form class="header-search-form" id="global-search-form" action="./shop.html" method="get" role="search">
            <label for="global-search-input" class="sr-only">Search gifts</label>
            <input
              type="search"
              id="global-search-input"
              name="q"
              class="header-search-input"
              placeholder="Search gift boxes, candles, mugs, occasions..."
              autocomplete="off"
            />
            <button type="submit" class="header-search-btn" aria-label="Search">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
            </button>
          </form>
          <div class="search-dropdown" id="global-search-dropdown"></div>
        </div>

        <!-- Right Icons: Notification Bell + Sign In / User Silhouette + Cart -->
        <div class="header-actions">
          <div class="header-popover-anchor">
            <button type="button" class="header-icon-btn" id="header-noti-btn" aria-label="Notifications">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
              <span class="header-badge hidden" id="header-noti-badge">0</span>
            </button>

            <div class="noti-drawer-popover" id="header-noti-popover">
              <div class="noti-popover-head">
                <strong>Notifications</strong>
                <div style="display:flex; gap:0.4rem;">
                  <button type="button" class="text-link-btn" id="simulate-delivered-btn" title="Simulate delivery of latest order">+ Simulate Delivered</button>
                  <button type="button" class="text-link-btn" id="mark-all-read-btn">Mark all read</button>
                </div>
              </div>
              <div class="noti-popover-list" id="header-noti-list"></div>
            </div>
          </div>

          <!-- Auth Slot: 'Sign In' button initially -> User Silhouette Icon after Sign In -->
          <div class="header-popover-anchor" id="header-auth-slot"></div>

          <!-- Shopping Cart Button (Fly-to-Cart Target) -->
          <button type="button" class="header-icon-btn" id="header-cart-btn" aria-label="Shopping Cart">
            <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
            <span class="header-badge hidden" id="header-cart-badge">0</span>
          </button>
        </div>
      </div>

      <!-- Centered 4-Item Primary Navigation Row (Bigger & More Noticeable) -->
      <nav class="header-nav-row" aria-label="Primary Navigation">
        <div class="container">
          <ul class="primary-nav-list">
            <li><a href="./index.html" class="primary-nav-link ${activeTab === 'home' ? 'active' : ''}" id="nav-link-home">HOME</a></li>
            <li><a href="./shop.html" class="primary-nav-link ${activeTab === 'shop' ? 'active' : ''}" id="nav-link-shop">SHOP</a></li>
            <li><a href="./gift-studio.html" class="primary-nav-link ${activeTab === 'studio' ? 'active' : ''}" id="nav-link-studio">GIFT STUDIO</a></li>
            <li><a href="./cherie-moment.html" class="primary-nav-link ${activeTab === 'moment' ? 'active' : ''}" id="nav-link-moment">CHERIÉ MOMENT</a></li>
          </ul>
        </div>
      </nav>
    </header>
  `;
}

function renderFooterMarkup() {
  return `
    <footer class="site-footer">
      <div class="container footer-wireframe-grid">
        <div class="footer-brand-col">
          <a href="./index.html" class="footer-logo-lockup">
            <img src="./assets/images/logo-cherie-box-light.png" alt="Cherié BOX" class="footer-logo-img" />
          </a>
          <span class="footer-brand-sub" style="display:block; margin-bottom:0.75rem;">A moment to cherish, a memory to keep.</span>
          <p class="footer-contact-meta">
            Hotline / Zalo: <strong>${escapeHtml(BRAND_INFO.phone)}</strong><br/>
            Email: <strong>${escapeHtml(BRAND_INFO.email)}</strong>
          </p>
        </div>

        <div>
          <h3 class="footer-col-title">SUPPORT</h3>
          <ul class="footer-link-list">
            <li><a href="./info.html?page=contact">Contact Us</a></li>
            <li><a href="./info.html?page=faqs">FAQs</a></li>
            <li><a href="./tracking.html">Shippings</a></li>
            <li><a href="./info.html?page=warranty">Warranty</a></li>
          </ul>
        </div>

        <div>
          <h3 class="footer-col-title">POLICY</h3>
          <ul class="footer-link-list">
            <li><a href="./info.html?page=terms">Terms &amp; Condition</a></li>
            <li><a href="./info.html?page=refund-return">Refund &amp; Return</a></li>
            <li><a href="./info.html?page=shipping-policy">Shipping Policy</a></li>
            <li><a href="./info.html?page=privacy-policy">Privacy Policy</a></li>
          </ul>
        </div>

        <div>
          <h3 class="footer-col-title">COMPANY</h3>
          <ul class="footer-link-list">
            <li><a href="./about.html">About Us</a></li>
            <li><a href="./about.html#brand-values">Brand Value</a></li>
          </ul>
          <div class="footer-social-row" aria-label="Social Media Links">
            <a href="${escapeHtml(BRAND_INFO.socials.instagram)}" target="_blank" rel="noopener noreferrer" class="social-circle-link social-ig" aria-label="Instagram" title="Instagram">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <rect x="2.5" y="2.5" width="19" height="19" rx="5.2" ry="5.2"/>
                <circle cx="12" cy="12" r="4.3"/>
                <circle cx="17.4" cy="6.6" r="1.15" fill="currentColor" stroke="none"/>
              </svg>
            </a>
            <a href="${escapeHtml(BRAND_INFO.socials.facebook)}" target="_blank" rel="noopener noreferrer" class="social-circle-link social-fb" aria-label="Facebook" title="Facebook">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M13.6 21v-8.2h2.76l.41-3.2H13.6V7.56c0-.93.26-1.56 1.59-1.56h1.7V3.14c-.29-.04-1.3-.14-2.47-.14-2.45 0-4.12 1.49-4.12 4.23v2.37H7.53v3.2h2.77V21h3.3z"/>
              </svg>
            </a>
            <a href="${escapeHtml(BRAND_INFO.socials.tiktok)}" target="_blank" rel="noopener noreferrer" class="social-circle-link social-tt" aria-label="TikTok" title="TikTok">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.13v13.38a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.27 6.27 0 0 0-.79-.05 6.02 6.02 0 0 0-6.02 6.03 6.02 6.02 0 0 0 6.02 6.02 6.02 6.02 0 0 0 6.01-6.02V8.67a7.9 7.9 0 0 0 4.62 1.48V7.02c-.29 0-.57-.11-.85-.33z"/>
              </svg>
            </a>
          </div>
        </div>
      </div>

      <div class="container footer-copyright-bar">
        <span>© 2026 ${escapeHtml(BRAND_INFO.formalName)}. All rights reserved.</span>
        <span>Cash on Delivery (COD) • Nationwide Delivery via GHN</span>
      </div>
    </footer>
  `;
}

function injectGlobalModalsAndDrawers() {
  if (document.getElementById('cherie-v2-overlays')) return;
  const host = document.createElement('div');
  host.id = 'cherie-v2-overlays';
  host.innerHTML = `
    <!-- Slide-over Cart Drawer -->
    <div class="drawer-backdrop" id="cart-drawer-backdrop" aria-hidden="true">
      <aside class="cart-drawer" aria-label="Shopping Cart">
        <div class="cart-drawer-header">
          <h2>Your Gift Cart</h2>
          <button type="button" class="modal-close-btn" id="close-cart-btn" aria-label="Close cart">✕</button>
        </div>
        <div class="cart-drawer-body" id="cart-drawer-items"></div>
        <div class="cart-drawer-footer" id="cart-drawer-footer"></div>
      </aside>
    </div>

    <!-- Sign In / Sign Up Modal (Google, Email, Facebook) -->
    <div class="modal-backdrop" id="auth-modal-backdrop" aria-hidden="true">
      <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="auth-modal-title">
        <button type="button" class="modal-close-btn" data-close-modal="auth-modal-backdrop" aria-label="Close">✕</button>
        <h2 class="modal-title" id="auth-modal-title">Welcome to CheriéBox</h2>
        <p class="modal-subtitle">Sign in with Google, Facebook, or your email to track orders and save moments.</p>

        <div class="social-auth-grid">
          <button type="button" class="social-btn" id="auth-google-btn" data-social-provider="google">
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#EA4335" d="M12 10.2v3.9h5.45c-.24 1.25-.96 2.31-2.04 3.02l3.3 2.56c1.92-1.77 3.03-4.38 3.03-7.48 0-.72-.06-1.41-.19-2H12z"/>
              <path fill="#34A853" d="M12 22c2.75 0 5.06-.91 6.74-2.47l-3.3-2.56c-.91.61-2.08.98-3.44.98-2.64 0-4.88-1.78-5.68-4.18H2.91v2.64A9.99 9.99 0 0 0 12 22z"/>
              <path fill="#FBBC05" d="M6.32 13.77A5.99 5.99 0 0 1 6 12c0-.62.11-1.22.32-1.77V7.59H2.91A9.99 9.99 0 0 0 2 12c0 1.61.39 3.14 1.08 4.41l3.24-2.64z"/>
              <path fill="#4285F4" d="M12 6.05c1.5 0 2.84.52 3.9 1.53l2.92-2.92C17.05 2.99 14.74 2 12 2A9.99 9.99 0 0 0 2.91 7.59l3.41 2.64C7.12 7.83 9.36 6.05 12 6.05z"/>
            </svg>
            <span>Continue with Google</span>
          </button>
          <button type="button" class="social-btn" id="auth-facebook-btn" data-social-provider="facebook">
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="10.5" fill="#1877F2"/>
              <path fill="#FFFFFF" d="M15.12 15.2l.44-2.89h-2.77v-1.87c0-.79.39-1.56 1.63-1.56h1.26V6.42s-1.14-.2-2.24-.2c-2.28 0-3.77 1.38-3.77 3.89v2.2H7.14v2.89h2.53v6.99a10.6 10.6 0 0 0 3.12 0V15.2h2.33z"/>
            </svg>
            <span>Continue with Facebook</span>
          </button>
        </div>

        <div class="auth-divider">or with email</div>

        <div class="tab-pills">
          <button type="button" class="tab-pill-btn active" id="tab-auth-signin">Sign In</button>
          <button type="button" class="tab-pill-btn" id="tab-auth-signup">Create Account</button>
        </div>

        <form id="form-email-signin">
          <div class="form-group">
            <label class="form-label" for="signin-email">Email Address</label>
            <input type="email" id="signin-email" class="form-control" value="emma.nguyen@cheriebox.vn" required />
          </div>
          <div class="form-group">
            <label class="form-label" for="signin-password">Password</label>
            <input type="password" id="signin-password" class="form-control" value="Password123" required />
          </div>
          <button type="submit" class="btn btn-primary" style="width:100%;">Sign In</button>
        </form>

        <form id="form-email-signup" style="display:none;">
          <div class="form-group">
            <label class="form-label" for="signup-name">Full Name</label>
            <input type="text" id="signup-name" class="form-control" placeholder="Your full name" required />
          </div>
          <div class="form-group">
            <label class="form-label" for="signup-email">Email Address</label>
            <input type="email" id="signup-email" class="form-control" placeholder="you@example.com" required />
          </div>
          <div class="form-group">
            <label class="form-label" for="signup-password">Password (min 6 chars)</label>
            <input type="password" id="signup-password" class="form-control" placeholder="••••••••" required />
          </div>
          <button type="submit" class="btn btn-primary" style="width:100%;">Create Account</button>
        </form>
      </div>
    </div>

    <!-- Delivered Notification Action 1: Rating Modal (Stars + Comment ONLY, NO media upload) -->
    <div class="modal-backdrop" id="rating-modal-backdrop" aria-hidden="true">
      <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="rating-modal-title">
        <button type="button" class="modal-close-btn" data-close-modal="rating-modal-backdrop" aria-label="Close">✕</button>
        <h2 class="modal-title" id="rating-modal-title">Rate Your Gift Experience</h2>
        <p class="modal-subtitle" id="rating-modal-order-label">Share your star rating and review comment.</p>
        <form id="form-order-rating">
          <input type="hidden" id="rating-order-id" />
          <div class="form-group">
            <label class="form-label">Star Rating</label>
            <div class="star-picker" id="modal-star-picker">
              <button type="button" class="lit" data-rate-star="1">★</button>
              <button type="button" class="lit" data-rate-star="2">★</button>
              <button type="button" class="lit" data-rate-star="3">★</button>
              <button type="button" class="lit" data-rate-star="4">★</button>
              <button type="button" class="lit" data-rate-star="5">★</button>
            </div>
            <input type="hidden" id="rating-stars-val" value="5" />
          </div>
          <div class="form-group">
            <label class="form-label" for="rating-comment-input">Your Review Comment</label>
            <textarea id="rating-comment-input" class="form-control" placeholder="Tell us how the gift box and presentation turned out..." required></textarea>
          </div>
          <button type="submit" class="btn btn-primary" style="width:100%;">Submit Review</button>
        </form>
      </div>
    </div>

    <!-- Delivered Notification Action 2: Return Modal (Strictly 2 Options + Photo/Video Upload) -->
    <div class="modal-backdrop" id="return-modal-backdrop" aria-hidden="true">
      <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="return-modal-title">
        <button type="button" class="modal-close-btn" data-close-modal="return-modal-backdrop" aria-label="Close">✕</button>
        <h2 class="modal-title" id="return-modal-title">Request an Order Return</h2>
        <p class="modal-subtitle" id="return-modal-order-label">Returns are accepted exclusively for damaged/defective or wrong items.</p>
        <form id="form-order-return">
          <input type="hidden" id="return-order-id" />
          <div class="form-group">
            <label class="form-label" for="return-reason-select">Select Return Reason *</label>
            <select id="return-reason-select" class="form-control" required>
              ${RETURN_REASONS.map(
                (r) => `<option value="${escapeHtml(r.id)}">${escapeHtml(r.label)}</option>`
              ).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="return-media-input">Upload Supporting Photo / Video *</label>
            <input type="file" id="return-media-input" class="form-control" accept="image/*,video/*" required />
            <span style="font-size:11.5px; color:var(--text-muted); display:block; margin-top:0.3rem;">
              Please attach a clear photo or video showing the damaged or incorrect item.
            </span>
          </div>
          <button type="submit" class="btn btn-primary" style="width:100%;">Submit Return Request</button>
        </form>
      </div>
    </div>
  `;
  document.body.appendChild(host);
}

export function openCartDrawer() {
  document.getElementById('cart-drawer-backdrop')?.classList.add('open');
}

export function openAuthModal() {
  document.getElementById('auth-modal-backdrop')?.classList.add('open');
}

export function openRatingModal(orderId) {
  const modal = document.getElementById('rating-modal-backdrop');
  if (!modal) return;
  document.getElementById('rating-order-id').value = orderId;
  document.getElementById('rating-modal-order-label').textContent = `Order #${orderId} — Your review will appear on the product page.`;
  document.getElementById('rating-comment-input').value = '';
  modal.classList.add('open');
}

export function openReturnModal(orderId) {
  const modal = document.getElementById('return-modal-backdrop');
  if (!modal) return;
  document.getElementById('return-order-id').value = orderId;
  document.getElementById('return-modal-order-label').textContent = `Order #${orderId} — Select one of the two eligible reasons and upload photo/video evidence.`;
  document.getElementById('return-media-input').value = '';
  modal.classList.add('open');
}

function syncHeaderAndCartState() {
  const state = getState();

  // 1. Auth Slot: 'Sign In' text button initially -> User Silhouette Icon after Sign In!
  const authSlot = document.getElementById('header-auth-slot');
  if (authSlot) {
    if (!state.currentUser) {
      authSlot.innerHTML = `
        <button type="button" class="header-signin-btn" id="header-signin-btn">Sign In</button>
      `;
    } else {
      const providerLabel =
        state.currentUser.provider === 'google'
          ? 'Google Account'
          : state.currentUser.provider === 'facebook'
          ? 'Facebook Account'
          : 'Email Account';
      authSlot.innerHTML = `
        <button type="button" class="header-icon-btn user-avatar-icon-btn" id="header-user-menu-btn" title="${escapeHtml(state.currentUser.name)} (${providerLabel})" aria-label="Account menu">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="8" r="4"/><path d="M4 20c1.8-3.6 5-5.5 8-5.5s6.2 1.9 8 5.5"/></svg>
        </button>
        <div class="user-dropdown-menu" id="header-user-dropdown">
          <div class="user-dropdown-head">
            <strong>${escapeHtml(state.currentUser.name)}</strong>
            <span>${escapeHtml(state.currentUser.email)}</span>
            <span class="user-provider-pill">${providerLabel}</span>
          </div>
          <a href="./tracking.html" class="user-dropdown-link">My Orders &amp; Tracking (${state.orders.length})</a>
          <a href="./cherie-moment.html?filter=saved" class="user-dropdown-link">Saved Moments</a>
          <button type="button" class="user-dropdown-link danger" id="header-signout-btn">Sign Out</button>
        </div>
      `;
    }
  }

  // 2. Cart Badge & Drawer
  const cartSummary = getCartSummary();
  const cartBadge = document.getElementById('header-cart-badge');
  if (cartBadge) {
    cartBadge.textContent = cartSummary.count;
    cartBadge.classList.toggle('hidden', cartSummary.count === 0);
  }

  const cartItemsEl = document.getElementById('cart-drawer-items');
  const cartFooterEl = document.getElementById('cart-drawer-footer');
  if (cartItemsEl && cartFooterEl) {
    if (!state.cart.length) {
      cartItemsEl.innerHTML = `
        <div style="text-align:center; padding:3rem 1rem;">
          <p style="font-family:var(--font-display); font-size:1.45rem; margin-bottom:0.35rem;">Your cart is empty</p>
          <p style="font-size:var(--text-xs); color:var(--text-secondary); margin-bottom:1.25rem;">Explore curated Ready-Made Boxes or build your own in The Gift Studio.</p>
          <div style="display:flex; gap:0.5rem; justify-content:center;">
            <a href="./shop.html" class="btn btn-primary btn-sm">Shop Boxes</a>
            <a href="./gift-studio.html" class="btn btn-secondary btn-sm">Gift Studio</a>
          </div>
        </div>
      `;
      cartFooterEl.innerHTML = '';
    } else {
      cartItemsEl.innerHTML = state.cart
        .map(
          (item) => `
          <div class="cart-item">
            <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" class="cart-item-img" />
            <div class="cart-item-info">
              <div class="cart-item-title">${escapeHtml(item.title)}</div>
              <div class="cart-item-meta">${escapeHtml(item.itemsSummary)}</div>
              ${
                item.lidName
                  ? `<div class="cart-item-tag">Lid Name: "${escapeHtml(item.lidName)}" ${item.engravingFee ? `(+${formatVND(item.engravingFee)})` : '(Free)'}</div>`
                  : ''
              }
              ${item.cardNote ? `<div class="cart-item-tag">Card: "${escapeHtml(item.cardNote)}"</div>` : ''}
              <div class="cart-item-bottom">
                <div class="qty-stepper">
                  <button type="button" data-cart-dec="${escapeHtml(item.cartItemId)}" aria-label="Decrease">−</button>
                  <span>${item.quantity}</span>
                  <button type="button" data-cart-inc="${escapeHtml(item.cartItemId)}" aria-label="Increase">+</button>
                </div>
                <strong style="color:var(--brand-primary); font-size:var(--text-sm);">${formatVND(item.unitPrice * item.quantity)}</strong>
                <button type="button" data-cart-rm="${escapeHtml(item.cartItemId)}" class="cart-remove-btn" aria-label="Remove">✕</button>
              </div>
            </div>
          </div>
        `
        )
        .join('');

      cartFooterEl.innerHTML = `
        <div class="cart-summary-row">
          <span>Subtotal (${cartSummary.count} ${cartSummary.count === 1 ? 'box' : 'boxes'})</span>
          <strong style="color:var(--brand-primary);">${formatVND(cartSummary.subtotal)}</strong>
        </div>
        <p style="font-size:11.5px; color:var(--text-muted); margin-bottom:0.8rem;">GHN delivery fee calculated at Cash on Delivery (COD) checkout.</p>
        <a href="./checkout.html" class="btn btn-primary" style="width:100%;" id="cart-checkout-btn">Complete Your Order →</a>
      `;
    }
  }

  // 3. Notification Bell Badge & Inline Rating / Return Buttons
  const unreadCount = state.notifications.filter((n) => n.unread).length;
  const notiBadge = document.getElementById('header-noti-badge');
  if (notiBadge) {
    notiBadge.textContent = unreadCount;
    notiBadge.classList.toggle('hidden', unreadCount === 0);
  }

  const notiList = document.getElementById('header-noti-list');
  if (notiList) {
    if (!state.notifications.length) {
      notiList.innerHTML = `<p style="padding:1.5rem; text-align:center; font-size:var(--text-xs); color:var(--text-muted);">No notifications yet.</p>`;
    } else {
      notiList.innerHTML = state.notifications
        .map((n) => {
          const linkedOrder = state.orders.find((o) => o.orderId === n.orderId);
          const isDelivered = n.type === 'delivered';
          const ratedDone = linkedOrder?.rated;
          const returnDone = linkedOrder?.returnSubmitted;

          return `
            <div class="noti-card ${n.unread ? 'unread' : ''}" data-noti-id="${escapeHtml(n.id)}">
              <div class="noti-card-top">
                <strong>${escapeHtml(n.title)}</strong>
                <span>${escapeHtml(n.createdAt)}</span>
              </div>
              <p class="noti-card-msg">${escapeHtml(n.message)}</p>
              ${
                isDelivered
                  ? `<div class="noti-inline-actions">
                      <button type="button" class="btn btn-primary btn-sm" data-open-rating="${escapeHtml(n.orderId)}" ${ratedDone ? 'disabled' : ''}>
                        ${ratedDone ? '★ Rated' : '★ Rating'}
                      </button>
                      <button type="button" class="btn btn-secondary btn-sm" data-open-return="${escapeHtml(n.orderId)}" ${returnDone ? 'disabled' : ''}>
                        ${returnDone ? 'Return Sent' : '↩ Return'}
                      </button>
                    </div>`
                  : n.link
                  ? `<a href="${escapeHtml(n.link)}" class="noti-track-link">Track Shipment on GHN →</a>`
                  : ''
              }
            </div>
          `;
        })
        .join('');
    }
  }
}

function bindGlobalEvents() {
  document.addEventListener('click', (e) => {
    // Sign In button
    if (e.target.closest('#header-signin-btn')) {
      openAuthModal();
      return;
    }

    // Logged-in User Silhouette Dropdown
    const userBtn = e.target.closest('#header-user-menu-btn');
    if (userBtn) {
      e.stopPropagation();
      document.getElementById('header-noti-popover')?.classList.remove('open');
      document.getElementById('header-user-dropdown')?.classList.toggle('open');
      return;
    }

    if (e.target.closest('#header-signout-btn')) {
      signOutUser();
      showToast('Signed out successfully.');
      return;
    }

    // Notification Bell Popover
    if (e.target.closest('#header-noti-btn')) {
      e.stopPropagation();
      document.getElementById('header-user-dropdown')?.classList.remove('open');
      document.getElementById('header-noti-popover')?.classList.toggle('open');
      return;
    }

    if (e.target.closest('#mark-all-read-btn')) {
      e.stopPropagation();
      markAllNotificationsRead();
      return;
    }

    if (e.target.closest('#simulate-delivered-btn')) {
      e.stopPropagation();
      try {
        const order = markOrderAsDelivered();
        showToast(`Order #${order.orderId} marked as Delivered! Rating & Return actions are ready.`);
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    const rateBtn = e.target.closest('[data-open-rating]');
    if (rateBtn && !rateBtn.disabled) {
      document.getElementById('header-noti-popover')?.classList.remove('open');
      openRatingModal(rateBtn.dataset.openRating);
      return;
    }

    const retBtn = e.target.closest('[data-open-return]');
    if (retBtn && !retBtn.disabled) {
      document.getElementById('header-noti-popover')?.classList.remove('open');
      openReturnModal(retBtn.dataset.openReturn);
      return;
    }

    const notiCard = e.target.closest('[data-noti-id]');
    if (notiCard && !e.target.closest('button')) {
      markNotificationRead(notiCard.dataset.notiId);
    }

    // Cart Drawer
    if (e.target.closest('#header-cart-btn')) {
      openCartDrawer();
      return;
    }
    if (e.target.closest('#close-cart-btn') || e.target.id === 'cart-drawer-backdrop') {
      document.getElementById('cart-drawer-backdrop')?.classList.remove('open');
      return;
    }

    const dec = e.target.closest('[data-cart-dec]');
    if (dec) {
      updateCartQty(dec.dataset.cartDec, -1);
      return;
    }
    const inc = e.target.closest('[data-cart-inc]');
    if (inc) {
      updateCartQty(inc.dataset.cartInc, 1);
      return;
    }
    const rm = e.target.closest('[data-cart-rm]');
    if (rm) {
      removeCartItem(rm.dataset.cartRm);
      return;
    }

    // Modal close
    const closeBtn = e.target.closest('[data-close-modal]');
    if (closeBtn) {
      document.getElementById(closeBtn.dataset.closeModal)?.classList.remove('open');
      return;
    }
    if (e.target.classList.contains('modal-backdrop')) {
      e.target.classList.remove('open');
      return;
    }

    // Click outside popovers
    if (!e.target.closest('.header-popover-anchor') && !e.target.closest('.header-search-wrap')) {
      document.getElementById('header-noti-popover')?.classList.remove('open');
      document.getElementById('header-user-dropdown')?.classList.remove('open');
      document.getElementById('global-search-dropdown')?.classList.remove('open');
    }
  });

  // Live Header Search Autocomplete
  const searchInput = document.getElementById('global-search-input');
  const searchDropdown = document.getElementById('global-search-dropdown');
  searchInput?.addEventListener('input', () => {
    const q = searchInput.value.trim().toLowerCase();
    if (!q) {
      searchDropdown?.classList.remove('open');
      return;
    }
    const boxHits = READY_MADE_SKUS.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.occasionLabel.toLowerCase().includes(q) ||
        s.itemsIncluded.some((i) => i.toLowerCase().includes(q))
    ).slice(0, 4);

    const itemHits = ALL_STUDIO_ITEMS.filter((i) => i.name.toLowerCase().includes(q)).slice(0, 2);

    if (!boxHits.length && !itemHits.length) {
      searchDropdown.innerHTML = `<div style="padding:0.75rem 1rem; font-size:var(--text-xs); color:var(--text-muted);">No matching gifts for "${escapeHtml(searchInput.value)}".</div>`;
    } else {
      searchDropdown.innerHTML = [
        ...boxHits.map(
          (b) => `
          <a href="./product.html?id=${encodeURIComponent(b.id)}" class="search-hit-item">
            <img src="${escapeHtml(b.images[0])}" alt="" />
            <div>
              <strong>${escapeHtml(b.name)} — ${escapeHtml(b.sizeLabel)}</strong>
              <span>${escapeHtml(b.occasionLabel)} • ${formatVND(b.price)}</span>
            </div>
          </a>
        `
        ),
        ...itemHits.map(
          (it) => `
          <a href="./gift-studio.html" class="search-hit-item">
            <img src="${escapeHtml(it.image)}" alt="" />
            <div>
              <strong>${escapeHtml(it.name)} (Gift Studio Pick)</strong>
              <span>${escapeHtml(it.categoryLabel)} • ${formatVND(it.price)}</span>
            </div>
          </a>
        `
        )
      ].join('');
    }
    searchDropdown.classList.add('open');
  });

  // Auth Modal Tabs & Submissions
  const tabIn = document.getElementById('tab-auth-signin');
  const tabUp = document.getElementById('tab-auth-signup');
  const formIn = document.getElementById('form-email-signin');
  const formUp = document.getElementById('form-email-signup');

  tabIn?.addEventListener('click', () => {
    tabIn.classList.add('active');
    tabUp.classList.remove('active');
    formIn.style.display = 'block';
    formUp.style.display = 'none';
  });
  tabUp?.addEventListener('click', () => {
    tabUp.classList.add('active');
    tabIn.classList.remove('active');
    formUp.style.display = 'block';
    formIn.style.display = 'none';
  });

  function handleSocialAutoLogin(provider) {
    const providerName = provider === 'facebook' ? 'Facebook' : 'Google';
    const u = signInWithSocial(provider);
    syncHeaderAndCartState();
    document.getElementById('auth-modal-backdrop')?.classList.remove('open');
    showToast(`Automatically signed in with ${providerName} as ${u.name}!`);
  }

  document.getElementById('auth-google-btn')?.addEventListener('click', () => {
    handleSocialAutoLogin('google');
  });
  document.getElementById('auth-facebook-btn')?.addEventListener('click', () => {
    handleSocialAutoLogin('facebook');
  });

  formIn?.addEventListener('submit', (e) => {
    e.preventDefault();
    try {
      const u = signInWithEmail({
        email: document.getElementById('signin-email').value,
        password: document.getElementById('signin-password').value
      });
      document.getElementById('auth-modal-backdrop')?.classList.remove('open');
      showToast(`Welcome back, ${u.name}!`);
    } catch (err) {
      showToast(err.message);
    }
  });

  formUp?.addEventListener('submit', (e) => {
    e.preventDefault();
    try {
      const u = signUpWithEmail({
        name: document.getElementById('signup-name').value,
        email: document.getElementById('signup-email').value,
        password: document.getElementById('signup-password').value
      });
      document.getElementById('auth-modal-backdrop')?.classList.remove('open');
      showToast(`Account created! Welcome, ${u.name}.`);
    } catch (err) {
      showToast(err.message);
    }
  });

  // Rating Modal Stars & Submit
  document.querySelectorAll('[data-rate-star]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = Number(btn.dataset.rateStar);
      document.getElementById('rating-stars-val').value = String(val);
      document.querySelectorAll('[data-rate-star]').forEach((b) => {
        b.classList.toggle('lit', Number(b.dataset.rateStar) <= val);
      });
    });
  });

  document.getElementById('form-order-rating')?.addEventListener('submit', (e) => {
    e.preventDefault();
    try {
      const orderId = document.getElementById('rating-order-id').value;
      const stars = Number(document.getElementById('rating-stars-val').value);
      const comment = document.getElementById('rating-comment-input').value;
      submitOrderRating({ orderId, stars, comment });
      document.getElementById('rating-modal-backdrop')?.classList.remove('open');
      showToast('Thank you! Your rating has been published to the product page.');
    } catch (err) {
      showToast(err.message);
    }
  });

  // Return Modal Submit (2 Options + Photo/Video)
  document.getElementById('form-order-return')?.addEventListener('submit', (e) => {
    e.preventDefault();
    try {
      const orderId = document.getElementById('return-order-id').value;
      const reason = document.getElementById('return-reason-select').value;
      const fileInput = document.getElementById('return-media-input');
      const hasFile = Boolean(fileInput?.files && fileInput.files.length > 0);
      const fileName = hasFile ? fileInput.files[0].name : '';
      const rec = submitOrderReturn({
        orderId,
        reason,
        mediaAttached: hasFile,
        mediaName: fileName
      });
      document.getElementById('return-modal-backdrop')?.classList.remove('open');
      showToast(`Return request #${rec.returnId} submitted! Our team will verify your evidence shortly.`);
    } catch (err) {
      showToast(err.message);
    }
  });
}
