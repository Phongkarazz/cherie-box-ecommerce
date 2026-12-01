/* ==========================================================================
   CHERIÉ BOX V2 — Streamlined COD Checkout & Order Success (Wireframe View 8)
   ========================================================================== */

import { VN_LOCATIONS, formatVND } from '../data/catalog.js';
import {
  getState,
  getCartSummary,
  placeCodOrder,
  escapeHtml
} from '../core/store.js';
import { initLayout, openCartDrawer, showToast } from '../components/layout.js';

initLayout('shop');

if (window.location.pathname.endsWith('order-success.html')) {
  renderOrderSuccess();
} else {
  initCheckout();
}

function initCheckout() {
  const state = getState();
  let selectedCity = state.currentUser?.city || 'Ho Chi Minh City';
  let selectedDistrict = state.currentUser?.district || VN_LOCATIONS[selectedCity].districts[0];

  function render() {
    const mount = document.getElementById('checkout-mount');
    if (!mount) return;
    const latestState = getState();

    if (!latestState.cart.length) {
      mount.innerHTML = `
        <div class="checkout-single-card" style="text-align:center;">
          <h1 class="section-title" style="margin-bottom:0.5rem;">Your Cart Is Empty</h1>
          <p style="font-size:var(--text-sm); color:var(--text-secondary); margin-bottom:1.35rem;">
            Choose a Ready-Made Gift Box or create a personalized gift in The Gift Studio before completing your order.
          </p>
          <div style="display:flex; gap:0.65rem; justify-content:center;">
            <a href="./shop.html" class="btn btn-primary">Browse Shop</a>
            <a href="./gift-studio.html" class="btn btn-secondary">Open Gift Studio</a>
          </div>
        </div>
      `;
      return;
    }

    const user = latestState.currentUser;
    const cities = Object.keys(VN_LOCATIONS);
    const districts = VN_LOCATIONS[selectedCity]?.districts || [];
    if (!districts.includes(selectedDistrict)) selectedDistrict = districts[0];

    const summary = getCartSummary(selectedCity);

    mount.innerHTML = `
      <form class="checkout-single-card" id="cod-checkout-form">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1.35rem;">
          <h1 class="section-title" style="font-size:2rem;">Complete Your Order</h1>
          <button type="button" class="btn btn-secondary btn-sm" id="checkout-change-cart-btn">Change</button>
        </div>

        <!-- 1. Personal Information -->
        <div>
          <h2 style="font-family:var(--font-display); font-size:1.35rem; margin-bottom:0.85rem;">① Personal Information</h2>
          <div class="form-grid-2">
            <div class="form-group">
              <label class="form-label" for="ck-name">Full Name <span style="color:var(--brand-primary);">*</span></label>
              <input type="text" id="ck-name" class="form-control" placeholder="Your name" value="${escapeHtml(user?.name || '')}" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="ck-phone">Phone Number <span style="color:var(--brand-primary);">*</span></label>
              <input type="tel" id="ck-phone" class="form-control" placeholder="Number" value="${escapeHtml(user?.phone || '')}" required />
            </div>
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label" for="ck-email">Email Address <span style="color:var(--brand-primary);">*</span></label>
            <input type="email" id="ck-email" class="form-control" placeholder="Your email" value="${escapeHtml(user?.email || '')}" required />
          </div>
        </div>

        <!-- 2. Delivery Information -->
        <div class="checkout-step-divider">
          <h2 style="font-family:var(--font-display); font-size:1.35rem; margin-bottom:0.85rem;">② Delivery Information</h2>
          <div class="form-grid-2">
            <div class="form-group">
              <label class="form-label" for="ck-city">City / Province</label>
              <select id="ck-city" class="form-control">
                ${cities
                  .map(
                    (c) => `<option value="${escapeHtml(c)}" ${c === selectedCity ? 'selected' : ''}>${escapeHtml(c)}</option>`
                  )
                  .join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="ck-district">District</label>
              <select id="ck-district" class="form-control">
                ${districts
                  .map(
                    (d) => `<option value="${escapeHtml(d)}" ${d === selectedDistrict ? 'selected' : ''}>${escapeHtml(d)}</option>`
                  )
                  .join('')}
              </select>
            </div>
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label" for="ck-address">Delivery Address <span style="color:var(--brand-primary);">*</span></label>
            <input type="text" id="ck-address" class="form-control" placeholder="Street, building, apartment" value="${escapeHtml(user?.address || '')}" required />
          </div>
        </div>

        <!-- 3. Payment Method: Strictly Cash on Delivery (COD) -->
        <div class="checkout-step-divider">
          <h2 style="font-family:var(--font-display); font-size:1.35rem;">
            ③ Payment Method: <span style="color:var(--brand-primary);">Cash on Delivery (COD)</span>
          </h2>
          <p style="font-size:var(--text-xs); color:var(--text-secondary); margin-top:0.25rem;">
            Pay in cash directly upon receiving your gift. Estimated delivery: ${escapeHtml(summary.eta)}.
          </p>
        </div>

        <!-- 4. Order Summary -->
        <div class="checkout-step-divider">
          <h2 style="font-family:var(--font-display); font-size:1.35rem; margin-bottom:0.75rem;">④ Order Summary</h2>
          <div style="display:flex; flex-direction:column; gap:0.5rem; margin-bottom:0.9rem;">
            ${latestState.cart
              .map(
                (item) => `
                <div class="field-row-between" style="font-weight:500;">
                  <span>
                    <strong>${escapeHtml(item.title)}</strong> × ${item.quantity}
                    ${item.lidName ? `<em style="color:var(--text-secondary);"> (Lid: "${escapeHtml(item.lidName)}")</em>` : ''}
                  </span>
                  <strong>${formatVND(item.unitPrice * item.quantity)}</strong>
                </div>
              `
              )
              .join('')}
            <div class="field-row-between" style="color:var(--text-secondary);">
              <span>Shipping fee (Giao Hàng Nhanh — GHN)</span>
              <strong>${formatVND(summary.shippingFee)}</strong>
            </div>
          </div>

          <div style="display:flex; justify-content:space-between; align-items:baseline; padding-top:0.85rem; border-top:2px solid var(--border-strong); margin-bottom:1.35rem;">
            <strong style="font-size:1.25rem;">Total</strong>
            <strong style="font-size:1.6rem; color:var(--brand-primary);">${formatVND(summary.total)}</strong>
          </div>

          <button type="submit" class="btn btn-primary btn-lg" style="width:100%;" id="place-cod-order-btn">
            Place COD Order →
          </button>
        </div>
      </form>
    `;

    document.getElementById('checkout-change-cart-btn')?.addEventListener('click', openCartDrawer);

    document.getElementById('ck-city')?.addEventListener('change', (e) => {
      selectedCity = e.target.value;
      selectedDistrict = VN_LOCATIONS[selectedCity].districts[0];
      render();
    });
    document.getElementById('ck-district')?.addEventListener('change', (e) => {
      selectedDistrict = e.target.value;
    });

    document.getElementById('cod-checkout-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      try {
        const order = placeCodOrder({
          fullName: document.getElementById('ck-name').value,
          phone: document.getElementById('ck-phone').value,
          email: document.getElementById('ck-email').value,
          city: selectedCity,
          district: selectedDistrict,
          address: document.getElementById('ck-address').value
        });
        window.location.href = `./order-success.html?order=${encodeURIComponent(order.orderId)}`;
      } catch (err) {
        showToast(err.message);
      }
    });
  }

  window.addEventListener('cherie:statechange', render);
  render();
}

function renderOrderSuccess() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get('order');
  const state = getState();
  const order = state.orders.find((o) => o.orderId === id) || state.orders[0];
  const mount = document.getElementById('order-success-mount');
  if (!mount || !order) return;

  mount.innerHTML = `
    <div class="checkout-single-card" style="text-align:center;">
      <div style="width:58px; height:58px; border-radius:50%; background:var(--brand-sage-soft); color:var(--brand-sage); display:grid; place-items:center; font-size:1.6rem; margin:0 auto 1rem;">✓</div>
      <span class="eyebrow">Cash on Delivery Confirmed</span>
      <h1 class="section-title" style="margin-bottom:0.5rem;">Thank You For Your Order!</h1>
      <p style="font-size:var(--text-sm); color:var(--text-secondary); max-width:520px; margin:0 auto 1.35rem;">
        Order <strong>#${escapeHtml(order.orderId)}</strong> has been received. Your GHN tracking number <strong>${escapeHtml(order.trackingCode)}</strong> is now available in the Notification Bell at the top right.
      </p>

      <div style="background:var(--bg-sand); border-radius:var(--radius-md); padding:1.1rem; text-align:left; font-size:var(--text-sm); margin-bottom:1.4rem;">
        <div><strong>Recipient:</strong> ${escapeHtml(order.customer.fullName)} (${escapeHtml(order.customer.phone)})</div>
        <div><strong>Delivery Address:</strong> ${escapeHtml(order.customer.address)}, ${escapeHtml(order.customer.district)}, ${escapeHtml(order.customer.city)}</div>
        <div><strong>Payment Method:</strong> ${escapeHtml(order.paymentMethod)} • <strong>Total Due on Delivery: ${formatVND(order.total)}</strong></div>
      </div>

      <div style="display:flex; gap:0.75rem; justify-content:center; flex-wrap:wrap;">
        <a href="./tracking.html?code=${encodeURIComponent(order.trackingCode)}" class="btn btn-primary" id="success-track-btn">Track Shipment (${escapeHtml(order.trackingCode)})</a>
        <a href="./shop.html" class="btn btn-secondary">Continue Shopping</a>
      </div>
    </div>
  `;
}
