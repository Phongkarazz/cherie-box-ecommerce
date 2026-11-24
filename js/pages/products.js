/* ==========================================================================
   CHERIÉ BOX — Product Catalog Controller (Wireframe III)
   - Click "Sản phẩm" -> All products: Newest on top, Best-sellers underneath
   - Click specific category -> Same layout & filters scoped to that category
   - Price filter + Sort controls + Keyword search (?q=...)
   ========================================================================== */

import { CATEGORIES } from '../data/seed-data.js';
import { getAllProducts } from '../core/store.js';
import { initSharedLayout } from '../components/layout.js';
import { renderProductCard, escapeHtml } from '../components/product-card.js';

initSharedLayout('products');

const params = new URLSearchParams(window.location.search);
let currentCat = params.get('cat') || 'all';
let searchKeyword = (params.get('q') || '').trim();
let currentPriceFilter = 'all';
let currentSort = 'default';

const searchInput = document.getElementById('global-search-input');
if (searchInput && searchKeyword) {
  searchInput.value = searchKeyword;
}

function matchPrice(price, priceFilter) {
  if (priceFilter === 'under400') return price < 400000;
  if (priceFilter === '400to600') return price >= 400000 && price <= 600000;
  if (priceFilter === 'over600') return price > 600000;
  return true;
}

function sortProducts(list, sortMode) {
  const arr = [...list];
  if (sortMode === 'price-asc') return arr.sort((a, b) => a.basePrice - b.basePrice);
  if (sortMode === 'price-desc') return arr.sort((a, b) => b.basePrice - a.basePrice);
  if (sortMode === 'bestseller') return arr.sort((a, b) => b.soldCount - a.soldCount);
  if (sortMode === 'rating') return arr.sort((a, b) => b.avgRating - a.avgRating || b.soldCount - a.soldCount);
  // 'default' & 'newest': Newest items on top, then sorted by soldCount (best sellers)
  return arr.sort((a, b) => Number(b.isNew) - Number(a.isNew) || b.soldCount - a.soldCount);
}

function renderCatalog() {
  const headingEl = document.getElementById('catalog-page-heading');
  const descEl = document.getElementById('catalog-page-desc');
  const leafEl = document.getElementById('catalog-breadcrumb-leaf');
  const mountEl = document.getElementById('catalog-dynamic-mount');

  document.querySelectorAll('[data-cat-btn]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.catBtn === currentCat);
  });

  const catObj = CATEGORIES.find((c) => c.id === currentCat);
  if (catObj) {
    headingEl.textContent = catObj.name;
    descEl.textContent = catObj.shortDesc;
    leafEl.innerHTML = `<span>/</span> <strong>${escapeHtml(catObj.name)}</strong>`;
  } else if (searchKeyword) {
    headingEl.textContent = `Kết quả tìm kiếm: "${searchKeyword}"`;
    descEl.textContent = 'Danh sách hộp quà khớp với từ khóa tìm kiếm của bạn.';
    leafEl.innerHTML = `<span>/</span> <strong>Tìm kiếm</strong>`;
  } else {
    headingEl.textContent = 'Toàn Bộ Sản Phẩm Hộp Quà';
    descEl.textContent = 'Những sản phẩm mới nhất được đặt ở phía trên đầu, phía dưới là các bộ sản phẩm bán chạy nhất.';
    leafEl.innerHTML = '';
  }

  let filtered = getAllProducts().filter((p) => {
    if (currentCat === 'whats-new') return p.isNew || p.category === 'whats-new';
    if (currentCat !== 'all' && p.category !== currentCat) return false;
    if (!matchPrice(p.basePrice, currentPriceFilter)) return false;
    if (searchKeyword) {
      const kw = searchKeyword.toLowerCase();
      const hit =
        p.name.toLowerCase().includes(kw) ||
        p.summary.toLowerCase().includes(kw) ||
        p.itemsInside.some((it) => it.toLowerCase().includes(kw));
      if (!hit) return false;
    }
    return true;
  });

  filtered = sortProducts(filtered, currentSort);

  if (!filtered.length) {
    mountEl.innerHTML = `
      <div style="background:var(--bg-surface); border:1px solid var(--border-subtle); border-radius:var(--radius-md); padding:3rem; text-align:center;">
        <h3 style="font-family:var(--font-display); font-size:1.6rem; margin-bottom:0.4rem;">Chưa có sản phẩm phù hợp bộ lọc</h3>
        <p style="font-size:var(--text-sm); color:var(--text-secondary); margin-bottom:1rem;">Hãy thử nới rộng khoảng mức giá hoặc xem toàn bộ danh mục sản phẩm.</p>
        <button type="button" class="btn btn-primary btn-sm" id="reset-catalog-filter-btn">Xem tất cả sản phẩm</button>
      </div>
    `;
    document.getElementById('reset-catalog-filter-btn')?.addEventListener('click', () => {
      currentCat = 'all';
      currentPriceFilter = 'all';
      searchKeyword = '';
      document.getElementById('filter-price-select').value = 'all';
      renderCatalog();
    });
    return;
  }

  // Mục III Wireframe: Khi xem "Sản phẩm" (hoặc mặc định chưa đổi kiểu sắp xếp), tách rõ 2 tầng:
  // 1) Sản phẩm mới nhất ở trên đầu  2) Phía dưới là sản phẩm bán chạy / các sản phẩm còn lại
  if (currentSort === 'default' && !searchKeyword) {
    const newestGroup = filtered.filter((p) => p.isNew);
    const bestSellerAndRest = filtered
      .filter((p) => !p.isNew)
      .sort((a, b) => b.soldCount - a.soldCount);

    if (newestGroup.length > 0 && bestSellerAndRest.length > 0) {
      mountEl.innerHTML = `
        <div>
          <div class="catalog-section-divider" style="margin-top:0;">
            <h2 style="font-family:var(--font-display); font-size:1.65rem;">✦ Sản Phẩm Mới Nhất (What's New)</h2>
            <span style="font-size:var(--text-xs); color:var(--text-secondary);">${newestGroup.length} mẫu mới ra mắt</span>
          </div>
          <div class="product-grid">
            ${newestGroup.map(renderProductCard).join('')}
          </div>

          <div class="catalog-section-divider">
            <h2 style="font-family:var(--font-display); font-size:1.65rem;">🔥 Sản Phẩm Bán Chạy &amp; Ưa Chuộng Nhất</h2>
            <span style="font-size:var(--text-xs); color:var(--text-secondary);">Sắp xếp theo lượt mua thực tế</span>
          </div>
          <div class="product-grid">
            ${bestSellerAndRest.map(renderProductCard).join('')}
          </div>
        </div>
      `;
      return;
    }
  }

  mountEl.innerHTML = `
    <p style="font-size:var(--text-xs); color:var(--text-secondary); margin-bottom:1rem;">Hiển thị <strong>${filtered.length}</strong> bộ sản phẩm</p>
    <div class="product-grid">
      ${filtered.map(renderProductCard).join('')}
    </div>
  `;
}

document.querySelectorAll('[data-cat-btn]').forEach((btn) => {
  btn.addEventListener('click', () => {
    currentCat = btn.dataset.catBtn;
    searchKeyword = '';
    const nextUrl = currentCat === 'all' ? './products.html' : `./products.html?cat=${encodeURIComponent(currentCat)}`;
    window.history.replaceState({}, '', nextUrl);
    renderCatalog();
  });
});

document.getElementById('filter-price-select')?.addEventListener('change', (e) => {
  currentPriceFilter = e.target.value;
  renderCatalog();
});

document.getElementById('sort-order-select')?.addEventListener('change', (e) => {
  currentSort = e.target.value;
  renderCatalog();
});

window.addEventListener('cherie:statechange', renderCatalog);
renderCatalog();
