/* ==========================================================================
   CHERIÉ BOX — Reusable Product Card Renderer & HTML Sanitizer
   ========================================================================== */

import { CATEGORIES } from '../data/seed-data.js';
import { formatVND } from '../core/store.js';

export function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function getCategoryName(catId) {
  const found = CATEGORIES.find((c) => c.id === catId);
  return found ? found.name : 'Bộ sưu tập quà tặng';
}

export function renderProductCard(product) {
  const catLabel = getCategoryName(product.category);
  const wholesaleUnit = Math.round(product.basePrice * 0.9);

  return `
    <article class="product-card" data-product-id="${escapeHtml(product.id)}">
      <a href="./product.html?id=${encodeURIComponent(product.id)}" class="product-card-media" aria-label="${escapeHtml(product.name)}">
        <div class="product-card-badges">
          ${product.isNew ? '<span class="badge badge-new">Mới ra mắt</span>' : ''}
          ${product.isBestSeller ? '<span class="badge badge-bestseller">Bán chạy</span>' : ''}
        </div>
        <img src="${escapeHtml(product.images[0])}" alt="${escapeHtml(product.name)}" loading="lazy" />
      </a>
      <div class="product-card-body">
        <div class="product-card-cat">${escapeHtml(catLabel)}</div>
        <h3 class="product-card-title">
          <a href="./product.html?id=${encodeURIComponent(product.id)}">${escapeHtml(product.name)}</a>
        </h3>
        <div class="product-card-meta">
          <span class="star-rating">★ ${product.avgRating.toFixed(1)}</span>
          <span>• Đã bán ${product.soldCount}</span>
          <span>• Còn ${product.stock}</span>
        </div>
        <div class="product-card-footer">
          <div class="product-price-block">
            <span class="product-price">${formatVND(product.basePrice)}</span>
            <span class="product-wholesale-hint">Giá sỉ từ ${formatVND(wholesaleUnit)}/hộp</span>
          </div>
          <a href="./product.html?id=${encodeURIComponent(product.id)}" class="btn btn-secondary btn-sm">
            Chọn Box
          </a>
        </div>
      </div>
    </article>
  `;
}
