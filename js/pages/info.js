/* ==========================================================================
   CHERIÉ BOX — Info Pages Controller (5 exact sections from Wireframe I)
   ========================================================================== */

import { INFO_PAGES } from '../data/seed-data.js';
import { initSharedLayout } from '../components/layout.js';
import { escapeHtml } from '../components/product-card.js';

initSharedLayout('info');

const params = new URLSearchParams(window.location.search);
let currentKey = params.get('page') || 'order-guide';
if (!INFO_PAGES[currentKey]) currentKey = 'order-guide';

function renderInfoPage() {
  const data = INFO_PAGES[currentKey];
  document.title = `${data.title} | CHERIÉ BOX`;

  document.getElementById('info-hero-title').textContent = data.title;
  document.getElementById('info-hero-subtitle').textContent = data.subtitle;

  document.querySelectorAll('[data-info-key]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.infoKey === currentKey);
  });

  document.getElementById('info-article-mount').innerHTML = `
    <h2>${escapeHtml(data.title)}</h2>
    ${data.html}
  `;
}

document.querySelectorAll('[data-info-key]').forEach((btn) => {
  btn.addEventListener('click', () => {
    currentKey = btn.dataset.infoKey;
    window.history.replaceState({}, '', `./info.html?page=${encodeURIComponent(currentKey)}`);
    renderInfoPage();
  });
});

renderInfoPage();
