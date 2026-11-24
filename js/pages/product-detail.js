/* ==========================================================================
   CHERIÉ BOX — Product Detail & Live Customizer Controller (Wireframe IV)
   ========================================================================== */

import { BOX_OPTIONS, CARD_TEMPLATES } from '../data/seed-data.js';
import {
  getProductById,
  getAllProducts,
  formatVND,
  getWholesaleTierInfo,
  addToCart
} from '../core/store.js';
import { initSharedLayout, openCartDrawer, showToast } from '../components/layout.js';
import { renderProductCard, getCategoryName, escapeHtml } from '../components/product-card.js';

initSharedLayout('products');

const params = new URLSearchParams(window.location.search);
const productId = params.get('id') || 'grad-radiant-01';

let selectedPhotoIdx = 0;
let selectedBoxId = BOX_OPTIONS[0].id;
let selectedCardId = CARD_TEMPLATES[0].id;
let selectedCardFont = 'script';
let engravingText = '';
let cardMessageText = '';
let selectedQty = 1;
let reviewFilter = 'all';

function renderPDP() {
  const product = getProductById(productId);
  document.title = `${product.name} | CHERIÉ BOX`;

  // 1. Breadcrumb quay về mục sản phẩm / trang chủ
  const catName = getCategoryName(product.category);
  const breadcrumbEl = document.getElementById('pdp-breadcrumb');
  breadcrumbEl.innerHTML = `
    <a href="./index.html">← Trang chủ</a>
    <span>/</span>
    <a href="./products.html">Sản phẩm</a>
    <span>/</span>
    <a href="./products.html?cat=${encodeURIComponent(product.category)}">${escapeHtml(catName)}</a>
    <span>/</span>
    <strong>${escapeHtml(product.name)}</strong>
  `;

  const selectedBox = BOX_OPTIONS.find((b) => b.id === selectedBoxId) || BOX_OPTIONS[0];
  const selectedCard = CARD_TEMPLATES.find((c) => c.id === selectedCardId) || CARD_TEMPLATES[0];
  const tierInfo = getWholesaleTierInfo(product.basePrice, selectedQty);
  const lineTotal = (tierInfo.unitPrice + selectedBox.fee) * selectedQty;
  const savedTotal = (product.basePrice - tierInfo.unitPrice) * selectedQty;

  const mainMount = document.getElementById('pdp-main-mount');
  mainMount.innerHTML = `
    <div class="pdp-grid">
      <!-- Cột Trái: Ảnh sản phẩm + Khung Live Preview Hộp & Thiệp -->
      <div class="pdp-media-sticky">
        <div class="pdp-main-photo">
          <img id="pdp-active-img" src="${escapeHtml(product.images[selectedPhotoIdx] || product.images[0])}" alt="${escapeHtml(product.name)}" />
        </div>
        <div class="pdp-thumbs">
          ${product.images
            .map(
              (img, idx) => `
              <button type="button" class="pdp-thumb-btn ${idx === selectedPhotoIdx ? 'active' : ''}" data-photo-idx="${idx}" aria-label="Xem ảnh góc ${idx + 1}">
                <img src="${escapeHtml(img)}" alt="" />
              </button>
            `
            )
            .join('')}
        </div>

        <!-- Khung Xem Trước Cá Nhân Hóa 1:1 (Live Preview) -->
        <div class="live-preview-stage">
          <div class="live-preview-header">
            <span>✦ Xem trước Nắp Box &amp; Thiệp trực tiếp</span>
            <span id="preview-box-label" style="color:var(--text-secondary); font-weight:600;">${escapeHtml(selectedBox.name)}</span>
          </div>
          <div class="preview-canvas-dual">
            <div class="mock-box-lid" id="live-mock-box" data-box-theme="${escapeHtml(selectedBox.theme)}">
              <div class="mock-ribbon-h"></div>
              <div class="mock-box-brand">CHERIÉ BOX</div>
              <div class="mock-box-engraving" id="live-mock-engraving">
                ${escapeHtml(engravingText || 'Tên in trên nắp Box')}
              </div>
              <span style="font-size:10px; opacity:0.7; margin-top:0.55rem;">Mô phỏng nắp hộp thành phẩm</span>
            </div>

            <div class="mock-greeting-card">
              <div class="mock-card-motif" id="live-mock-card-motif">${escapeHtml(selectedCard.motif)}</div>
              <div class="mock-card-message ${selectedCardFont === 'script' ? 'font-script' : ''}" id="live-mock-card-msg">
                ${escapeHtml(cardMessageText || 'Lời chúc của bạn sẽ hiển thị mềm mại tại đây...')}
              </div>
              <div class="mock-card-footer">Handcrafted by Cherié Box</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Cột Phải: Giá, Số lượng còn, Giá sỉ, Chọn Box, Customize & Mua hàng -->
      <div>
        <div style="display:flex; align-items:center; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.45rem;">
          <span class="badge badge-new">${escapeHtml(catName)}</span>
          <span style="font-size:var(--text-xs); color:var(--text-muted);">Mã SP: ${escapeHtml(product.sku)}</span>
          <span class="star-rating" style="font-size:var(--text-xs);">★ ${product.avgRating.toFixed(1)} (${product.reviewCount} đánh giá)</span>
          <span style="font-size:var(--text-xs); color:var(--text-secondary);">• Đã bán ${product.soldCount}</span>
        </div>

        <h1 class="pdp-title">${escapeHtml(product.name)}</h1>
        <p style="font-size:var(--text-sm); color:var(--text-secondary);">${escapeHtml(product.summary)}</p>

        <!-- Thanh Giá hiện tại & Số lượng còn trong kho -->
        <div class="pdp-price-bar">
          <div>
            <span class="pdp-current-price" id="pdp-unit-price-display">${formatVND(tierInfo.unitPrice)}</span>
            <span style="font-size:var(--text-xs); color:var(--text-secondary);"> / hộp (${escapeHtml(tierInfo.tierLabel)})</span>
            ${
              tierInfo.isWholesale
                ? `<div style="font-size:var(--text-xs); color:var(--brand-sage); font-weight:700;">Đã áp dụng chiết khấu sỉ -${tierInfo.discountPct}% (Tiết kiệm ${formatVND(savedTotal)})</div>`
                : ''
            }
          </div>
          <span class="pdp-stock-pill">Kho còn: ${product.stock} hộp</span>
        </div>

        <!-- IV.3 Bảng Giá sỉ tương tác -->
        <div class="wholesale-box">
          <div class="wholesale-box-header">
            <span>🏷️ Bảng Giá Sỉ Tự Động (Bấm để chọn nhanh mốc số lượng)</span>
            <span class="badge badge-wholesale">Ưu đãi CLB &amp; Doanh nghiệp</span>
          </div>
          <div class="wholesale-tiers-grid">
            ${[
              { min: 1, label: '1–9 hộp', pct: 0, note: 'Giá lẻ' },
              { min: 10, label: '10–29 hộp', pct: 10, note: 'Giảm 10%' },
              { min: 30, label: '30–99 hộp', pct: 18, note: 'Giảm 18%' },
              { min: 100, label: '100+ hộp', pct: 25, note: '-25% + Logo' }
            ]
              .map((t) => {
                const p = Math.round(product.basePrice * (1 - t.pct / 100));
                const isActive = tierInfo.discountPct === t.pct;
                return `
                  <button type="button" class="wholesale-tier-btn ${isActive ? 'active' : ''}" data-pick-qty="${t.min}">
                    <span class="wholesale-tier-qty">${t.label}</span>
                    <span class="wholesale-tier-price">${formatVND(p)}</span>
                    <span class="wholesale-tier-save">${t.note}</span>
                  </button>
                `;
              })
              .join('')}
          </div>
        </div>

        <!-- IV.5 Chọn Box quà -->
        <div class="customizer-card">
          <div class="customizer-step-title">
            <span>1. Chọn Box Quà</span>
            <span style="font-weight:400; color:var(--text-secondary); font-size:var(--text-xs);">(Đổi màu &amp; chất liệu nắp hộp trực tiếp)</span>
          </div>
          <div class="box-options-grid">
            ${BOX_OPTIONS.map(
              (b) => `
                <button type="button" class="box-option-card ${b.id === selectedBoxId ? 'active' : ''}" data-box-id="${escapeHtml(b.id)}">
                  <span class="box-option-name">${escapeHtml(b.name)}</span>
                  <span class="box-option-fee">${b.fee === 0 ? 'Miễn phí tiêu chuẩn' : `+${formatVND(b.fee)}`}</span>
                </button>
              `
            ).join('')}
          </div>
          <p style="font-size:11.5px; color:var(--text-secondary); margin-top:0.55rem;">
            ${escapeHtml(selectedBox.desc)}
          </p>
        </div>

        <!-- IV.6 Customize: Thiệp & Tên trên Box -->
        <div class="customizer-card">
          <div class="customizer-step-title">
            <span>2. Customize Cá Nhân Hóa: Tên trên Box &amp; Thiệp chúc mừng</span>
          </div>
          <div class="form-group">
            <label class="form-label" for="input-box-engraving">Tên in/khắc trên nắp Box (Tối đa 32 ký tự — miễn phí)</label>
            <input
              type="text"
              id="input-box-engraving"
              class="form-control"
              maxlength="32"
              placeholder="Ví dụ: Tân Cử Nhân Minh Khuê 2026"
              value="${escapeHtml(engravingText)}"
            />
          </div>

          <div class="form-row-2">
            <div class="form-group">
              <label class="form-label" for="select-card-template">Chọn mẫu Thiệp đi kèm</label>
              <select id="select-card-template" class="form-control">
                ${CARD_TEMPLATES.map(
                  (c) => `<option value="${escapeHtml(c.id)}" ${c.id === selectedCardId ? 'selected' : ''}>${escapeHtml(c.name)}</option>`
                ).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="select-card-font">Kiểu chữ trên Thiệp</label>
              <select id="select-card-font" class="form-control">
                <option value="script" ${selectedCardFont === 'script' ? 'selected' : ''}>Chữ viết tay mềm mại</option>
                <option value="serif" ${selectedCardFont === 'serif' ? 'selected' : ''}>Chữ in trang trọng</option>
              </select>
            </div>
          </div>

          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label" for="input-card-message">Lời nhắn viết lên Thiệp (Tối đa 140 ký tự)</label>
            <textarea
              id="input-card-message"
              class="form-control"
              maxlength="140"
              style="min-height:70px;"
              placeholder="Nhập lời chúc chân thành gửi tới người nhận..."
            >${escapeHtml(cardMessageText)}</textarea>
          </div>
        </div>

        <!-- Chọn Số lượng & Nút Thêm vào giỏ hàng / Mua ngay -->
        <div class="customizer-card" style="background:var(--bg-sand);">
          <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:1rem;">
            <div>
              <label class="form-label" for="pdp-qty-input">Số lượng đặt mua</label>
              <div style="display:flex; align-items:center; gap:0.5rem;">
                <button type="button" class="btn btn-secondary btn-sm" id="pdp-qty-dec">−</button>
                <input
                  type="number"
                  id="pdp-qty-input"
                  class="form-control"
                  style="width:88px; text-align:center; font-weight:700;"
                  min="1"
                  max="${product.stock}"
                  value="${selectedQty}"
                />
                <button type="button" class="btn btn-secondary btn-sm" id="pdp-qty-inc">+</button>
              </div>
            </div>

            <div style="text-align:right;">
              <span style="font-size:var(--text-xs); color:var(--text-secondary); display:block;">Tổng tạm tính (${selectedQty} hộp + Box):</span>
              <strong style="font-size:1.5rem; color:var(--brand-primary);" id="pdp-total-calc">${formatVND(lineTotal)}</strong>
            </div>
          </div>

          <div class="pdp-buy-actions">
            <button type="button" class="btn btn-secondary btn-lg" style="flex:1;" id="btn-add-to-cart">
              🛍️ Thêm vào giỏ hàng
            </button>
            <button type="button" class="btn btn-primary btn-lg" style="flex:1;" id="btn-buy-now">
              Đặt mua ngay →
            </button>
          </div>
        </div>
      </div>
    </div>
  `;

  renderDescriptionAndRelated(product);
  renderReviewsSection(product);
  bindPdpInteractions(product);
}

function renderDescriptionAndRelated(product) {
  const descMount = document.getElementById('pdp-description-mount');
  descMount.innerHTML = `
    <div class="info-article-card">
      <span class="section-eyebrow">Thông tin chi tiết thành phẩm</span>
      <h2>Mô Tả Sản Phẩm &amp; Thành Phần Bên Trong Hộp</h2>
      <p>${escapeHtml(product.summary)}</p>
      <h3>Chi tiết các món có trong Set quà:</h3>
      <ul style="list-style:disc; padding-left:1.35rem;">
        ${product.itemsInside.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}
      </ul>
      <div class="form-row-2" style="margin-top:1.2rem; padding-top:1rem; border-top:1px solid var(--bg-sand);">
        <div><strong>Kích thước tiêu chuẩn:</strong> ${escapeHtml(product.dimensions)}</div>
        <div><strong>Bảo quản &amp; Vận chuyển:</strong> Bọc chống sốc 3 lớp, đồng kiểm cùng shipper GHN.</div>
      </div>
    </div>
  `;

  const relatedMount = document.getElementById('pdp-related-mount');
  const others = getAllProducts()
    .filter((p) => p.id !== product.id)
    .sort((a, b) => Number(b.category === product.category) - Number(a.category === product.category))
    .slice(0, 4);

  relatedMount.innerHTML = `
    <div class="section-header">
      <div>
        <span class="section-eyebrow">Gợi ý phối thêm</span>
        <h2 class="section-title">Sản Phẩm Liên Quan</h2>
      </div>
      <a href="./products.html?cat=${encodeURIComponent(product.category)}" class="btn btn-secondary btn-sm">Xem cùng danh mục →</a>
    </div>
    <div class="product-grid">
      ${others.map(renderProductCard).join('')}
    </div>
  `;
}

function renderReviewsSection(product) {
  const rvMount = document.getElementById('pdp-reviews-mount');
  const filteredReviews = product.reviews.filter((rv) => {
    if (reviewFilter === 'media') return rv.media && rv.media.length > 0;
    if (reviewFilter === '5star') return Number(rv.rating) === 5;
    return true;
  });

  rvMount.innerHTML = `
    <div class="section-header" style="margin-bottom:1rem;">
      <div>
        <span class="section-eyebrow">Đánh giá xác thực</span>
        <h2 class="section-title">Khách Hàng Nhận Xét (${product.reviewCount})</h2>
      </div>
      <a href="./after-sales.html?tab=review" class="btn btn-sage btn-sm">★ Đánh giá đơn đã mua — Nhận giảm 5%</a>
    </div>

    <div class="reviews-summary-box">
      <div style="display:flex; align-items:center; gap:1rem;">
        <div class="review-big-score">${product.avgRating.toFixed(1)}<span style="font-size:1.1rem;">/5</span></div>
        <div>
          <div class="star-rating" style="font-size:1.15rem;">★★★★★</div>
          <p style="font-size:var(--text-xs); color:var(--text-secondary);">Dựa trên ${product.reviewCount} lượt đánh giá có xác thực đơn hàng</p>
        </div>
      </div>

      <div class="lookbook-filter-tabs">
        <button type="button" class="filter-chip ${reviewFilter === 'all' ? 'active' : ''}" data-rv-filter="all">Tất cả (${product.reviewCount})</button>
        <button type="button" class="filter-chip ${reviewFilter === 'media' ? 'active' : ''}" data-rv-filter="media">Có Hình ảnh / Video</button>
        <button type="button" class="filter-chip ${reviewFilter === '5star' ? 'active' : ''}" data-rv-filter="5star">5 Sao</button>
      </div>
    </div>

    <div>
      ${
        filteredReviews.length
          ? filteredReviews
              .map(
                (rv) => `
              <article class="review-item-card">
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem; margin-bottom:0.4rem;">
                  <div>
                    <strong>${escapeHtml(rv.author)}</strong>
                    <span class="badge badge-wholesale" style="margin-left:0.4rem;">${escapeHtml(rv.vipBadge || 'Khách đã mua')}</span>
                  </div>
                  <span style="font-size:var(--text-xs); color:var(--text-muted);">${escapeHtml(rv.date)} • Phân loại: ${escapeHtml(rv.boxChosen || 'Hộp tiêu chuẩn')}</span>
                </div>
                <div class="star-rating" style="margin-bottom:0.45rem;">${'★'.repeat(rv.rating)}${'☆'.repeat(5 - rv.rating)}</div>
                <p style="font-size:var(--text-sm); color:var(--text-primary);">${escapeHtml(rv.comment)}</p>
                ${
                  rv.media && rv.media.length
                    ? `<div class="review-media-row">
                        ${rv.media
                          .map(
                            (mUrl) => `
                            <div style="position:relative;">
                              <img src="${escapeHtml(mUrl)}" alt="Ảnh thực tế từ ${escapeHtml(rv.author)}" class="review-media-thumb" data-lightbox-src="${escapeHtml(mUrl)}" data-lightbox-cap="${escapeHtml(rv.author)}: ${escapeHtml(rv.comment)}" />
                              ${rv.mediaType === 'video' ? '<span style="position:absolute; bottom:4px; right:4px; background:rgba(0,0,0,0.7); color:#fff; font-size:10px; padding:1px 5px; border-radius:4px;">▶ Video</span>' : ''}
                            </div>
                          `
                          )
                          .join('')}
                      </div>`
                    : ''
                }
              </article>
            `
              )
              .join('')
          : '<p style="padding:1.5rem; background:var(--bg-surface); border-radius:var(--radius-sm); font-size:var(--text-sm); color:var(--text-secondary);">Chưa có đánh giá trong bộ lọc này. Hãy đặt hàng và trở thành người đầu tiên đánh giá để nhận mã giảm 5%!</p>'
      }
    </div>
  `;

  rvMount.querySelectorAll('[data-rv-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      reviewFilter = btn.dataset.rvFilter;
      renderReviewsSection(product);
    });
  });

  rvMount.querySelectorAll('[data-lightbox-src]').forEach((imgEl) => {
    imgEl.addEventListener('click', () => {
      const lb = document.getElementById('review-media-lightbox');
      document.getElementById('lightbox-img').src = imgEl.dataset.lightboxSrc;
      document.getElementById('lightbox-caption').textContent = imgEl.dataset.lightboxCap;
      lb?.classList.add('open');
    });
  });
}

function bindPdpInteractions(product) {
  document.querySelectorAll('[data-photo-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedPhotoIdx = Number(btn.dataset.photoIdx);
      renderPDP();
    });
  });

  document.querySelectorAll('[data-box-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedBoxId = btn.dataset.boxId;
      renderPDP();
    });
  });

  document.querySelectorAll('[data-pick-qty]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedQty = Math.min(product.stock, Number(btn.dataset.pickQty));
      renderPDP();
    });
  });

  // Live typing updates without losing cursor focus
  const engravingInput = document.getElementById('input-box-engraving');
  engravingInput?.addEventListener('input', (e) => {
    engravingText = e.target.value;
    const target = document.getElementById('live-mock-engraving');
    if (target) target.textContent = engravingText || 'Tên in trên nắp Box';
  });

  const msgInput = document.getElementById('input-card-message');
  msgInput?.addEventListener('input', (e) => {
    cardMessageText = e.target.value;
    const target = document.getElementById('live-mock-card-msg');
    if (target) target.textContent = cardMessageText || 'Lời chúc của bạn sẽ hiển thị mềm mại tại đây...';
  });

  document.getElementById('select-card-template')?.addEventListener('change', (e) => {
    selectedCardId = e.target.value;
    const cardObj = CARD_TEMPLATES.find((c) => c.id === selectedCardId);
    const motifEl = document.getElementById('live-mock-card-motif');
    if (motifEl && cardObj) motifEl.textContent = cardObj.motif;
  });

  document.getElementById('select-card-font')?.addEventListener('change', (e) => {
    selectedCardFont = e.target.value;
    const msgEl = document.getElementById('live-mock-card-msg');
    if (msgEl) msgEl.classList.toggle('font-script', selectedCardFont === 'script');
  });

  document.getElementById('pdp-qty-dec')?.addEventListener('click', () => {
    selectedQty = Math.max(1, selectedQty - 1);
    renderPDP();
  });
  document.getElementById('pdp-qty-inc')?.addEventListener('click', () => {
    selectedQty = Math.min(product.stock, selectedQty + 1);
    renderPDP();
  });
  document.getElementById('pdp-qty-input')?.addEventListener('change', (e) => {
    selectedQty = Math.min(product.stock, Math.max(1, Number(e.target.value) || 1));
    renderPDP();
  });

  function collectCartPayload() {
    return {
      productId: product.id,
      quantity: selectedQty,
      boxId: selectedBoxId,
      boxEngraving: engravingText,
      cardId: selectedCardId,
      cardMessage: cardMessageText,
      cardFont: selectedCardFont
    };
  }

  document.getElementById('btn-add-to-cart')?.addEventListener('click', () => {
    try {
      addToCart(collectCartPayload());
      showToast('🛍️ Đã lưu hộp quà & thông tin customize vào Giỏ hàng!');
      openCartDrawer();
    } catch (err) {
      showToast(err.message);
    }
  });

  document.getElementById('btn-buy-now')?.addEventListener('click', () => {
    try {
      addToCart(collectCartPayload());
      window.location.href = './checkout.html';
    } catch (err) {
      showToast(err.message);
    }
  });
}

renderPDP();
