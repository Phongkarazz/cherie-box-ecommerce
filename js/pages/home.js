/* ==========================================================================
   CHERIÉ BOX — Homepage Controller (Wireframe I & II)
   ========================================================================== */

import {
  BEST_SELLER_COMPONENTS,
  LOOKBOOK_FINISHED,
  CUSTOMER_FEEDBACKS,
  PARTNERS
} from '../data/seed-data.js';
import { getAllProducts } from '../core/store.js';
import { initSharedLayout, showToast } from '../components/layout.js';
import { renderProductCard, escapeHtml } from '../components/product-card.js';

initSharedLayout('home');

// 1. Render Best-Seller Components Carousel at top of Homepage
const compTrack = document.getElementById('bestseller-components-track');
const compViewport = document.getElementById('component-carousel-viewport');

if (compTrack) {
  compTrack.innerHTML = BEST_SELLER_COMPONENTS.map(
    (c) => `
      <a href="./product.html?id=${encodeURIComponent(c.linkedProductId)}" class="component-chip-card">
        <img src="${escapeHtml(c.image)}" alt="${escapeHtml(c.name)}" class="component-chip-img" />
        <div class="component-chip-info">
          <div class="component-chip-rank">${escapeHtml(c.rank)}</div>
          <div class="component-chip-name">${escapeHtml(c.name)}</div>
          <div class="component-chip-sold">${escapeHtml(c.soldLabel)}</div>
        </div>
      </a>
    `
  ).join('');
}

document.getElementById('comp-prev-btn')?.addEventListener('click', () => {
  compViewport?.scrollBy({ left: -300, behavior: 'smooth' });
});
document.getElementById('comp-next-btn')?.addEventListener('click', () => {
  compViewport?.scrollBy({ left: 300, behavior: 'smooth' });
});

// Gentle auto-scroll on component ticker (pauses on hover)
let autoTickerPaused = false;
compViewport?.addEventListener('mouseenter', () => { autoTickerPaused = true; });
compViewport?.addEventListener('mouseleave', () => { autoTickerPaused = false; });

setInterval(() => {
  if (!compViewport || autoTickerPaused) return;
  const maxScroll = compViewport.scrollWidth - compViewport.clientWidth;
  if (maxScroll <= 10) return;
  if (compViewport.scrollLeft >= maxScroll - 8) {
    compViewport.scrollTo({ left: 0, behavior: 'smooth' });
  } else {
    compViewport.scrollBy({ left: 285, behavior: 'smooth' });
  }
}, 4200);

// 2. Render 4 Featured Gift Sets (1 from each category)
function renderFeaturedProducts() {
  const grid = document.getElementById('home-featured-products');
  if (!grid) return;
  const all = getAllProducts();
  const featuredIds = ['new-symphony-01', 'grad-radiant-01', 'corp-prestige-01', 'hol-velvet-01'];
  const featured = featuredIds.map((id) => all.find((p) => p.id === id)).filter(Boolean);
  grid.innerHTML = featured.map(renderProductCard).join('');
}
renderFeaturedProducts();
window.addEventListener('cherie:statechange', renderFeaturedProducts);

// 3. Render Finished Gift Box Lookbook with Category Tabs
const lookbookGrid = document.getElementById('lookbook-grid');
function renderLookbook(filterTag = 'all') {
  if (!lookbookGrid) return;
  const items =
    filterTag === 'all'
      ? LOOKBOOK_FINISHED
      : LOOKBOOK_FINISHED.filter((item) => item.tag === filterTag || item.tag === 'all');

  lookbookGrid.innerHTML = items
    .map(
      (item) => `
      <article class="lookbook-card ${item.featured && filterTag === 'all' ? 'featured' : ''}">
        <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" loading="lazy" />
        <div class="lookbook-caption">
          <span class="section-eyebrow" style="margin-bottom:0.2rem;">${escapeHtml(item.categoryLabel)}</span>
          <h3>${escapeHtml(item.title)}</h3>
          <p>${escapeHtml(item.desc)}</p>
        </div>
      </article>
    `
    )
    .join('');
}
renderLookbook('all');

document.querySelectorAll('[data-lb-filter]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-lb-filter]').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    renderLookbook(btn.dataset.lbFilter);
  });
});

// 4. Render Customer Feedbacks
const feedbackGrid = document.getElementById('home-feedback-grid');
if (feedbackGrid) {
  feedbackGrid.innerHTML = CUSTOMER_FEEDBACKS.map(
    (fb) => `
      <article class="feedback-card">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span class="star-rating">${'★'.repeat(fb.stars)}</span>
          <span class="badge badge-wholesale">${escapeHtml(fb.tier)}</span>
        </div>
        <p class="feedback-quote">“${escapeHtml(fb.content)}”</p>
        <div class="feedback-author">
          <div class="feedback-avatar">${escapeHtml(fb.name.slice(0, 1))}</div>
          <div>
            <strong style="display:block; font-size:var(--text-sm);">${escapeHtml(fb.name)}</strong>
            <span style="font-size:var(--text-xs); color:var(--text-secondary);">${escapeHtml(fb.role)}</span>
          </div>
        </div>
      </article>
    `
  ).join('');
}

// 5. Render Partners Strip & Contact Form
const partnersStrip = document.getElementById('home-partners-strip');
if (partnersStrip) {
  partnersStrip.innerHTML = PARTNERS.map(
    (pt) => `
      <div class="partner-tile">
        ${escapeHtml(pt.name)}
        <span>${escapeHtml(pt.sub)}</span>
      </div>
    `
  ).join('');
}

document.getElementById('home-contact-form')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const sender = document.getElementById('contact-name').value.trim();
  e.target.reset();
  showToast(`Cảm ơn ${sender}! Chuyên viên tư vấn CHERIÉ BOX sẽ liên hệ báo giá trong 30 phút.`);
});
