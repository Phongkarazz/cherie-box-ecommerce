/* ==========================================================================
   CHERIÉ BOX V2.1 — Home Page Controller (Wireframe View 1)
   Features:
   - Best-Sellers Carousel with Previous / Next Arrows + Fly-to-Cart
   - Fast Scroll-Activated Back-and-Forth ("chạy qua chạy lại") Christmas Slider
   - 4 Shop By Occasion Cards with Prominent Red SHOP NOW CTAs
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

// 2. Fast Scroll-Activated Back-and-Forth Sliding Showcase for "NEW FOR CHRISTMAS"
const xmasSlides = READY_MADE_SKUS.filter((s) => s.isChristmasPromo);
const xmasTrack = document.getElementById('xmas-slides-track');
const xmasDots = document.getElementById('xmas-slide-dots');
let xmasIdx = 0;
let xmasDirection = 1; // +1 forward, -1 backward (ping-pong "chạy qua chạy lại")
let xmasTimer = null;
const XMAS_INTERVAL_MS = 1800;

if (xmasTrack && xmasSlides.length) {
  xmasTrack.innerHTML = xmasSlides
    .map(
      (slide) => `
      <a href="./product.html?id=${encodeURIComponent(slide.id)}" class="xmas-slide-item">
        <img
          src="${escapeHtml(slide.images[0])}"
          alt="${escapeHtml(slide.name)} — ${escapeHtml(slide.sizeLabel)}"
          class="christmas-slide-img"
        />
      </a>
    `
    )
    .join('');
}

if (xmasDots && xmasSlides.length) {
  xmasDots.innerHTML = xmasSlides
    .map(
      (_, i) => `<button type="button" class="xmas-dot ${i === 0 ? 'active' : ''}" data-xmas-dot="${i}" aria-label="View Christmas slide ${i + 1}"></button>`
    )
    .join('');
}

function renderXmasSlide() {
  const slide = xmasSlides[xmasIdx];
  if (!slide) return;
  if (xmasTrack) {
    xmasTrack.style.transform = `translateX(-${xmasIdx * 100}%)`;
  }
  const titleEl = document.getElementById('xmas-slide-title');
  const subEl = document.getElementById('xmas-slide-sub');
  if (titleEl) titleEl.textContent = `${slide.name} — ${slide.sizeLabel} (${formatVND(slide.price)})`;
  if (subEl) subEl.textContent = slide.itemsIncluded.join(', ');

  document.querySelectorAll('[data-xmas-dot]').forEach((dot) => {
    dot.classList.toggle('active', Number(dot.dataset.xmasDot) === xmasIdx);
  });
}

function stepXmasPingPong() {
  if (xmasSlides.length <= 1) return;
  if (xmasIdx + xmasDirection >= xmasSlides.length) {
    xmasDirection = -1;
  } else if (xmasIdx + xmasDirection < 0) {
    xmasDirection = 1;
  }
  xmasIdx += xmasDirection;
  renderXmasSlide();
}

function startXmasAutoSlide(stepImmediately = false) {
  if (xmasTimer) clearInterval(xmasTimer);
  if (stepImmediately) {
    stepXmasPingPong();
  }
  xmasTimer = setInterval(stepXmasPingPong, XMAS_INTERVAL_MS);
}

function stopXmasAutoSlide() {
  if (xmasTimer) {
    clearInterval(xmasTimer);
    xmasTimer = null;
  }
}

document.getElementById('xmas-prev-btn')?.addEventListener('click', () => {
  xmasIdx = (xmasIdx - 1 + xmasSlides.length) % xmasSlides.length;
  xmasDirection = -1;
  renderXmasSlide();
  startXmasAutoSlide(false);
});

document.getElementById('xmas-next-btn')?.addEventListener('click', () => {
  xmasIdx = (xmasIdx + 1) % xmasSlides.length;
  xmasDirection = 1;
  renderXmasSlide();
  startXmasAutoSlide(false);
});

xmasDots?.addEventListener('click', (e) => {
  const dot = e.target.closest('[data-xmas-dot]');
  if (!dot) return;
  xmasIdx = Number(dot.dataset.xmasDot);
  renderXmasSlide();
  startXmasAutoSlide(false);
});

renderXmasSlide();

// Automatically start & glide back-and-forth when the user scrolls into the Christmas section
const xmasSection = document.getElementById('christmas-promo-section');
if (xmasSection && 'IntersectionObserver' in window) {
  let hasEnteredOnce = false;
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          startXmasAutoSlide(hasEnteredOnce);
          hasEnteredOnce = true;
        } else {
          stopXmasAutoSlide();
        }
      });
    },
    { threshold: 0.2 }
  );
  observer.observe(xmasSection);
} else {
  startXmasAutoSlide(false);
}

// 3. Render 4 "SHOP BY OCCASION" Cards -> Prominent Red "SHOP NOW" Buttons
const occGrid = document.getElementById('home-occasion-grid');
if (occGrid) {
  occGrid.innerHTML = OCCASIONS.map(
    (occ) => `
      <a href="./shop.html?occasion=${encodeURIComponent(occ.id)}" class="occasion-card">
        <div class="occasion-card-media">
          <img src="${escapeHtml(occ.image)}" alt="${escapeHtml(occ.name)} Gift Boxes" loading="lazy" />
        </div>
        <div class="occasion-card-body">
          <h3>${escapeHtml(occ.cardTitle.toUpperCase())}</h3>
          <span class="btn btn-primary btn-sm occasion-shop-btn">SHOP NOW</span>
        </div>
      </a>
    `
  ).join('');
}
