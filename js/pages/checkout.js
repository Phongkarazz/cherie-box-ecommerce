/* ==========================================================================
   CHERIÉ BOX — Checkout & Order Success Controller (Wireframe V)
   Handles: Customer Info, Default Address vs Edit Other Address, Voucher
            Wallet (including 5% Review Voucher), Payment Methods & Success View
   ========================================================================== */

import {
  getState,
  getAllProducts,
  getCartTotals,
  formatVND,
  placeOrder
} from '../core/store.js';
import { initSharedLayout, showToast } from '../components/layout.js';
import { renderProductCard, escapeHtml } from '../components/product-card.js';

initSharedLayout('products');

const isSuccessPage = window.location.pathname.endsWith('order-success.html');

if (isSuccessPage) {
  renderOrderSuccessPage();
} else {
  initCheckoutPage();
}

function initCheckoutPage() {
  let appliedCode = '';
  let editingOtherAddress = false;
  let selectedPayment = 'COD — Thanh toán khi nhận hàng (Đồng kiểm)';

  function render() {
    const mount = document.getElementById('checkout-page-mount');
    if (!mount) return;
    const state = getState();

    if (!state.cart.length) {
      mount.innerHTML = `
        <div class="checkout-panel" style="text-align:center; padding:3rem 1.5rem;">
          <h2 style="margin-bottom:0.5rem;">Giỏ hàng của bạn hiện đang trống</h2>
          <p style="font-size:var(--text-sm); color:var(--text-secondary); margin-bottom:1.25rem;">
            Hãy chọn ít nhất 1 bộ hộp quà để tiến hành đặt hàng và áp dụng Voucher ưu đãi.
          </p>
          <a href="./products.html" class="btn btn-primary">Quay lại chọn Hộp quà →</a>
        </div>
      `;
      return;
    }

    const user = state.currentUser;
    const defaultName = user ? user.name : 'Nguyễn Minh Khuê';
    const defaultPhone = user ? user.phone : '0908246810';
    const defaultEmail = user ? user.email : 'khachhang@gmail.com';
    const defaultAddr = user
      ? user.defaultAddress
      : 'Số 15 Đường D5, Phường 25, Quận Bình Thạnh, TP. Hồ Chí Minh';

    const availableVouchers = state.vouchers.filter((v) => !v.used);
    const totals = getCartTotals(appliedCode);

    const paymentOptions = [
      { id: 'COD — Thanh toán khi nhận hàng (Đồng kiểm)', icon: '💵', sub: 'Kiểm tra hộp quà nguyên vẹn trước khi thanh toán cho shipper GHN' },
      { id: 'VietQR — Chuyển khoản ngân hàng 24/7', icon: '🏦', sub: 'Quét mã QR tự động điền số tiền & nội dung đơn hàng' },
      { id: 'Ví điện tử MoMo', icon: '📱', sub: 'Liên kết thanh toán siêu tốc qua ứng dụng MoMo' },
      { id: 'Ví điện tử ZaloPay / Thẻ ATM-Visa', icon: '💳', sub: 'Bảo mật chuẩn PCI-DSS không thu phụ phí' }
    ];

    mount.innerHTML = `
      <form id="checkout-master-form" class="checkout-layout">
        <!-- Cột Trái: Thông tin KH, Địa chỉ (mặc định / sửa địa chỉ khác), Voucher & PTTT -->
        <div>
          <div class="checkout-panel">
            <h2>1. Thông Tin Khách Hàng</h2>
            <div class="form-row-2">
              <div class="form-group">
                <label class="form-label" for="ck-fullname">Họ và tên người đặt / người nhận</label>
                <input type="text" id="ck-fullname" class="form-control" value="${escapeHtml(defaultName)}" required />
              </div>
              <div class="form-group">
                <label class="form-label" for="ck-phone">Số điện thoại nhận hàng</label>
                <input type="tel" id="ck-phone" class="form-control" value="${escapeHtml(defaultPhone)}" required />
              </div>
            </div>
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label" for="ck-email">Email nhận xác nhận đơn điện tử</label>
              <input type="email" id="ck-email" class="form-control" value="${escapeHtml(defaultEmail)}" required />
            </div>
          </div>

          <div class="checkout-panel">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.85rem;">
              <h2 style="margin-bottom:0;">2. Địa Chỉ Giao Hàng</h2>
              <button type="button" class="btn btn-secondary btn-sm" id="btn-toggle-other-address">
                ${editingOtherAddress ? 'Dùng lại địa chỉ mặc định' : '✎ Sửa / Giao tới địa chỉ khác'}
              </button>
            </div>

            ${
              !editingOtherAddress
                ? `
                  <div class="address-default-card">
                    <div>
                      <span class="badge badge-new" style="margin-bottom:0.35rem;">Địa chỉ mặc định</span>
                      <p style="font-size:var(--text-sm); font-weight:600;">${escapeHtml(defaultAddr)}</p>
                    </div>
                  </div>
                  <input type="hidden" id="ck-address-final" value="${escapeHtml(defaultAddr)}" />
                `
                : `
                  <div class="form-group">
                    <label class="form-label" for="ck-address-final">Nhập địa chỉ nhận hàng khác (Số nhà, Phường/Xã, Quận/Huyện, Tỉnh/TP)</label>
                    <textarea id="ck-address-final" class="form-control" placeholder="Nhập địa chỉ mới hoặc địa chỉ người được tặng quà..." required></textarea>
                  </div>
                  ${
                    user && user.savedAddresses.length > 1
                      ? `<div style="font-size:var(--text-xs); color:var(--text-secondary);">
                          Hoặc chọn nhanh sổ địa chỉ:
                          ${user.savedAddresses
                            .map(
                              (a) => `<button type="button" class="btn-ghost btn-sm" data-pick-saved-addr="${escapeHtml(a)}" style="text-decoration:underline;">${escapeHtml(a.slice(0, 38))}...</button>`
                            )
                            .join('')}
                        </div>`
                      : ''
                  }
                `
            }
          </div>

          <div class="checkout-panel">
            <h2>3. Áp Dụng Voucher Ưu Đãi</h2>
            <div style="display:flex; gap:0.6rem;">
              <input
                type="text"
                id="ck-voucher-input"
                class="form-control"
                placeholder="Nhập mã giảm giá (ví dụ: CHAOCHERIE hoặc mã THANKYOU5-...)"
                value="${escapeHtml(appliedCode)}"
              />
              <button type="button" class="btn btn-secondary" id="btn-apply-voucher">Áp dụng</button>
            </div>

            ${
              availableVouchers.length
                ? `<div class="voucher-wallet-list">
                    ${availableVouchers
                      .map(
                        (v) => `
                        <div class="voucher-ticket">
                          <div>
                            <strong>${escapeHtml(v.code)}</strong> — ${escapeHtml(v.desc)}
                          </div>
                          <button type="button" class="btn btn-primary btn-sm" data-use-voucher="${escapeHtml(v.code)}">
                            ${appliedCode.toUpperCase() === v.code.toUpperCase() ? 'Đã chọn ✓' : 'Chọn mã'}
                          </button>
                        </div>
                      `
                      )
                      .join('')}
                  </div>`
                : '<p style="font-size:var(--text-xs); color:var(--text-muted); margin-top:0.6rem;">Mẹo: Sau khi nhận hàng và gửi Đánh giá trên chuông Noti, bạn sẽ nhận thêm mã giảm 5% cho đơn sau!</p>'
            }
          </div>

          <div class="checkout-panel" style="margin-bottom:0;">
            <h2>4. Phương Thức Thanh Toán (PTTT)</h2>
            <div class="payment-methods-list">
              ${paymentOptions
                .map(
                  (pm) => `
                  <label class="payment-radio-card ${selectedPayment === pm.id ? 'active' : ''}">
                    <input type="radio" name="payment_method" value="${escapeHtml(pm.id)}" ${selectedPayment === pm.id ? 'checked' : ''} />
                    <span style="font-size:1.35rem;">${pm.icon}</span>
                    <div>
                      <strong style="display:block; font-size:var(--text-sm);">${escapeHtml(pm.id)}</strong>
                      <span style="font-size:var(--text-xs); color:var(--text-secondary);">${escapeHtml(pm.sub)}</span>
                    </div>
                  </label>
                `
                )
                .join('')}
            </div>

            ${
              selectedPayment.startsWith('VietQR')
                ? `<div style="margin-top:0.95rem; padding:0.9rem 1rem; background:var(--bg-sand); border-radius:var(--radius-sm); font-size:var(--text-xs);">
                    <strong>Thông tin chuyển khoản VietQR tự động:</strong> Ngân hàng Vietcombank • STK: <code>1029384756</code> • Chủ TK: <strong>CONG TY TNHH CHERIE BOX</strong> • Số tiền: <strong>${formatVND(totals.grandTotal)}</strong>
                  </div>`
                : ''
            }
          </div>
        </div>

        <!-- Cột Phải: Tóm tắt đơn hàng & Nút Ấn Đặt Hàng -->
        <aside class="checkout-panel" style="position:sticky; top:132px;">
          <h2>Tóm Tắt Đơn Quà (${totals.totalCount} hộp)</h2>
          <div style="max-height:300px; overflow-y:auto; margin-bottom:1rem;">
            ${state.cart
              .map(
                (item) => `
                <div style="display:flex; gap:0.75rem; padding-block:0.7rem; border-bottom:1px solid var(--bg-sand);">
                  <img src="${escapeHtml(item.image)}" alt="" style="width:56px; height:56px; border-radius:var(--radius-xs); object-fit:cover;" />
                  <div style="flex:1; font-size:var(--text-xs);">
                    <strong style="display:block; font-size:var(--text-sm);">${escapeHtml(item.productName)}</strong>
                    <span style="color:var(--text-secondary);">SL: ${item.quantity} • ${escapeHtml(item.boxName)}</span>
                    ${item.boxEngraving ? `<div style="color:var(--brand-primary);">Khắc nắp: "${escapeHtml(item.boxEngraving)}"</div>` : ''}
                  </div>
                  <strong style="font-size:var(--text-sm);">${formatVND((item.unitPrice + item.boxFee) * item.quantity)}</strong>
                </div>
              `
              )
              .join('')}
          </div>

          <div style="display:grid; gap:0.5rem; font-size:var(--text-sm); padding-top:0.5rem;">
            <div style="display:flex; justify-content:space-between;">
              <span style="color:var(--text-secondary);">Tạm tính sản phẩm &amp; Box:</span>
              <span>${formatVND(totals.itemsSubtotal)}</span>
            </div>
            ${
              totals.vipDiscount > 0
                ? `<div style="display:flex; justify-content:space-between; color:var(--brand-sage);">
                    <span>Ưu đãi Hạng VIP (-${totals.vipPct}%):</span>
                    <span>-${formatVND(totals.vipDiscount)}</span>
                  </div>`
                : ''
            }
            ${
              totals.voucherDiscount > 0
                ? `<div style="display:flex; justify-content:space-between; color:var(--brand-primary); font-weight:600;">
                    <span>Voucher (${escapeHtml(totals.appliedVoucher.code)}):</span>
                    <span>-${formatVND(totals.voucherDiscount)}</span>
                  </div>`
                : ''
            }
            <div style="display:flex; justify-content:space-between;">
              <span style="color:var(--text-secondary);">Phí vận chuyển chống sốc GHN:</span>
              <span>${totals.shippingFee === 0 ? 'Miễn phí' : formatVND(totals.shippingFee)}</span>
            </div>
            <div style="display:flex; justify-content:space-between; padding-top:0.75rem; border-top:2px solid var(--border-subtle); font-size:1.25rem; font-weight:700;">
              <span>Tổng thanh toán:</span>
              <span style="color:var(--brand-primary);">${formatVND(totals.grandTotal)}</span>
            </div>
          </div>

          <button type="submit" class="btn btn-primary btn-lg" style="width:100%; margin-top:1.25rem;" id="btn-submit-order">
            Ấn Đặt Hàng Ngay →
          </button>
          <p style="font-size:11.5px; color:var(--text-muted); text-align:center; margin-top:0.65rem;">
            Ngay sau khi đặt hàng, Mã vận đơn sẽ được gửi tự động vào chuông thông báo 🔔 góc phải màn hình.
          </p>
        </aside>
      </form>
    `;

    document.getElementById('btn-toggle-other-address')?.addEventListener('click', () => {
      editingOtherAddress = !editingOtherAddress;
      render();
    });

    document.querySelectorAll('[data-pick-saved-addr]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const area = document.getElementById('ck-address-final');
        if (area) area.value = btn.dataset.pickSavedAddr;
      });
    });

    document.getElementById('btn-apply-voucher')?.addEventListener('click', () => {
      const code = document.getElementById('ck-voucher-input').value.trim();
      const check = getCartTotals(code);
      if (!code) {
        appliedCode = '';
        render();
        return;
      }
      if (!check.appliedVoucher) {
        showToast('Mã Voucher không tồn tại hoặc đã được sử dụng.');
        return;
      }
      appliedCode = check.appliedVoucher.code;
      showToast(`Đã áp dụng mã ${appliedCode} (-${formatVND(check.voucherDiscount)})!`);
      render();
    });

    document.querySelectorAll('[data-use-voucher]').forEach((btn) => {
      btn.addEventListener('click', () => {
        appliedCode = btn.dataset.useVoucher;
        showToast(`Đã chọn Voucher ${appliedCode}!`);
        render();
      });
    });

    document.querySelectorAll('input[name="payment_method"]').forEach((radio) => {
      radio.addEventListener('change', (e) => {
        selectedPayment = e.target.value;
        render();
      });
    });

    document.getElementById('checkout-master-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      try {
        const order = placeOrder({
          customer: {
            fullName: document.getElementById('ck-fullname').value.trim(),
            phone: document.getElementById('ck-phone').value.trim(),
            email: document.getElementById('ck-email').value.trim(),
            address: document.getElementById('ck-address-final').value.trim()
          },
          paymentMethod: selectedPayment,
          voucherCode: appliedCode
        });
        window.location.href = `./order-success.html?order=${encodeURIComponent(order.orderId)}`;
      } catch (err) {
        showToast(err.message);
      }
    });
  }

  render();
}

function renderOrderSuccessPage() {
  const params = new URLSearchParams(window.location.search);
  const orderId = params.get('order');
  const state = getState();
  const order = state.orders.find((o) => o.orderId === orderId) || state.orders[0];

  const mount = document.getElementById('order-success-mount');
  if (mount && order) {
    mount.innerHTML = `
      <div class="tracking-card" style="text-align:center; max-width:780px; margin:0 auto;">
        <div style="width:64px; height:64px; border-radius:50%; background:var(--brand-sage-soft); color:var(--brand-sage); font-size:2rem; display:grid; place-items:center; margin:0 auto 1rem;">
          ✓
        </div>
        <span class="section-eyebrow">Giao dịch hoàn tất</span>
        <h1 class="section-title" style="margin-bottom:0.5rem;">Bạn Đã Đặt Hàng Thành Công!</h1>
        <p style="font-size:var(--text-sm); color:var(--text-secondary); max-width:560px; margin:0 auto 1.5rem;">
          Cảm ơn <strong>${escapeHtml(order.customer.fullName)}</strong>! Đơn quà <strong>#${escapeHtml(order.orderId)}</strong> đang được nghệ nhân CHERIÉ BOX chuẩn bị khắc tên &amp; viết thiệp. Chúng tôi đã gửi thông báo <strong>Mã vận đơn ${escapeHtml(order.trackingCode)}</strong> vào chuông 🔔 góc phải màn hình.
        </p>

        <div style="background:var(--bg-sand); border-radius:var(--radius-md); padding:1.15rem; text-align:left; margin-bottom:1.5rem; font-size:var(--text-sm);">
          <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:0.5rem; margin-bottom:0.45rem;">
            <span><strong>Mã đơn hàng:</strong> #${escapeHtml(order.orderId)}</span>
            <span><strong>Mã vận đơn GHN:</strong> <strong style="color:var(--brand-primary);">${escapeHtml(order.trackingCode)}</strong></span>
          </div>
          <div><strong>Địa chỉ nhận:</strong> ${escapeHtml(order.customer.address)}</div>
          <div><strong>Phương thức thanh toán:</strong> ${escapeHtml(order.paymentMethod)} • <strong>Tổng cộng: ${formatVND(order.total)}</strong></div>
        </div>

        <div style="display:flex; justify-content:center; gap:0.85rem; flex-wrap:wrap;">
          <a href="./tracking.html?code=${encodeURIComponent(order.trackingCode)}" class="btn btn-primary" id="success-go-tracking-btn">
            🚚 Theo dõi Mã vận đơn ${escapeHtml(order.trackingCode)}
          </a>
          <a href="./products.html" class="btn btn-secondary">Tiếp tục mua sắm</a>
        </div>
      </div>
    `;
  }

  const otherGrid = document.getElementById('order-success-other-products');
  if (otherGrid) {
    otherGrid.innerHTML = getAllProducts().slice(0, 4).map(renderProductCard).join('');
  }
}
