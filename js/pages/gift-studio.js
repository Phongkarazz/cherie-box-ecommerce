/* ==========================================================================
   CHERIÉ BOX V2.5 — The Gift Studio Controller (Interactive 3D Edition)
   - View 4: Step 1 Choose Box Type (Petite 1–4 @ 45k vs Grand 5–8 @ 65k)
   - View 5: Everyday Picks (5 sub-pills) vs Seasonal Picks (flat grid),
             Right 'Your Gift Box' Interactive 360° 3D Gift Box Stage
             (Warm Ivory Box + Blush-Pink Crinkle Paper + Real-Time 3D Items +
             Custom Matching 3D Lid with Cindy Chen 'Allison' Foil Engraving)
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
import { createGiftBox3DStage } from '../components/gift-box-3d.js';

initLayout('studio');

const params = new URLSearchParams(window.location.search);
const preselectedBox = params.get('box');

let currentView = preselectedBox === 'petite' || preselectedBox === 'grand' ? 'customize' : 'choose-box';
let activeStepNum = currentView === 'choose-box' ? 1 : 2;
let selectedBoxSize = preselectedBox === 'grand' ? 'grand' : 'petite';
let activeTabGroup = 'everyday'; // 'everyday' | 'seasonal'
let activeEverydaySub = 'all';
let previewMode = 'box'; // 'box' (3D lid open) | 'lid' (3D lid closed on box)
let selectedItemsMap = {}; // { [itemId]: qty }
let lidNameText = '';
let cardNoteText = '';

let studio3D = null;
let webglSupported = true;

function destroyStudio3D() {
  if (studio3D) {
    studio3D.dispose();
    studio3D = null;
  }
}

function updateStepperPills() {
  document.querySelectorAll('[data-studio-stage]').forEach((pill) => {
    const stageNum = Number(pill.dataset.studioStage);
    pill.classList.toggle('active', stageNum === activeStepNum);
  });
}

function renderStudio() {
  updateStepperPills();

  const mount = document.getElementById('gift-studio-mount');
  if (!mount) return;

  if (currentView === 'choose-box') {
    destroyStudio3D();
    renderChooseBoxStage(mount);
  } else {
    ensureCustomizeShellMounted(mount);
    updateCustomizeRegions();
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
      previewMode = 'box';
      renderStudio();
    });
  });
}

/* Mount the persistent 2-column workspace ONCE so the 3D WebGL canvas & camera angle
   are NEVER destroyed when adding/removing items or typing personalization! */
function ensureCustomizeShellMounted(mount) {
  if (document.getElementById('studio-workspace-root')) return;

  mount.innerHTML = `
    <div class="studio-workspace-grid" id="studio-workspace-root">
      <!-- Left Column: Everyday Picks (with 5 category pills) vs Seasonal Picks (flat grid) -->
      <div id="studio-left-catalog-region"></div>

      <!-- Right Column: Your Gift Box Live 360° 3D Stage + Lid Engraving + Real-Time Total -->
      <aside class="your-gift-box-panel">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.75rem;">
          <h2 style="font-family:var(--font-display); font-size:1.55rem;">Your Gift Box</h2>
          <div style="display:flex; gap:0.35rem;" id="studio-size-toggle-group">
            <button type="button" class="pill-chip" data-switch-size="petite">Petite</button>
            <button type="button" class="pill-chip" data-switch-size="grand">Grand</button>
          </div>
        </div>

        <!-- Interactive 360° 3D Gift Box & Matching 3D Lid Stage -->
        <div class="dual-stage-card" style="margin-bottom:0.85rem;">
          <div class="studio-3d-stage-wrap" id="studio-3d-stage-wrap">
            <div class="studio-3d-hud-top">
              <span class="studio-3d-badge-hint">↻ Drag or touch to rotate 360°</span>
              <div class="studio-3d-hud-actions">
                <button type="button" class="studio-3d-chip-btn" id="studio-3d-lid-toggle-btn">Close Lid</button>
                <button type="button" class="studio-3d-chip-btn" id="studio-3d-reset-btn" title="Reset 3D camera angle">Reset 3D</button>
              </div>
            </div>
            <div class="studio-3d-canvas-host" id="studio-3d-canvas-host" aria-label="Interactive 3D Gift Box Preview"></div>
            <div class="studio-3d-hud-bottom" id="studio-3d-status-caption"></div>
          </div>

          <div class="dual-stage-tabs">
            <button type="button" class="dual-tab-btn" id="studio-preview-box-btn">Box (0/4)</button>
            <button type="button" class="dual-tab-btn" id="studio-preview-lid-btn">Box Lid</button>
          </div>
        </div>

        <!-- Quick Selected Item Pills (1-click remove) -->
        <div class="studio-selected-strip" id="studio-selected-strip"></div>

        <!-- Order Summary & Real-Time Price Breakdown -->
        <div id="studio-order-summary-region" style="font-size:var(--text-xs); border-bottom:1px solid var(--border-subtle); padding-bottom:0.75rem; margin-bottom:0.85rem;"></div>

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
            placeholder="Type recipient name (e.g. Cindy Chen)..."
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
          <strong style="font-size:1.45rem; color:var(--brand-primary);" id="studio-total-display">0đ</strong>
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:0.6rem;">
          <button type="button" class="btn btn-primary" id="studio-buy-btn">Buy Now</button>
          <button type="button" class="btn btn-secondary" id="studio-add-btn">Add to Cart</button>
        </div>
      </aside>
    </div>
  `;

  // Initialize Three.js 3D Stage (with graceful fallback if WebGL is unavailable)
  const canvasHost = document.getElementById('studio-3d-canvas-host');
  if (canvasHost) {
    try {
      studio3D = createGiftBox3DStage(canvasHost, {
        boxSize: selectedBoxSize,
        itemsMap: selectedItemsMap,
        lidName: lidNameText,
        lidClosed: previewMode === 'lid',
        catalogById: STUDIO_ITEMS_BY_ID
      });
      webglSupported = true;
    } catch (err) {
      console.warn('[Cherié Studio 3D] Falling back to 2D preview:', err);
      webglSupported = false;
    }
  }

  bindPersistentShellEvents();
}

function renderLeftCatalogRegion() {
  const leftEl = document.getElementById('studio-left-catalog-region');
  if (!leftEl) return;

  const catalogItems =
    activeTabGroup === 'seasonal'
      ? SEASONAL_PICKS
      : activeEverydaySub === 'all'
      ? EVERYDAY_PICKS
      : EVERYDAY_PICKS.filter((i) => i.category === activeEverydaySub);

  leftEl.innerHTML = `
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
        : `<p style="font-size:var(--text-xs); color:var(--text-secondary);">Christmas Seasonal Collection — Select festive items directly to place inside your 3D gift box.</p>`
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
  `;

  leftEl.querySelector('#tab-everyday-btn')?.addEventListener('click', () => {
    activeTabGroup = 'everyday';
    renderLeftCatalogRegion();
  });
  leftEl.querySelector('#tab-seasonal-btn')?.addEventListener('click', () => {
    activeTabGroup = 'seasonal';
    renderLeftCatalogRegion();
  });

  leftEl.querySelectorAll('[data-ep-cat]').forEach((pill) => {
    pill.addEventListener('click', () => {
      activeEverydaySub = pill.dataset.epCat;
      renderLeftCatalogRegion();
    });
  });

  leftEl.querySelectorAll('[data-item-inc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.itemInc;
      const currentTotalCount = calculateCustomBoxTotal(selectedBoxSize, selectedItemsMap).itemCount;

      if (selectedBoxSize === 'petite' && currentTotalCount >= BOX_TYPES.petite.maxItems) {
        selectedBoxSize = 'grand';
        showToast('Upgraded to larger Grand 3D Box (5–8 items) to fit more gifts!');
      } else if (selectedBoxSize === 'grand' && currentTotalCount >= BOX_TYPES.grand.maxItems) {
        showToast('Grand Box holds a maximum of 8 items.');
        return;
      }

      selectedItemsMap[id] = (selectedItemsMap[id] || 0) + 1;
      previewMode = 'box';
      activeStepNum = 2;
      updateStepperPills();
      updateCustomizeRegions();
    });
  });

  leftEl.querySelectorAll('[data-item-dec]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.itemDec;
      if (!selectedItemsMap[id]) return;
      selectedItemsMap[id] -= 1;
      if (selectedItemsMap[id] <= 0) delete selectedItemsMap[id];
      updateCustomizeRegions();
    });
  });
}

function updateRightPanelSummaryAnd3D() {
  const calc = calculateCustomBoxTotal(selectedBoxSize, selectedItemsMap);
  const box = calc.box;
  const meetsCapacity = calc.itemCount >= box.minItems && calc.itemCount <= box.maxItems;

  // Toggle Petite / Grand pills
  document.querySelectorAll('[data-switch-size]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.switchSize === selectedBoxSize);
  });

  // Sync 3D Gift Box Stage without resetting user's rotation angle!
  if (studio3D && webglSupported) {
    studio3D.setBoxSize(selectedBoxSize, selectedItemsMap);
    studio3D.setEngravedName(lidNameText);
    studio3D.setLidClosed(previewMode === 'lid');
  } else {
    // Clean 2D fallback if WebGL is unavailable
    const host = document.getElementById('studio-3d-canvas-host');
    if (host) {
      host.innerHTML =
        previewMode === 'lid'
          ? `<div style="width:100%;height:100%;display:grid;place-items:center;">
               <div class="signature-lid-canvas" style="width:82%; height:78%; padding:1rem;">
                 <div class="lid-burgundy-ribbon-h"></div>
                 <div class="lid-engraved-name">${escapeHtml(lidNameText.trim() || 'Your Engraved Name')}</div>
               </div>
             </div>`
          : `<div style="width:100%;height:100%;display:grid;place-items:center;padding:1.5rem;text-align:center;font-size:var(--text-xs);color:var(--text-secondary);">
               ${calc.itemCount === 0 ? `Empty ${escapeHtml(box.name)} Box with blush-pink crinkle paper — tap + to add items.` : `${calc.itemCount} item(s) inside your ${escapeHtml(box.name)} box.`}
             </div>`;
    }
  }

  // Update HUD & bottom status caption
  const lidToggleBtn = document.getElementById('studio-3d-lid-toggle-btn');
  if (lidToggleBtn) {
    lidToggleBtn.textContent = previewMode === 'lid' ? 'Open Lid' : 'Close Lid';
    lidToggleBtn.classList.toggle('active', previewMode === 'lid');
  }

  const captionEl = document.getElementById('studio-3d-status-caption');
  if (captionEl) {
    if (previewMode === 'lid') {
      captionEl.textContent = lidNameText.trim()
        ? `Matching ${box.name} 3D Lid • Engraved "${lidNameText.trim()}"`
        : `Matching ${box.name} 3D Lid • Type below to engrave live`;
    } else if (calc.itemCount === 0) {
      captionEl.textContent = `Empty ${box.name} 3D Box (${box.capacityLabel}) • Tap + on items to add`;
    } else {
      captionEl.textContent = `${box.name} 3D Box • ${calc.itemCount}/${box.maxItems} items placed inside`;
    }
  }

  // Dual Tabs [Box (count/max) | Box Lid]
  const boxTabBtn = document.getElementById('studio-preview-box-btn');
  const lidTabBtn = document.getElementById('studio-preview-lid-btn');
  if (boxTabBtn) {
    boxTabBtn.textContent = `Box (${calc.itemCount}/${box.maxItems})`;
    boxTabBtn.classList.toggle('active', previewMode === 'box');
  }
  if (lidTabBtn) {
    lidTabBtn.classList.toggle('active', previewMode === 'lid');
  }

  // Selected Item Quick Pills
  const stripEl = document.getElementById('studio-selected-strip');
  if (stripEl) {
    const chosenEntries = Object.entries(selectedItemsMap)
      .filter(([, q]) => q > 0)
      .map(([id, q]) => ({ ...STUDIO_ITEMS_BY_ID[id], qty: q }));

    if (!chosenEntries.length) {
      stripEl.innerHTML = '';
    } else {
      stripEl.innerHTML = chosenEntries
        .map(
          (en) => `
          <span class="studio-selected-pill">
            <img src="${escapeHtml(en.image)}" alt="${escapeHtml(en.name)}" />
            <span>${escapeHtml(en.name)} ×${en.qty}</span>
            <button type="button" data-pill-remove="${escapeHtml(en.id)}" title="Remove one ${escapeHtml(en.name)}" aria-label="Remove one ${escapeHtml(en.name)}">−</button>
          </span>
        `
        )
        .join('');

      stripEl.querySelectorAll('[data-pill-remove]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.pillRemove;
          if (!selectedItemsMap[id]) return;
          selectedItemsMap[id] -= 1;
          if (selectedItemsMap[id] <= 0) delete selectedItemsMap[id];
          updateCustomizeRegions();
        });
      });
    }
  }

  // Order Summary Region
  const summaryEl = document.getElementById('studio-order-summary-region');
  if (summaryEl) {
    summaryEl.innerHTML = `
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
    `;
  }

  const totalEl = document.getElementById('studio-total-display');
  if (totalEl) totalEl.textContent = formatVND(calc.total);

  const buyBtn = document.getElementById('studio-buy-btn');
  const addBtn = document.getElementById('studio-add-btn');
  if (buyBtn) buyBtn.disabled = !meetsCapacity;
  if (addBtn) addBtn.disabled = !meetsCapacity;
}

function updateCustomizeRegions() {
  renderLeftCatalogRegion();
  updateRightPanelSummaryAnd3D();
}

function bindPersistentShellEvents() {
  document.querySelectorAll('[data-switch-size]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetSize = btn.dataset.switchSize;
      const calc = calculateCustomBoxTotal(selectedBoxSize, selectedItemsMap);
      if (targetSize === 'petite' && calc.itemCount > BOX_TYPES.petite.maxItems) {
        showToast('Petite holds up to 4 items. Remove extra items first to switch to Petite.');
        return;
      }
      selectedBoxSize = targetSize;
      updateRightPanelSummaryAnd3D();
    });
  });

  document.getElementById('studio-3d-lid-toggle-btn')?.addEventListener('click', () => {
    previewMode = previewMode === 'lid' ? 'box' : 'lid';
    activeStepNum = previewMode === 'lid' ? 3 : 4;
    updateStepperPills();
    updateRightPanelSummaryAnd3D();
  });

  document.getElementById('studio-3d-reset-btn')?.addEventListener('click', () => {
    studio3D?.resetCamera();
  });

  document.getElementById('studio-preview-box-btn')?.addEventListener('click', () => {
    previewMode = 'box';
    activeStepNum = 4;
    updateStepperPills();
    updateRightPanelSummaryAnd3D();
  });

  document.getElementById('studio-preview-lid-btn')?.addEventListener('click', () => {
    previewMode = 'lid';
    activeStepNum = 3;
    updateStepperPills();
    updateRightPanelSummaryAnd3D();
  });

  const lidInput = document.getElementById('studio-lid-input');
  lidInput?.addEventListener('input', (e) => {
    lidNameText = e.target.value;
    activeStepNum = 3;
    if (lidNameText.trim().length > 0 && previewMode !== 'lid') {
      previewMode = 'lid';
    }
    updateStepperPills();
    updateRightPanelSummaryAnd3D();
  });

  document.getElementById('studio-card-input')?.addEventListener('input', (e) => {
    cardNoteText = e.target.value;
    activeStepNum = 3;
    updateStepperPills();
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
      showToast('Your custom 3D Gift Studio box is now in your cart!');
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
      if (stage === 2 || stage === 4) previewMode = 'box';
    }
    renderStudio();
  });
});

renderStudio();
