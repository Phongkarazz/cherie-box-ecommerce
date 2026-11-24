/* ==========================================================================
   CHERIÉ BOX — Shipping Tracking Controller (Wireframe VI)
   ========================================================================== */

import { getState, formatVND, advanceOrderToDelivered } from '../core/store.js';
import { initSharedLayout, showToast } from '../components/layout.js';
import { escapeHtml } from '../components/product-card.js';

initSharedLayout('');

const params = new URLSearchParams(window.location.search);
let currentQuery = (params.get('code') || '').trim();

function renderTrackingView() {
  const state = getState();
  const quickMount = document.getElementById('tracking-quick-picks');
  const resultMount = document.getElementById('tracking-result-mount');
  const inputEl = document.getElementById('tracking-code-input');

  if (!currentQuery && state.orders.length) {
    currentQuery = state.orders[0].trackingCode;
  }
  if (inputEl) inputEl.value = currentQuery;

  if (quickMount) {
    quickMount.innerHTML =
      `<span style="font-size:var(--text-xs); color:var(--text-secondary);">Đơn hàng của bạn:</span>` +
      state.orders
        .map(
          (o) => `
          <button type="button" class="filter-chip ${o.trackingCode === currentQuery || o.orderId === currentQuery ? 'active' : ''}" data-pick-code="${escapeHtml(o.trackingCode)}">
            ${escapeHtml(o.trackingCode)} (#${escapeHtml(o.orderId)})
          </button>
        `
        )
        .join('');

    quickMount.querySelectorAll('[data-pick-code]').forEach((btn) => {
      btn.addEventListener('click', () => {
        currentQuery = btn.dataset.pickCode;
        window.history.replaceState({}, '', `./tracking.html?code=${encodeURIComponent(currentQuery)}`);
        renderTrackingView();
      });
    });
  }

  const qUpper = currentQuery.toUpperCase();
  const matchedOrder = state.orders.find(
    (o) => o.trackingCode.toUpperCase() === qUpper || o.orderId.toUpperCase() === qUpper
  );

  if (!matchedOrder) {
    resultMount.innerHTML = `
      <div class="tracking-card" style="text-align:center;">
        <h2 style="font-family:var(--font-display); font-size:1.65rem; margin-bottom:0.4rem;">Không tìm thấy mã vận đơn "${escapeHtml(currentQuery)}"</h2>
        <p style="font-size:var(--text-sm); color:var(--text-secondary);">Vui lòng kiểm tra lại mã vận đơn trong chuông thông báo 🔔 hoặc chọn một đơn hàng ở thanh gợi ý phía trên.</p>
      </div>
    `;
    return;
  }

  const isDelivered = matchedOrder.status === 'delivered';
  const steps = [
    { label: '1. Đã xác nhận đơn', state: 'done' },
    { label: '2. Đã khắc Box & viết thiệp', state: 'done' },
    { label: '3. Đã giao ĐVVC (GHN)', state: 'done' },
    { label: '4. Đang giao tới bạn', state: isDelivered ? 'done' : 'current' },
    { label: '5. Giao hàng thành công', state: isDelivered ? 'current' : '' }
  ];

  const logs = isDelivered
    ? [
        { time: 'Hôm nay • Giao thành công', title: 'Kiện quà đã được giao tận tay người nhận', sub: `Người nhận: ${matchedOrder.customer.fullName} — Đồng kiểm nguyên vẹn.` },
        { time: 'Trước đó 2 giờ', title: 'Bưu tá GHN (Trần Quốc Tuấn - 0938.112.445) đang trên đường giao hàng', sub: 'Khu vực phát: Quận Bình Thạnh / Nội thành TP.HCM' },
        { time: 'Trước đó 5 giờ', title: 'Kiện hàng đã đến Bưu cục Phát Quận Bình Thạnh', sub: 'Đã quét mã phân tuyến giao nhanh chống sốc' },
        { time: matchedOrder.createdAt, title: 'Xưởng CHERIÉ BOX đã hoàn thiện khắc tên & bàn giao cho GHN Express', sub: `Mã vận đơn khởi tạo: ${matchedOrder.trackingCode}` }
      ]
    : [
        { time: 'Vừa cập nhật', title: 'Bưu tá GHN (Trần Quốc Tuấn - 0938.112.445) đang vận chuyển kiện quà tới địa chỉ của bạn', sub: `Địa chỉ giao: ${matchedOrder.customer.address}` },
        { time: 'Trước đó 1 giờ', title: 'Kiện hàng đã rời Kho Trung Chuyển TP.HCM', sub: 'Đóng gói thùng chống sốc 3 lớp đạt chuẩn quà tặng dễ vỡ' },
        { time: matchedOrder.createdAt, title: 'Xưởng CHERIÉ BOX đã hoàn thiện khắc tên, viết thiệp & bàn giao cho GHN', sub: `Mã vận đơn: ${matchedOrder.trackingCode}` }
      ];

  resultMount.innerHTML = `
    <div class="tracking-card">
      <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:1rem; padding-bottom:1.25rem; border-bottom:1px solid var(--border-subtle);">
        <div>
          <span class="badge ${isDelivered ? 'badge-new' : 'badge-wholesale'}" style="margin-bottom:0.4rem;">
            ${isDelivered ? '✓ Đã giao hàng thành công' : '🚚 Đang trên đường giao hàng'}
          </span>
          <h2 style="font-family:var(--font-display); font-size:1.75rem;">Mã vận đơn: ${escapeHtml(matchedOrder.trackingCode)}</h2>
          <p style="font-size:var(--text-xs); color:var(--text-secondary);">
            Thuộc đơn hàng <strong>#${escapeHtml(matchedOrder.orderId)}</strong> • Đơn vị vận chuyển: <strong>Giao Hàng Nhanh (GHN Express)</strong> • Giá trị: <strong>${formatVND(matchedOrder.total)}</strong>
          </p>
        </div>

        <div style="display:flex; gap:0.65rem; flex-wrap:wrap;">
          ${
            !isDelivered
              ? `<button type="button" class="btn btn-sage btn-sm" id="btn-confirm-received">
                  ✓ Đã nhận được hàng (Mở đánh giá tặng giảm 5%)
                </button>`
              : `<a href="./after-sales.html?tab=review&order=${encodeURIComponent(matchedOrder.orderId)}" class="btn btn-primary btn-sm">
                  ★ Đánh giá đơn này — Nhận Voucher giảm 5%
                </a>`
          }
          <a href="./after-sales.html?tab=return&order=${encodeURIComponent(matchedOrder.orderId)}" class="btn btn-secondary btn-sm">
            Khiếu nại / Trả hàng
          </a>
        </div>
      </div>

      <!-- 5-Step Progress Stepper -->
      <div class="tracking-stepper">
        ${steps
          .map(
            (s) => `
            <div class="tracking-step ${s.state}">
              <div style="font-size:var(--text-xs); font-weight:600;">${escapeHtml(s.label)}</div>
            </div>
          `
          )
          .join('')}
      </div>

      <div class="checkout-layout" style="margin-top:1.5rem;">
        <div>
          <h3 style="font-size:var(--text-md); font-weight:700; margin-bottom:1rem;">Chi tiết lộ trình bưu phẩm</h3>
          <div class="tracking-log-list">
            ${logs
              .map(
                (lg) => `
                <div class="tracking-log-entry">
                  <span style="font-size:11.5px; color:var(--brand-sage); font-weight:700;">${escapeHtml(lg.time)}</span>
                  <div style="font-size:var(--text-sm); font-weight:600;">${escapeHtml(lg.title)}</div>
                  <div style="font-size:var(--text-xs); color:var(--text-secondary);">${escapeHtml(lg.sub)}</div>
                </div>
              `
              )
              .join('')}
          </div>
        </div>

        <div style="background:var(--bg-sand); padding:1.15rem; border-radius:var(--radius-md);">
          <h3 style="font-size:var(--text-sm); font-weight:700; margin-bottom:0.65rem;">📸 Ảnh kiểm định thành phẩm trước khi niêm phong</h3>
          <img src="${escapeHtml(matchedOrder.items[0]?.image || './assets/images/finished-box-closed.jpg')}" alt="Ảnh kiểm định hộp quà" style="border-radius:var(--radius-sm); aspect-ratio:4/3; object-fit:cover; width:100%; margin-bottom:0.65rem;" />
          <p style="font-size:11.5px; color:var(--text-secondary);">
            <strong>Người nhận:</strong> ${escapeHtml(matchedOrder.customer.fullName)} (${escapeHtml(matchedOrder.customer.phone)})<br/>
            <strong>Địa chỉ:</strong> ${escapeHtml(matchedOrder.customer.address)}
          </p>
        </div>
      </div>
    </div>
  `;

  document.getElementById('btn-confirm-received')?.addEventListener('click', () => {
    advanceOrderToDelivered(matchedOrder.orderId);
    showToast(`🎉 Đã xác nhận giao thành công! Chuông 🔔 vừa nhận thông báo mời Đánh giá tặng Voucher giảm 5%.`);
    renderTrackingView();
  });
}

document.getElementById('tracking-search-form')?.addEventListener('submit', (e) => {
  e.preventDefault();
  currentQuery = document.getElementById('tracking-code-input').value.trim();
  renderTrackingView();
});

window.addEventListener('cherie:statechange', renderTrackingView);
renderTrackingView();
