/* ==========================================================================
   CHERIÉ BOX V2 — Ready-Made Product Detail Controller (Wireframe View 3)
   Features: Dual [Box | Box Lid] Toggle, ‹/› Image Slider, +70,000đ Optional
             Lid Engraving, Free Greeting Card Note, Fly-to-Cart & Live Ratings
   ========================================================================== */

import {
  READY_MADE_SKUS,
  CUSTOMIZATION_FEES,
  formatVND,
  calculateReadyMadePrice
} from '../data/catalog.js';
import {
  addReadyMadeToCart,
  getReviewsForDesign,
  getDesignRatingStats,
  escapeHtml
} from '../core/store.js';
import { initLayout, showToast } from '../components/layout.js';
import { triggerFlyToCart } from '../components/fly-to-cart.js';

initLayout('shop');

const params = new URLSearchParams(window.location.search);
let currentSkuId = params.get('id') || READY_MADE_SKUS[0].id;
let activeStageTab = 'box'; // 'box' | 'lid'
let photoIdx = 0;
let quantity = 1;
let lidNameText = '';
let cardNoteText = '';

function getActiveSku() {
  return READY_MADE_SKUS.find((s) => s.id === currentSkuId) || READY_MADE_SKUS[0];
}

function renderPDP() {
  const sku = getActiveSku();
  document.title = `${sku.name} (${sku.sizeLabel}) | CheriéBox`;

  const sisterVariants = READY_MADE_SKUS.filter((s) => s.designId === sku.designId);
  const pricing = calculateReadyMadePrice(sku.price, lidNameText);
  const totalPrice = pricing.unitTotal * quantity;

  const bc = document.getElementById('pdp-breadcrumb');
  if (bc) {
    bc.innerHTML = `
      <a href="./index.html">Home</a> &nbsp;/&nbsp;
      <a href="./shop.html">Shop</a> &nbsp;/&nbsp;
      <a href="./shop.html?occasion=${encodeURIComponent(sku.occasion)}">${escapeHtml(sku.occasionLabel)}</a> &nbsp;/&nbsp;
      <strong>${escapeHtml(sku.name)} (${escapeHtml(sku.sizeLabel)})</strong>
    `;
  }

  const mount = document.getElementById('pdp-detail-mount');
  if (!mount) return;

  mount.innerHTML = `
    <div class="pdp-wireframe-grid">
      <!-- Left: Square Visual Frame with [Box | Box Lid] Split Tabs -->
      <div class="dual-stage-card">
        <div class="dual-stage-viewport" id="pdp-stage-viewport">
          ${
            activeStageTab === 'box'
              ? `
                <img src="${escapeHtml(sku.images[photoIdx] || sku.images[0])}" alt="${escapeHtml(sku.name)}" class="stage-photo" id="pdp-main-img" />
                <div class="stage-slider-controls">
                  <button type="button" id="stage-prev-photo" aria-label="Previous image" style="font-weight:700; padding-inline:4px;">‹</button>
                  ${sku.images
                    .map((_, i) => `<span class="stage-dot ${i === photoIdx ? 'active' : ''}"></span>`)
                    .join('')}
                  <button type="button" id="stage-next-photo" aria-label="Next image" style="font-weight:700; padding-inline:4px;">›</button>
                </div>
              `
              : `
                <div class="lid-photo-stage ${sku.lidTextTone === 'gold' ? 'tone-gold' : 'tone-burgundy'}">
                  <img
                    src="${escapeHtml(sku.lidImage || './assets/images/lids/lid-navy-burgundy.jpg')}"
                    alt="${escapeHtml(sku.name)} blank box lid for custom engraving"
                    class="lid-stage-photo"
                  />
                  <div class="lid-photo-engraving-overlay">
                    <div class="lid-engraved-live-name ${lidNameText.trim() ? 'has-custom-name' : 'is-placeholder'}" id="pdp-live-lid-text">
                      ${escapeHtml(lidNameText.trim() || 'Your Engraved Name')}
                    </div>
                  </div>
                  <span class="lid-photo-caption">${escapeHtml(sku.lidLabel || 'Matching Blank Box Lid • Ready for Engraving')}</span>
                </div>
              `
          }
        </div>
        <div class="dual-stage-tabs">
          <button type="button" class="dual-tab-btn ${activeStageTab === 'box' ? 'active' : ''}" id="tab-view-box">Box</button>
          <button type="button" class="dual-tab-btn ${activeStageTab === 'lid' ? 'active' : ''}" id="tab-view-lid">Box Lid</button>
        </div>
      </div>

      <!-- Right: Product Info, Size Switcher, +70k Lid Engraving, Free Card Note & Actions -->
      <div>
        <span class="eyebrow">${escapeHtml(sku.occasionLabel)} Ready-Made Collection</span>
        <h1 class="section-title" style="margin-bottom:0.5rem;">${escapeHtml(sku.name)}</h1>
        <p style="font-size:var(--text-sm); color:var(--text-secondary); margin-bottom:1rem;">${escapeHtml(sku.summary)}</p>

        <!-- Petite / Grand Variant Toggle -->
        <div style="display:flex; gap:0.5rem; margin-bottom:1rem;">
          ${sisterVariants
            .map(
              (v) => `
              <button type="button" class="pill-chip ${v.id === sku.id ? 'active' : ''}" data-switch-sku="${escapeHtml(v.id)}">
                ${escapeHtml(v.sizeLabel)} — ${formatVND(v.price)}
              </button>
            `
            )
            .join('')}
        </div>

        <p style="font-size:var(--text-sm); margin-bottom:1rem;">
          <strong>Items:</strong> ${escapeHtml(sku.itemsIncluded.join(', '))}
        </p>

        <div style="margin-bottom:1.1rem;">
          <span style="font-size:1.75rem; font-weight:700; color:var(--brand-primary);" id="pdp-live-price">${formatVND(totalPrice)}</span>
          <span id="pdp-engraving-note" style="font-size:var(--text-xs); color:var(--text-secondary); margin-left:0.45rem;">
            ${pricing.engravingFee > 0 ? `(Includes +${formatVND(pricing.engravingFee)} lid engraving)` : ''}
          </span>
        </div>

        <!-- Quantity Stepper -->
        <div style="display:flex; align-items:center; gap:0.85rem; margin-bottom:1.2rem;">
          <span style="font-size:var(--text-sm); font-weight:600;">Quantity</span>
          <div class="qty-stepper">
            <button type="button" id="pdp-qty-dec" aria-label="Decrease quantity">−</button>
            <span id="pdp-qty-val">${quantity}</span>
            <button type="button" id="pdp-qty-inc" aria-label="Increase quantity">+</button>
          </div>
        </div>

        <!-- Name on Gift Box (optional): +70,000đ -->
        <div class="form-group">
          <div class="field-row-between">
            <label for="pdp-lid-input">Name on Gift Box (optional)</label>
            <span class="fee-tag">+${formatVND(CUSTOMIZATION_FEES.readyMadeLidEngraving)}</span>
          </div>
          <input
            type="text"
            id="pdp-lid-input"
            class="form-control"
            maxlength="30"
            placeholder="Type recipient name here (adds +70,000đ)..."
            value="${escapeHtml(lidNameText)}"
          />
        </div>

        <!-- Note on Greeting Card: Free -->
        <div class="form-group">
          <div class="field-row-between">
            <label for="pdp-card-input">Note on Greeting Card</label>
            <span style="color:var(--brand-sage); font-weight:700;">Free</span>
          </div>
          <textarea
            id="pdp-card-input"
            class="form-control"
            maxlength="180"
            placeholder="Type your heartfelt message here..."
          >${escapeHtml(cardNoteText)}</textarea>
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:0.85rem; margin-top:1.25rem;">
          <button type="button" class="btn btn-primary btn-lg" id="pdp-buy-now-btn">Buy Now</button>
          <button type="button" class="btn btn-secondary btn-lg" id="pdp-add-cart-btn">Add to Cart</button>
        </div>
      </div>
    </div>
  `;

  renderReviews(sku.designId);
  bindPdpEvents(sku);
}

function renderReviews(designId) {
  const reviews = getReviewsForDesign(designId);
  const stats = getDesignRatingStats(designId);
  const summaryEl = document.getElementById('pdp-rating-summary');
  const listEl = document.getElementById('pdp-reviews-list');

  if (summaryEl) {
    summaryEl.textContent = `★ ${stats.avg.toFixed(1)} / 5.0 (${stats.count} ${stats.count === 1 ? 'review' : 'reviews'})`;
  }
  if (!listEl) return;

  if (!reviews.length) {
    listEl.innerHTML = `<p style="font-size:var(--text-sm); color:var(--text-muted);">No ratings yet for this box design. Delivered orders can leave a rating from the Notification Bell!</p>`;
    return;
  }

  listEl.innerHTML = reviews
    .map(
      (r) => `
      <article class="review-card">
        <div class="review-user-circle">${escapeHtml(r.author.slice(0, 1).toUpperCase())}</div>
        <div style="flex:1;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.2rem;">
            <strong style="font-size:var(--text-sm);">${escapeHtml(r.author)}</strong>
            <span style="font-size:11.5px; color:var(--text-muted);">${escapeHtml(r.date)}</span>
          </div>
          <div style="color:var(--brand-gold); font-size:0.95rem; margin-bottom:0.3rem;">${'★'.repeat(r.stars)}${'☆'.repeat(5 - r.stars)}</div>
          <p style="font-size:var(--text-sm); color:var(--text-secondary);">${escapeHtml(r.comment)}</p>
        </div>
      </article>
    `
    )
    .join('');
}

function bindPdpEvents(sku) {
  document.getElementById('tab-view-box')?.addEventListener('click', () => {
    activeStageTab = 'box';
    renderPDP();
  });
  document.getElementById('tab-view-lid')?.addEventListener('click', () => {
    activeStageTab = 'lid';
    renderPDP();
  });

  document.getElementById('stage-prev-photo')?.addEventListener('click', () => {
    photoIdx = (photoIdx - 1 + sku.images.length) % sku.images.length;
    renderPDP();
  });
  document.getElementById('stage-next-photo')?.addEventListener('click', () => {
    photoIdx = (photoIdx + 1) % sku.images.length;
    renderPDP();
  });

  document.querySelectorAll('[data-switch-sku]').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentSkuId = btn.dataset.switchSku;
      photoIdx = 0;
      window.history.replaceState({}, '', `./product.html?id=${encodeURIComponent(currentSkuId)}`);
      renderPDP();
    });
  });

  document.getElementById('pdp-qty-dec')?.addEventListener('click', () => {
    quantity = Math.max(1, quantity - 1);
    renderPDP();
  });
  document.getElementById('pdp-qty-inc')?.addEventListener('click', () => {
    quantity += 1;
    renderPDP();
  });

  // Live typing updates price (+70k when non-empty) and Box Lid preview without losing focus
  const lidInput = document.getElementById('pdp-lid-input');
  lidInput?.addEventListener('input', (e) => {
    const wasEmpty = lidNameText.trim().length === 0;
    lidNameText = e.target.value;
    const pricing = calculateReadyMadePrice(sku.price, lidNameText);
    const priceEl = document.getElementById('pdp-live-price');
    const noteEl = document.getElementById('pdp-engraving-note');
    if (priceEl) priceEl.textContent = formatVND(pricing.unitTotal * quantity);
    if (noteEl) {
      noteEl.textContent = pricing.engravingFee > 0 ? `(Includes +${formatVND(pricing.engravingFee)} lid engraving)` : '';
    }
    if (activeStageTab !== 'lid' && wasEmpty && lidNameText.trim().length > 0) {
      // Switch to Box Lid preview automatically when user types or pastes a recipient name
      activeStageTab = 'lid';
      renderPDP();
      const refocused = document.getElementById('pdp-lid-input');
      if (refocused) {
        refocused.focus();
        refocused.setSelectionRange(lidNameText.length, lidNameText.length);
      }
      return;
    }
    const lidPreview = document.getElementById('pdp-live-lid-text');
    if (lidPreview) {
      const cleanName = lidNameText.trim();
      lidPreview.textContent = cleanName || 'Your Engraved Name';
      lidPreview.classList.toggle('has-custom-name', Boolean(cleanName));
      lidPreview.classList.toggle('is-placeholder', !cleanName);
    }
  });

  document.getElementById('pdp-card-input')?.addEventListener('input', (e) => {
    cardNoteText = e.target.value;
  });

  document.getElementById('pdp-buy-now-btn')?.addEventListener('click', () => {
    addReadyMadeToCart({
      skuId: sku.id,
      quantity,
      lidName: lidNameText,
      cardNote: cardNoteText
    });
    window.location.href = './checkout.html';
  });

  document.getElementById('pdp-add-cart-btn')?.addEventListener('click', (e) => {
    addReadyMadeToCart({
      skuId: sku.id,
      quantity,
      lidName: lidNameText,
      cardNote: cardNoteText
    });
    triggerFlyToCart(e.currentTarget, sku.images[0]);
    showToast('Added customized ready-made box to your cart!');
  });
}

window.addEventListener('cherie:statechange', () => renderReviews(getActiveSku().designId));
renderPDP();
