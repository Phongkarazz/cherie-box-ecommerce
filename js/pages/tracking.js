/* ==========================================================================
   CHERIÉ BOX V2 — 100% English GHN Order Tracking Controller
   ========================================================================== */

import { formatVND } from '../data/catalog.js';
import {
  getState,
  markOrderAsDelivered,
  escapeHtml
} from '../core/store.js';
import { initLayout, openRatingModal, openReturnModal, showToast } from '../components/layout.js';

initLayout('');

const params = new URLSearchParams(window.location.search);
let query = (params.get('code') || '').trim();

function renderTracking() {
  const state = getState();
  const input = document.getElementById('tracking-query-input');
  const pillsEl = document.getElementById('tracking-order-pills');
  const mount = document.getElementById('tracking-result-mount');

  if (!query && state.orders.length) query = state.orders[0].trackingCode;
  if (input) input.value = query;

  if (pillsEl) {
    pillsEl.innerHTML = state.orders
      .map(
        (o) => `
        <button type="button" class="pill-chip ${o.trackingCode === query || o.orderId === query ? 'active' : ''}" data-pick-track="${escapeHtml(o.trackingCode)}">
          ${escapeHtml(o.trackingCode)} (#${escapeHtml(o.orderId)})
        </button>
      `
      )
      .join('');
    pillsEl.querySelectorAll('[data-pick-track]').forEach((b) => {
      b.addEventListener('click', () => {
        query = b.dataset.pickTrack;
        renderTracking();
      });
    });
  }

  const qUp = query.toUpperCase();
  const order = state.orders.find(
    (o) => o.trackingCode.toUpperCase() === qUp || o.orderId.toUpperCase() === qUp
  );

  if (!order) {
    mount.innerHTML = `
      <div style="background:var(--bg-surface); border:1px solid var(--border-subtle); border-radius:var(--radius-md); padding:2rem; text-align:center;">
        <p style="font-family:var(--font-display); font-size:1.45rem;">No shipment found for "${escapeHtml(query)}"</p>
        <p style="font-size:var(--text-xs); color:var(--text-secondary); margin-top:0.25rem;">Please check your Order ID or select one of your orders above.</p>
      </div>
    `;
    return;
  }

  const delivered = order.status === 'delivered';
  const milestones = [
    { label: '1. Order Confirmed', done: true },
    { label: '2. Box Crafted & Packed', done: true },
    { label: '3. Handed to GHN', done: true },
    { label: '4. Out for Delivery', done: true },
    { label: '5. Delivered', done: delivered }
  ];

  mount.innerHTML = `
    <div style="background:var(--bg-surface); border:1px solid var(--border-strong); border-radius:var(--radius-lg); padding:1.75rem;">
      <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:1rem; padding-bottom:1.15rem; border-bottom:1px solid var(--border-subtle);">
        <div>
          <span class="badge ${delivered ? 'badge-new' : 'badge-bestseller'}">${delivered ? 'Delivered' : 'In Transit via GHN'}</span>
          <h2 style="font-family:var(--font-display); font-size:1.75rem; margin-top:0.35rem;">Tracking Code: ${escapeHtml(order.trackingCode)}</h2>
          <p style="font-size:var(--text-xs); color:var(--text-secondary);">
            Order <strong>#${escapeHtml(order.orderId)}</strong> • COD Total: <strong>${formatVND(order.total)}</strong> • Recipient: ${escapeHtml(order.customer.fullName)}
          </p>
        </div>

        <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
          ${
            !delivered
              ? `<button type="button" class="btn btn-primary btn-sm" id="btn-mark-delivered">✓ Mark as Delivered</button>`
              : `
                <button type="button" class="btn btn-primary btn-sm" id="track-rate-btn" ${order.rated ? 'disabled' : ''}>${order.rated ? '★ Rated' : '★ Rating'}</button>
                <button type="button" class="btn btn-secondary btn-sm" id="track-return-btn" ${order.returnSubmitted ? 'disabled' : ''}>${order.returnSubmitted ? 'Return Sent' : '↩ Return'}</button>
              `
          }
        </div>
      </div>

      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(135px, 1fr)); gap:0.6rem; margin-block:1.35rem;">
        ${milestones
          .map(
            (m) => `
            <div style="padding:0.75rem 0.6rem; border-radius:var(--radius-sm); text-align:center; font-size:var(--text-xs); font-weight:700; border:1px solid ${m.done ? 'var(--brand-sage)' : 'var(--border-subtle)'}; background:${m.done ? 'var(--brand-sage-soft)' : 'var(--bg-canvas)'}; color:${m.done ? 'var(--brand-sage)' : 'var(--text-muted)'};">
              ${escapeHtml(m.label)}
            </div>
          `
          )
          .join('')}
      </div>

      <div style="font-size:var(--text-sm); color:var(--text-secondary);">
        <strong>Delivery Destination:</strong> ${escapeHtml(order.customer.address)}, ${escapeHtml(order.customer.district)}, ${escapeHtml(order.customer.city)}<br/>
        <strong>Items:</strong> ${escapeHtml(order.items.map((i) => `${i.title} ×${i.quantity}`).join('; '))}
      </div>
    </div>
  `;

  document.getElementById('btn-mark-delivered')?.addEventListener('click', () => {
    markOrderAsDelivered(order.orderId);
    showToast(`Order #${order.orderId} delivered! Notification Bell updated with Rating & Return buttons.`);
    renderTracking();
  });
  document.getElementById('track-rate-btn')?.addEventListener('click', () => openRatingModal(order.orderId));
  document.getElementById('track-return-btn')?.addEventListener('click', () => openReturnModal(order.orderId));
}

document.getElementById('tracking-lookup-form')?.addEventListener('submit', (e) => {
  e.preventDefault();
  query = document.getElementById('tracking-query-input').value.trim();
  renderTracking();
});

window.addEventListener('cherie:statechange', renderTracking);
renderTracking();
