/* ==========================================================================
   CHERIÉ BOX V2 — The Gift Studio Controller (Wireframe Views 4 & 5)
   - View 4: Step 1 Choose Box Type (Petite 1–4 @ 45k vs Grand 5–8 @ 65k)
   - View 5: Everyday Picks (5 sub-pills) vs Seasonal Picks (flat grid),
             Right Sticky 'Your Gift Box' live item tray + Box Lid engraving
             (Free in Studio) + real-time increasing total price.
   ========================================================================== */

import {
  BOX_TYPES,
  EVERYDAY_CATEGORIES,
  EVERYDAY_PICKS,
  SEASONAL_PICKS,
  STUDIO_ITEMS_BY_ID,
  formatVND,
  calculateCustomBoxTotal
} from '../data/catalog.js';
import { addCustomStudioBoxToCart, escapeHtml } from '../core/store.js';
import { initLayout, showToast } from '../components/layout.js';
import { triggerFlyToCart } from '../components/fly-to-cart.js';

initLayout('studio');

const params = new URLSearchParams(window.location.search);
const preselectedBox = params.get('box');

let currentView = preselectedBox === 'petite' || preselectedBox === 'grand' ? 'customize' : 'choose-box';
let activeStepNum = currentView === 'choose-box' ? 1 : 2;
let selectedBoxSize = preselectedBox === 'grand' ? 'grand' : 'petite';
let activeTabGroup = 'everyday'; // 'everyday' | 'seasonal'
let activeEverydaySub = 'all';
let previewMode = 'box'; // 'box' | 'lid'
let selectedItemsMap = {}; // { [itemId]: qty }
let lidNameText = '';
let cardNoteText = '';

function renderStudio() {
  document.querySelectorAll('[data-studio-stage]').forEach((pill) => {
    const stageNum = Number(pill.dataset.studioStage);
    pill.classList.toggle('active', stageNum === activeStepNum);
  });

  const mount = document.getElementById('gift-studio-mount');
  if (!mount) return;

  if (currentView === 'choose-box') {
    renderChooseBoxStage(mount);
  } else {
    renderCustomizeWorkspace(mount);
  }
}

function renderChooseBoxStage(mount) {
  mount.innerHTML = `
    <div class="box-choice-grid">
      ${Object.values(BOX_TYPES)
        .map(
          (b) => `
          <button type="button" class="box-size-card ${selectedBoxSize === b.id ? 'selected' : ''}" data-choose-box="${escapeHtml(b.id)}">
            <img src="${escapeHtml(b.image)}" alt="${escapeHtml(b.name)} Gift Box" />
            <div class="box-size-card-body">
              <div style="display:flex; justify-content:space-between; align-items:baseline; margin-bottom:0.35rem;">
                <h2 style="font-family:var(--font-display); font-size:1.85rem;">${escapeHtml(b.name)} (${escapeHtml(b.capacityLabel)})</h2>
                <strong style="font-size:1.2rem; color:var(--brand-primary);">${formatVND(b.basePrice)}</strong>
              </div>
              <p style="font-size:var(--text-sm); color:var(--text-secondary); margin-bottom:1rem;">${escapeHtml(b.description)}</p>
              <span class="btn btn-primary btn-sm">Select ${escapeHtml(b.name)} Box →</span>
            </div>
          </button>
        `
        )
        .join('')}
    </div>
  `;

  mount.querySelectorAll('[data-choose-box]').forEach((card) => {
    card.addEventListener('click', () => {
      selectedBoxSize = card.dataset.chooseBox;
      currentView = 'customize';
      activeStepNum = 2;
      renderStudio();
    });
  });
}

function renderCustomizeWorkspace(mount) {
  const calc = calculateCustomBoxTotal(selectedBoxSize, selectedItemsMap);
  const box = calc.box;

  const catalogItems =
    activeTabGroup === 'seasonal'
      ? SEASONAL_PICKS
      : activeEverydaySub === 'all'
      ? EVERYDAY_PICKS
      : EVERYDAY_PICKS.filter((i) => i.category === activeEverydaySub);

  const chosenEntries = Object.entries(selectedItemsMap)
    .filter(([, q]) => q > 0)
    .map(([id, q]) => ({ ...STUDIO_ITEMS_BY_ID[id], qty: q }));

  const meetsCapacity = calc.itemCount >= box.minItems && calc.itemCount <= box.maxItems;

  mount.innerHTML = `
    <div class="studio-workspace-grid">
      <!-- Left Column: Everyday Picks (with 5 category pills) vs Seasonal Picks (flat grid) -->
      <div>
        <div class="studio-group-tabs">
          <button type="button" class="studio-group-btn ${activeTabGroup === 'everyday' ? 'active' : ''}" id="tab-everyday-btn">
            🎁 Everyday Picks
          </button>
          <button type="button" class="studio-group-btn ${activeTabGroup === 'seasonal' ? 'active' : ''}" id="tab-seasonal-btn">
            ☆ Seasonal Picks
          </button>
        </div>

        ${
          activeTabGroup === 'everyday'
            ? `<div class="subtag-pills-row" id="studio-everyday-pills">
                ${EVERYDAY_CATEGORIES.map(
                  (c) => `
                    <button type="button" class="pill-chip ${activeEverydaySub === c.id ? 'active' : ''}" data-ep-cat="${escapeHtml(c.id)}">
                      ${escapeHtml(c.label)}
                    </button>
                  `
                ).join('')}
              </div>`
            : `<p style="font-size:var(--text-xs); color:var(--text-secondary);">Christmas Seasonal Collection — Select festive items directly to add into your gift box.</p>`
        }

        <div class="studio-items-grid">
          ${catalogItems
            .map((item) => {
              const qty = selectedItemsMap[item.id] || 0;
              return `
                <article class="studio-item-tile ${qty > 0 ? 'in-box' : ''}">
                  <div class="studio-item-img-box">
                    <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" loading="lazy" />
                    <button type="button" class="tile-corner-btn minus" data-item-dec="${escapeHtml(item.id)}" aria-label="Remove one ${escapeHtml(item.name)}" ${qty === 0 ? 'disabled' : ''}>−</button>
                    <button type="button" class="tile-corner-btn plus" data-item-inc="${escapeHtml(item.id)}" aria-label="Add one ${escapeHtml(item.name)}">+</button>
                    ${qty > 0 ? `<span class="tile-qty-pill">×${qty}</span>` : ''}
                  </div>
                  <div class="studio-item-meta">
                    <strong>${escapeHtml(item.name)}</strong>
                    <span>${formatVND(item.price)}</span>
                  </div>
                </article>
              `;
            })
            .join('')}
        </div>
      </div>

      <!-- Right Sticky Column: Your Gift Box Live Preview + Lid Engraving + Real-time Price -->
      <aside class="your-gift-box-panel">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.75rem;">
          <h2 style="font-family:var(--font-display); font-size:1.55rem;">Your Gift Box</h2>
          <div style="display:flex; gap:0.35rem;">
            <button type="button" class="pill-chip ${selectedBoxSize === 'petite' ? 'active' : ''}" data-switch-size="petite">Petite</button>
            <button type="button" class="pill-chip ${selectedBoxSize === 'grand' ? 'active' : ''}" data-switch-size="grand">Grand</button>
          </div>
        </div>

        <!-- Visual Preview Box + Box Lid Toggle -->
        <div class="dual-stage-card" style="margin-bottom:1rem;">
          <div class="dual-stage-viewport" style="aspect-ratio:4/3;">
            ${
              previewMode === 'box'
                ? chosenEntries.length === 0
                  ? `<div style="text-align:center; padding:1.5rem; color:var(--text-muted); font-size:var(--text-xs);">
                      Tap <strong>+</strong> on any item on the left to place it inside your ${escapeHtml(box.name)} box (${escapeHtml(box.capacityLabel)}).
                    </div>`
                  : `<div class="open-box-interior-tray">
                      ${chosenEntries
                        .map(
                          (en) => `
                          <div class="tray-mini-item" title="${escapeHtml(en.name)} ×${en.qty}">
                            <img src="${escapeHtml(en.image)}" alt="${escapeHtml(en.name)}" />
                            <span class="tray-mini-qty">×${en.qty}</span>
                            <span class="tray-mini-name">${escapeHtml(en.name)}</span>
                          </div>
                        `
                        )
                        .join('')}
                    </div>`
                : `<div class="signature-lid-canvas" style="width:86%; height:86%; padding:1rem;">
                    <div class="lid-burgundy-ribbon-h"></div>
                    <div class="lid-burgundy-bow">
                      <img src="./assets/images/logo-cherie-monogram-light.png" alt="Cherié Monogram" style="width:22px; height:22px; object-fit:contain;" />
                    </div>
                    <img src="./assets/images/logo-cherie-box.png" alt="Cherié BOX" class="lid-brand-logo" />
                    <div class="lid-engraved-name" id="studio-live-lid-name">
                      ${escapeHtml(lidNameText.trim() || 'Recipient Name')}
                    </div>
                  </div>`
            }
          </div>
          <div class="dual-stage-tabs">
            <button type="button" class="dual-tab-btn ${previewMode === 'box' ? 'active' : ''}" id="studio-preview-box-btn">Box (${calc.itemCount}/${box.maxItems})</button>
            <button type="button" class="dual-tab-btn ${previewMode === 'lid' ? 'active' : ''}" id="studio-preview-lid-btn">Box Lid</button>
          </div>
        </div>

        <!-- Order Summary & Real-Time Price Breakdown -->
        <div style="font-size:var(--text-xs); border-bottom:1px solid var(--border-subtle); padding-bottom:0.75rem; margin-bottom:0.85rem;">
          <strong style="display:block; font-size:var(--text-sm); margin-bottom:0.4rem;">Order Summary</strong>
          <div class="field-row-between">
            <span>Gift Box — ${escapeHtml(box.name)} (${escapeHtml(box.capacityLabel)})</span>
            <strong>${formatVND(calc.baseBoxPrice)}</strong>
          </div>
          <div class="field-row-between" style="margin-bottom:0;">
            <span>Selected Items (${calc.itemCount})</span>
            <strong>${formatVND(calc.itemsSubtotal)}</strong>
          </div>
          ${
            !meetsCapacity
              ? `<p style="color:var(--brand-primary); font-weight:600; margin-top:0.4rem;">
                  Please select ${box.minItems} to ${box.maxItems} items for the ${escapeHtml(box.name)} box.
                </p>`
              : `<p style="color:var(--brand-sage); font-weight:600; margin-top:0.4rem;">✓ Box capacity ready (${calc.itemCount}/${box.maxItems} items)</p>`
          }
        </div>

        <!-- Personalization Inputs (Both Free in The Gift Studio) -->
        <div class="form-group">
          <div class="field-row-between">
            <label for="studio-lid-input">Name on Gift Box</label>
            <span style="color:var(--brand-sage); font-weight:700;">Free</span>
          </div>
          <input
            type="text"
            id="studio-lid-input"
            class="form-control"
            maxlength="30"
            placeholder="Type here to preview on Box Lid..."
            value="${escapeHtml(lidNameText)}"
          />
        </div>

        <div class="form-group">
          <div class="field-row-between">
            <label for="studio-card-input">Note on Greeting Card</label>
            <span style="color:var(--brand-sage); font-weight:700;">Free</span>
          </div>
          <textarea
            id="studio-card-input"
            class="form-control"
            style="min-height:64px;"
            maxlength="180"
            placeholder="Type here..."
          >${escapeHtml(cardNoteText)}</textarea>
        </div>

        <div style="display:flex; justify-content:space-between; align-items:baseline; padding-top:0.65rem; border-top:2px solid var(--border-subtle); margin-bottom:0.9rem;">
          <strong style="font-size:1.1rem;">Total</strong>
          <strong style="font-size:1.45rem; color:var(--brand-primary);" id="studio-total-display">${formatVND(calc.total)}</strong>
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:0.6rem;">
          <button type="button" class="btn btn-primary" id="studio-buy-btn" ${!meetsCapacity ? 'disabled' : ''}>Buy Now</button>
          <button type="button" class="btn btn-secondary" id="studio-add-btn" ${!meetsCapacity ? 'disabled' : ''}>Add to Cart</button>
        </div>
      </aside>
    </div>
  `;

  bindWorkspaceEvents(calc);
}

function bindWorkspaceEvents(calc) {
  document.getElementById('tab-everyday-btn')?.addEventListener('click', () => {
    activeTabGroup = 'everyday';
    renderStudio();
  });
  document.getElementById('tab-seasonal-btn')?.addEventListener('click', () => {
    activeTabGroup = 'seasonal';
    renderStudio();
  });

  document.querySelectorAll('[data-ep-cat]').forEach((pill) => {
    pill.addEventListener('click', () => {
      activeEverydaySub = pill.dataset.epCat;
      renderStudio();
    });
  });

  document.querySelectorAll('[data-switch-size]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetSize = btn.dataset.switchSize;
      if (targetSize === 'petite' && calc.itemCount > BOX_TYPES.petite.maxItems) {
        showToast('Petite holds up to 4 items. Remove extra items first to switch to Petite.');
        return;
      }
      selectedBoxSize = targetSize;
      renderStudio();
    });
  });

  document.querySelectorAll('[data-item-inc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.itemInc;
      const currentTotalCount = calculateCustomBoxTotal(selectedBoxSize, selectedItemsMap).itemCount;

      if (selectedBoxSize === 'petite' && currentTotalCount >= BOX_TYPES.petite.maxItems) {
        selectedBoxSize = 'grand';
        showToast('Upgraded to Grand Box (5–8 items) to fit more gifts!');
      } else if (selectedBoxSize === 'grand' && currentTotalCount >= BOX_TYPES.grand.maxItems) {
        showToast('Grand Box holds a maximum of 8 items.');
        return;
      }

      selectedItemsMap[id] = (selectedItemsMap[id] || 0) + 1;
      previewMode = 'box';
      activeStepNum = 2;
      renderStudio();
    });
  });

  document.querySelectorAll('[data-item-dec]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.itemDec;
      if (!selectedItemsMap[id]) return;
      selectedItemsMap[id] -= 1;
      if (selectedItemsMap[id] <= 0) delete selectedItemsMap[id];
      renderStudio();
    });
  });

  document.getElementById('studio-preview-box-btn')?.addEventListener('click', () => {
    previewMode = 'box';
    activeStepNum = 4;
    renderStudio();
  });
  document.getElementById('studio-preview-lid-btn')?.addEventListener('click', () => {
    previewMode = 'lid';
    activeStepNum = 3;
    renderStudio();
  });

  const lidInput = document.getElementById('studio-lid-input');
  lidInput?.addEventListener('input', (e) => {
    const wasEmpty = lidNameText.trim().length === 0;
    lidNameText = e.target.value;
    activeStepNum = 3;
    if (previewMode !== 'lid' && wasEmpty && lidNameText.trim().length > 0) {
      previewMode = 'lid';
      renderStudio();
      const refocused = document.getElementById('studio-lid-input');
      if (refocused) {
        refocused.focus();
        refocused.setSelectionRange(lidNameText.length, lidNameText.length);
      }
      return;
    }
    const lidPreview = document.getElementById('studio-live-lid-name');
    if (lidPreview) lidPreview.textContent = lidNameText.trim() || 'Recipient Name';
  });

  document.getElementById('studio-card-input')?.addEventListener('input', (e) => {
    cardNoteText = e.target.value;
    activeStepNum = 3;
  });

  document.getElementById('studio-buy-btn')?.addEventListener('click', () => {
    try {
      addCustomStudioBoxToCart({
        boxSizeId: selectedBoxSize,
        itemsMap: selectedItemsMap,
        lidName: lidNameText,
        cardNote: cardNoteText
      });
      window.location.href = './checkout.html';
    } catch (err) {
      showToast(err.message);
    }
  });

  document.getElementById('studio-add-btn')?.addEventListener('click', (e) => {
    try {
      const firstId = Object.keys(selectedItemsMap)[0];
      const thumb = STUDIO_ITEMS_BY_ID[firstId]?.image || BOX_TYPES[selectedBoxSize].image;
      addCustomStudioBoxToCart({
        boxSizeId: selectedBoxSize,
        itemsMap: selectedItemsMap,
        lidName: lidNameText,
        cardNote: cardNoteText
      });
      triggerFlyToCart(e.currentTarget, thumb);
      showToast('Your custom Gift Studio box is now in your cart!');
    } catch (err) {
      showToast(err.message);
    }
  });
}

// Top 4-Stage Stepper Navigation
document.querySelectorAll('[data-studio-stage]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const stage = Number(btn.dataset.studioStage);
    activeStepNum = stage;
    if (stage === 1) {
      currentView = 'choose-box';
    } else {
      currentView = 'customize';
      if (stage === 3) previewMode = 'lid';
      if (stage === 4) previewMode = 'box';
    }
    renderStudio();
  });
});

renderStudio();
