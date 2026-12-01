/* ==========================================================================
   CHERIÉ BOX V2 — Shop Controller (Wireframe View 2)
   Simultaneous Browse by + Price + Box Size + Holiday Subtags + Search + Sort
   ========================================================================== */

import { READY_MADE_SKUS, HOLIDAY_SUBTAGS, OCCASIONS, formatVND } from '../data/catalog.js';
import { addReadyMadeToCart, escapeHtml } from '../core/store.js';
import { initLayout, showToast } from '../components/layout.js';
import { triggerFlyToCart } from '../components/fly-to-cart.js';

initLayout('shop');

const params = new URLSearchParams(window.location.search);
let selectedOccasion = params.get('occasion') || 'all';
let selectedHolidaySub = params.get('sub') || 'all';
let searchKeyword = (params.get('q') || '').trim();
let selectedPrices = new Set();
let selectedBoxes = new Set();
let currentSort = 'recommend';

const headerSearchInput = document.getElementById('global-search-input');
if (headerSearchInput && searchKeyword) {
  headerSearchInput.value = searchKeyword;
}

function matchesPriceBuckets(price) {
  if (selectedPrices.size === 0) return true;
  for (const b of selectedPrices) {
    if (b === 'under300' && price < 300000) return true;
    if (b === '300to500' && price >= 300000 && price <= 500000) return true;
    if (b === '500to900' && price > 500000 && price <= 900000) return true;
    if (b === 'above900' && price > 900000) return true;
  }
  return false;
}

function sortSkus(list) {
  const arr = [...list];
  if (currentSort === 'newest') return arr.sort((a, b) => Number(b.isNew) - Number(a.isNew));
  if (currentSort === 'price-asc') return arr.sort((a, b) => a.price - b.price);
  if (currentSort === 'price-desc') return arr.sort((a, b) => b.price - a.price);
  if (currentSort === 'name-asc') return arr.sort((a, b) => a.name.localeCompare(b.name) || a.price - b.price);
  if (currentSort === 'name-desc') return arr.sort((a, b) => b.name.localeCompare(a.name) || b.price - a.price);
  return arr.sort((a, b) => Number(b.isBestSeller) - Number(a.isBestSeller));
}

function renderShop() {
  document.querySelectorAll('[data-occ-btn]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.occBtn === selectedOccasion);
  });

  // Render Holiday sub-occasion chips when Holidays or All is active
  const subBar = document.getElementById('holiday-subtags-bar');
  if (subBar) {
    if (selectedOccasion === 'holidays' || selectedOccasion === 'all') {
      subBar.innerHTML = HOLIDAY_SUBTAGS.map(
        (t) => `
          <button type="button" class="pill-chip ${selectedHolidaySub === t.id ? 'active' : ''}" data-subtag="${escapeHtml(t.id)}">
            ${escapeHtml(t.label)}
          </button>
        `
      ).join('');
    } else {
      subBar.innerHTML = '';
    }
  }

  const occObj = OCCASIONS.find((o) => o.id === selectedOccasion);
  const heading = document.getElementById('shop-main-heading');
  if (heading) {
    heading.textContent = searchKeyword
      ? `Search Results for "${searchKeyword}"`
      : occObj
      ? `${occObj.name} Gift Boxes`
      : 'All Ready-Made Gift Boxes';
  }

  const clearBtn = document.getElementById('clear-all-filters-btn');
  if (clearBtn) {
    const hasFilters =
      selectedOccasion !== 'all' ||
      selectedHolidaySub !== 'all' ||
      selectedPrices.size > 0 ||
      selectedBoxes.size > 0 ||
      Boolean(searchKeyword);
    clearBtn.style.display = hasFilters ? 'inline-block' : 'none';
  }

  let filtered = READY_MADE_SKUS.filter((sku) => {
    if (selectedOccasion !== 'all' && sku.occasion !== selectedOccasion) {
      // Allow cross-matched holiday subtag items if browsing Holidays with Valentine/Women's/Men's
      if (!(selectedOccasion === 'holidays' && selectedHolidaySub !== 'all' && sku.holidaySubtags.includes(selectedHolidaySub))) {
        return false;
      }
    }
    if (selectedHolidaySub !== 'all' && !sku.holidaySubtags.includes(selectedHolidaySub)) {
      return false;
    }
    if (selectedBoxes.size > 0 && !selectedBoxes.has(sku.size)) {
      return false;
    }
    if (!matchesPriceBuckets(sku.price)) {
      return false;
    }
    if (searchKeyword) {
      const kw = searchKeyword.toLowerCase();
      const match =
        sku.name.toLowerCase().includes(kw) ||
        sku.occasionLabel.toLowerCase().includes(kw) ||
        sku.itemsIncluded.some((i) => i.toLowerCase().includes(kw));
      if (!match) return false;
    }
    return true;
  });

  filtered = sortSkus(filtered);

  const summaryEl = document.getElementById('shop-result-summary');
  if (summaryEl) {
    summaryEl.textContent = `Showing ${filtered.length} ready-made gift ${filtered.length === 1 ? 'box' : 'boxes'}`;
  }

  const grid = document.getElementById('shop-products-grid');
  if (!grid) return;

  if (!filtered.length) {
    const onlyAbove900 = selectedPrices.size === 1 && selectedPrices.has('above900');
    grid.innerHTML = `
      <div style="grid-column: 1 / -1; background:var(--bg-surface); border:1px solid var(--border-subtle); border-radius:var(--radius-md); padding:2.75rem 1.5rem; text-align:center;">
        <h3 style="font-family:var(--font-display); font-size:1.6rem; margin-bottom:0.4rem;">
          ${onlyAbove900 ? 'No Ready-Made Gift Boxes Above 900,000đ' : 'No Gift Boxes Match Your Current Filters'}
        </h3>
        <p style="font-size:var(--text-sm); color:var(--text-secondary); max-width:480px; margin:0 auto 1.25rem;">
          ${
            onlyAbove900
              ? 'Looking for a luxury gift above 900,000đ? Create a bespoke 5–8 item Grand Gift Box in The Gift Studio!'
              : 'Try adjusting your Price or Box Size selections, or create your own combination in The Gift Studio.'
          }
        </p>
        <div style="display:flex; gap:0.65rem; justify-content:center;">
          <a href="./gift-studio.html?box=grand" class="btn btn-primary btn-sm">Build in Gift Studio →</a>
          <button type="button" class="btn btn-secondary btn-sm" id="empty-reset-btn">Clear Filters</button>
        </div>
      </div>
    `;
    document.getElementById('empty-reset-btn')?.addEventListener('click', resetAllFilters);
    return;
  }

  grid.innerHTML = filtered
    .map(
      (sku) => `
      <article class="product-card">
        <a href="./product.html?id=${encodeURIComponent(sku.id)}" class="product-card-img-wrap">
          <div class="product-card-badge-slot">
            ${
              sku.badge
                ? `<span class="badge ${sku.badge === 'Sale' ? 'badge-sale' : sku.badge === 'New' ? 'badge-new' : 'badge-bestseller'}">${escapeHtml(sku.badge)}</span>`
                : ''
            }
          </div>
          <img src="${escapeHtml(sku.images[0])}" alt="${escapeHtml(sku.name)} — ${escapeHtml(sku.sizeLabel)}" loading="lazy" />
        </a>
        <div class="product-card-body">
          <span class="product-card-kicker">${escapeHtml(sku.occasionLabel)} • ${escapeHtml(sku.sizeLabel)}</span>
          <h2 class="product-card-title">
            <a href="./product.html?id=${encodeURIComponent(sku.id)}">${escapeHtml(sku.name)}</a>
          </h2>
          <p class="product-card-items">${escapeHtml(sku.itemsIncluded.join(', '))}</p>
          <div class="product-card-price">${formatVND(sku.price)}</div>
          <div class="product-card-actions">
            <button type="button" class="btn btn-primary btn-sm" data-buy-now="${escapeHtml(sku.id)}">Buy Now</button>
            <button type="button" class="btn btn-secondary btn-sm" data-add-cart="${escapeHtml(sku.id)}" data-img="${escapeHtml(sku.images[0])}">Add to Cart</button>
          </div>
        </div>
      </article>
    `
    )
    .join('');
}

function resetAllFilters() {
  selectedOccasion = 'all';
  selectedHolidaySub = 'all';
  searchKeyword = '';
  selectedPrices.clear();
  selectedBoxes.clear();
  document.querySelectorAll('input[name="price_bucket"], input[name="box_size"]').forEach((cb) => {
    cb.checked = false;
  });
  if (headerSearchInput) headerSearchInput.value = '';
  window.history.replaceState({}, '', './shop.html');
  renderShop();
}

// Collapsible Filter Accordions (Price & Box must click dropdown chevron to show options)
function setupAccordion(groupId, btnId) {
  const group = document.getElementById(groupId);
  const btn = document.getElementById(btnId);
  btn?.addEventListener('click', () => {
    const isCollapsed = group.classList.toggle('collapsed');
    btn.setAttribute('aria-expanded', String(!isCollapsed));
  });
}
setupAccordion('filter-group-price', 'toggle-price-filter-btn');
setupAccordion('filter-group-box', 'toggle-box-filter-btn');

document.querySelectorAll('[data-occ-btn]').forEach((btn) => {
  btn.addEventListener('click', () => {
    selectedOccasion = btn.dataset.occBtn;
    selectedHolidaySub = 'all';
    searchKeyword = '';
    const url = selectedOccasion === 'all' ? './shop.html' : `./shop.html?occasion=${encodeURIComponent(selectedOccasion)}`;
    window.history.replaceState({}, '', url);
    renderShop();
  });
});

document.getElementById('holiday-subtags-bar')?.addEventListener('click', (e) => {
  const pill = e.target.closest('[data-subtag]');
  if (!pill) return;
  selectedHolidaySub = pill.dataset.subtag;
  renderShop();
});

document.querySelectorAll('input[name="price_bucket"]').forEach((cb) => {
  cb.addEventListener('change', () => {
    if (cb.checked) selectedPrices.add(cb.value);
    else selectedPrices.delete(cb.value);
    renderShop();
  });
});

document.querySelectorAll('input[name="box_size"]').forEach((cb) => {
  cb.addEventListener('change', () => {
    if (cb.checked) selectedBoxes.add(cb.value);
    else selectedBoxes.delete(cb.value);
    renderShop();
  });
});

document.getElementById('shop-sort-select')?.addEventListener('change', (e) => {
  currentSort = e.target.value;
  renderShop();
});

document.getElementById('clear-all-filters-btn')?.addEventListener('click', resetAllFilters);

document.getElementById('shop-products-grid')?.addEventListener('click', (e) => {
  const buyBtn = e.target.closest('[data-buy-now]');
  if (buyBtn) {
    addReadyMadeToCart({ skuId: buyBtn.dataset.buyNow, quantity: 1 });
    window.location.href = './checkout.html';
    return;
  }
  const addBtn = e.target.closest('[data-add-cart]');
  if (addBtn) {
    addReadyMadeToCart({ skuId: addBtn.dataset.addCart, quantity: 1 });
    triggerFlyToCart(addBtn, addBtn.dataset.img);
    showToast('Added gift box to your cart!');
  }
});

renderShop();
