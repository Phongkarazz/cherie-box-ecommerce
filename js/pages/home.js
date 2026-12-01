/* ==========================================================================
   CHERIÉ BOX V2 — Home Page Controller (Wireframe View 1)
   ========================================================================== */

import { READY_MADE_SKUS, OCCASIONS, formatVND } from '../data/catalog.js';
import { addReadyMadeToCart, escapeHtml } from '../core/store.js';
import { initLayout, showToast } from '../components/layout.js';
import { triggerFlyToCart } from '../components/fly-to-cart.js';

initLayout('home');

// 1. Render Best-Sellers Carousel with Previous / Next Arrows
const bsTrack = document.getElementById('bestsellers-track');
const bsViewport = document.getElementById('bestsellers-viewport');
const bestSellers = READY_MADE_SKUS.filter((s) => s.isBestSeller);

if (bsTrack) {
  bsTrack.innerHTML = bestSellers
    .map(
      (sku) => `
      <article class="product-card">
        <a href="./product.html?id=${encodeURIComponent(sku.id)}" class="product-card-img-wrap">
          <div class="product-card-badge-slot">
            ${sku.badge ? `<span class="badge ${sku.badge === 'Sale' ? 'badge-sale' : 'badge-bestseller'}">${escapeHtml(sku.badge)}</span>` : ''}
          </div>
          <img src="${escapeHtml(sku.images[0])}" alt="${escapeHtml(sku.name)} (${escapeHtml(sku.sizeLabel)})" loading="lazy" />
        </a>
        <div class="product-card-body">
          <span class="product-card-kicker">${escapeHtml(sku.occasionLabel)} • ${escapeHtml(sku.sizeLabel)}</span>
          <h3 class="product-card-title">
            <a href="./product.html?id=${encodeURIComponent(sku.id)}">${escapeHtml(sku.name)}</a>
          </h3>
          <p class="product-card-items">${escapeHtml(sku.itemsIncluded.join(', '))}</p>
          <div class="product-card-price">${formatVND(sku.price)}</div>
          <div class="product-card-actions">
            <button type="button" class="btn btn-primary btn-sm" data-buy-sku="${escapeHtml(sku.id)}">Buy Now</button>
            <button type="button" class="btn btn-secondary btn-sm" data-add-sku="${escapeHtml(sku.id)}" data-sku-img="${escapeHtml(sku.images[0])}">Add to Cart</button>
          </div>
        </div>
      </article>
    `
    )
    .join('');
}

document.getElementById('bs-prev-btn')?.addEventListener('click', () => {
  bsViewport?.scrollBy({ left: -340, behavior: 'smooth' });
});
document.getElementById('bs-next-btn')?.addEventListener('click', () => {
  bsViewport?.scrollBy({ left: 340, behavior: 'smooth' });
});

bsTrack?.addEventListener('click', (e) => {
  const buyBtn = e.target.closest('[data-buy-sku]');
  if (buyBtn) {
    addReadyMadeToCart({ skuId: buyBtn.dataset.buySku, quantity: 1 });
    window.location.href = './checkout.html';
    return;
  }
  const addBtn = e.target.closest('[data-add-sku]');
  if (addBtn) {
    addReadyMadeToCart({ skuId: addBtn.dataset.addSku, quantity: 1 });
    triggerFlyToCart(addBtn, addBtn.dataset.skuImg);
    showToast('Added gift box to your cart!');
  }
});

// 2. Right-Hand Sliding Showcase for "New For Christmas"
const xmasSlides = READY_MADE_SKUS.filter((s) => s.isChristmasPromo);
let xmasIdx = 0;

function renderXmasSlide() {
  const slide = xmasSlides[xmasIdx];
  if (!slide) return;
  const imgEl = document.getElementById('xmas-slide-img');
  const titleEl = document.getElementById('xmas-slide-title');
  const subEl = document.getElementById('xmas-slide-sub');
  const linkEl = document.getElementById('xmas-slide-link');

  if (imgEl) imgEl.src = slide.images[0];
  if (titleEl) titleEl.textContent = `${slide.name} — ${slide.sizeLabel} (${formatVND(slide.price)})`;
  if (subEl) subEl.textContent = slide.itemsIncluded.join(', ');
  if (linkEl) linkEl.href = `./product.html?id=${encodeURIComponent(slide.id)}`;
}

document.getElementById('xmas-prev-btn')?.addEventListener('click', () => {
  xmasIdx = (xmasIdx - 1 + xmasSlides.length) % xmasSlides.length;
  renderXmasSlide();
});
document.getElementById('xmas-next-btn')?.addEventListener('click', () => {
  xmasIdx = (xmasIdx + 1) % xmasSlides.length;
  renderXmasSlide();
});

let xmasPaused = false;
const xmasFrame = document.getElementById('christmas-slider-frame');
xmasFrame?.addEventListener('mouseenter', () => { xmasPaused = true; });
xmasFrame?.addEventListener('mouseleave', () => { xmasPaused = false; });

setInterval(() => {
  if (xmasPaused || !xmasSlides.length) return;
  xmasIdx = (xmasIdx + 1) % xmasSlides.length;
  renderXmasSlide();
}, 3800);
renderXmasSlide();

// 3. Render 4 "Shop By Occasion" Cards -> Each routes directly to Shop filtered by occasion
const occGrid = document.getElementById('home-occasion-grid');
if (occGrid) {
  occGrid.innerHTML = OCCASIONS.map(
    (occ) => `
      <a href="./shop.html?occasion=${encodeURIComponent(occ.id)}" class="occasion-card">
        <img src="${escapeHtml(occ.image)}" alt="${escapeHtml(occ.name)} Gift Boxes" loading="lazy" />
        <div class="occasion-card-body">
          <h3>${escapeHtml(occ.cardTitle)}</h3>
          <span class="btn btn-secondary btn-sm">Shop now</span>
        </div>
      </a>
    `
  ).join('');
}
