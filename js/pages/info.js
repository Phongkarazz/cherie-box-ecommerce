/* ==========================================================================
   CHERIÉ BOX V2 — Support & Policy Pages Controller
   ========================================================================== */

import { BRAND_INFO } from '../data/catalog.js';
import { escapeHtml } from '../core/store.js';
import { initLayout } from '../components/layout.js';

initLayout('');

const PAGES = {
  contact: {
    title: 'Contact Us',
    body: `
      <p style="margin-bottom:1rem; color:var(--text-secondary);">Need help choosing a gift box, checking an order, or arranging a special request? Reach our team anytime:</p>
      <ul style="line-height:2; font-size:var(--text-sm);">
        <li><strong>Phone / Zalo:</strong> ${escapeHtml(BRAND_INFO.phone)}</li>
        <li><strong>Email:</strong> ${escapeHtml(BRAND_INFO.email)}</li>
        <li><strong>Service Area:</strong> ${escapeHtml(BRAND_INFO.serviceArea)}</li>
      </ul>
    `
  },
  faqs: {
    title: 'Frequently Asked Questions (FAQs)',
    body: `
      <div style="display:grid; gap:1rem; font-size:var(--text-sm);">
        <div><strong>1. Can I customize my gift box?</strong><p style="color:var(--text-secondary);">Yes! Visit The Gift Studio to choose a Petite (1–4 items) or Grand (5–8 items) box, select individual items, engrave a name on the lid for free, and add a personal card note.</p></div>
        <div><strong>2. How can I pay?</strong><p style="color:var(--text-secondary);">We accept Cash on Delivery (COD) only—you pay in cash when receiving your gift.</p></div>
        <div><strong>3. How are shipping fees and delivery times calculated?</strong><p style="color:var(--text-secondary);">Delivery is handled by Giao Hàng Nhanh (GHN). Shipping fees are calculated separately at Checkout (~1 day within HCMC, ~1–2 days inter-regional, ~2–3 days inter-provincial; GHN confirms exact schedule).</p></div>
        <div><strong>4. What if my order arrives damaged or wrong?</strong><p style="color:var(--text-secondary);">Open your Delivered notification in the header Notification Bell, click <strong>Return</strong>, choose Damaged/Defective Item or Wrong Item Received, and attach photo/video evidence.</p></div>
      </div>
    `
  },
  'shipping-policy': {
    title: 'Shipping Policy',
    body: `
      <p style="margin-bottom:0.85rem; color:var(--text-secondary);">CHERIÉ BOX partners with <strong>Giao Hàng Nhanh (GHN)</strong> for safe nationwide delivery.</p>
      <ul style="list-style:disc; padding-left:1.25rem; color:var(--text-secondary); font-size:var(--text-sm); line-height:1.8;">
        <li><strong>Ho Chi Minh City (HCMC):</strong> Approximately 1 day after handover to GHN.</li>
        <li><strong>Inter-regional Delivery:</strong> Approximately 1–2 days.</li>
        <li><strong>Inter-provincial Delivery:</strong> Approximately 2–3 days.</li>
        <li>Applicable GHN shipping fees are displayed clearly in your Checkout Order Summary prior to order confirmation.</li>
      </ul>
    `
  },
  'refund-return': {
    title: 'Refund & Return Policy',
    body: `
      <p style="margin-bottom:0.85rem; color:var(--text-secondary);">CHERIÉ BOX accepts return or refund requests exclusively for:</p>
      <ul style="list-style:disc; padding-left:1.25rem; color:var(--text-secondary); font-size:var(--text-sm); line-height:1.8;">
        <li><strong>Damaged / Defective Products:</strong> Items arrive broken, damaged, or faulty.</li>
        <li><strong>Wrong Item Received:</strong> Delivered items differ from your confirmed order.</li>
      </ul>
      <p style="margin-top:0.85rem; font-size:var(--text-sm); color:var(--text-secondary);">Changes of mind are not eligible. Submit requests via the <strong>Return</strong> button inside your Delivered notification with supporting photos or videos.</p>
    `
  },
  warranty: {
    title: 'Quality Assurance & Warranty',
    body: `<p style="color:var(--text-secondary); font-size:var(--text-sm);">Every CheriéBox gift set is inspected carefully before handover to GHN. Full warranty details can be updated here by the team as policies expand.</p>`
  },
  terms: {
    title: 'Terms & Conditions',
    body: `<p style="color:var(--text-secondary); font-size:var(--text-sm);">Orders placed on CheriéBox are fulfilled via Cash on Delivery (COD) subject to item availability and verification. Full legal terms placeholder ready for future team updates.</p>`
  },
  'privacy-policy': {
    title: 'Privacy Policy',
    body: `<p style="color:var(--text-secondary); font-size:var(--text-sm);">Customer names, phone numbers, delivery addresses, and personal card messages are kept strictly confidential and used solely to craft and deliver your CheriéBox gifts.</p>`
  }
};

const params = new URLSearchParams(window.location.search);
let current = params.get('page') || 'contact';
if (!PAGES[current]) current = 'contact';

function render() {
  const page = PAGES[current];
  document.title = `${page.title} | CheriéBox`;
  document.querySelectorAll('[data-info-page]').forEach((b) => {
    b.classList.toggle('active', b.dataset.infoPage === current);
  });
  document.getElementById('info-content-mount').innerHTML = `
    <span class="eyebrow">CheriéBox Information</span>
    <h1 class="section-title" style="margin-bottom:1rem;">${escapeHtml(page.title)}</h1>
    ${page.body}
  `;
}

document.querySelectorAll('[data-info-page]').forEach((b) => {
  b.addEventListener('click', () => {
    current = b.dataset.infoPage;
    window.history.replaceState({}, '', `./info.html?page=${encodeURIComponent(current)}`);
    render();
  });
});

render();
