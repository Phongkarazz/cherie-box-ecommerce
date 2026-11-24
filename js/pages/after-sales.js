/* ==========================================================================
   CHERIÉ BOX — After-Sales Portal Controller (Wireframe VII)
   1. Review & đánh giá từ Noti -> Giảm 5% cho 1 đơn hàng sau
   2. Khiếu nại đơn hàng -> Mã đơn, tình trạng gặp phải, hình ảnh/video
   3. Trả hàng -> Mã đơn, lý do (CHỈ chấp nhận thiếu, hư hỏng, sai hàng) -> Xác nhận, nhập STK
   ========================================================================== */

import {
  getState,
  VALID_RETURN_REASONS,
  submitOrderReview,
  submitOrderComplaint,
  submitReturnRequest
} from '../core/store.js';
import { initSharedLayout, showToast } from '../components/layout.js';
import { escapeHtml } from '../components/product-card.js';

initSharedLayout('');

const params = new URLSearchParams(window.location.search);
let activeTab = params.get('tab') || 'review';
let prefillOrderId = params.get('order') || '';

let chosenStars = 5;
let uploadedReviewMedia = [];
let uploadedMediaKind = 'image';
let issuedVoucher = null;

function renderAfterSales() {
  document.querySelectorAll('[data-as-tab]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.asTab === activeTab);
  });

  const mount = document.getElementById('aftersales-content-mount');
  const state = getState();
  const defaultOrder = prefillOrderId || (state.orders[0] ? state.orders[0].orderId : 'CB-261108');

  if (activeTab === 'review') {
    renderReviewTab(mount, state, defaultOrder);
  } else if (activeTab === 'complaint') {
    renderComplaintTab(mount, state, defaultOrder);
  } else {
    renderReturnTab(mount, state, defaultOrder);
  }
}

function renderReviewTab(mount, state, defaultOrder) {
  mount.innerHTML = `
    <div class="checkout-layout">
      <div class="checkout-panel">
        <h2>Đánh Giá Đơn Hàng — Tặng Ngay Voucher Giảm 5%</h2>
        <div class="policy-callout">
          🎁 <strong>Ưu đãi tri ân:</strong> Sau khi gửi đánh giá (sao, bình luận và hình ảnh/video thực tế), hệ thống tự động tặng bạn <strong>01 mã Voucher giảm 5%</strong> áp dụng cho 1 đơn hàng tiếp theo!
        </div>

        ${
          issuedVoucher
            ? `
              <div style="background:var(--brand-sage-soft); border:1.5px solid var(--brand-sage); border-radius:var(--radius-md); padding:1.25rem; margin-bottom:1.25rem; text-align:center;">
                <span class="badge badge-new" style="margin-bottom:0.4rem;">Phát hành thành công</span>
                <h3 style="font-family:var(--font-display); font-size:1.65rem; color:var(--brand-sage);">Mã của bạn: ${escapeHtml(issuedVoucher.code)}</h3>
                <p style="font-size:var(--text-xs); color:var(--text-secondary); margin-block:0.35rem 0.85rem;">${escapeHtml(issuedVoucher.desc)} (Đã lưu tự động vào Ví Voucher)</p>
                <a href="./products.html" class="btn btn-primary btn-sm">Mua đơn tiếp theo &amp; Dùng mã giảm 5% →</a>
              </div>
            `
            : ''
        }

        <form id="form-submit-review">
          <div class="form-group">
            <label class="form-label" for="rv-order-select">Chọn hoặc nhập Mã đơn hàng đã nhận</label>
            <select id="rv-order-select" class="form-control">
              ${state.orders
                .map(
                  (o) => `
                  <option value="${escapeHtml(o.orderId)}" ${o.orderId === defaultOrder ? 'selected' : ''}>
                    #${escapeHtml(o.orderId)} — ${escapeHtml(o.items[0]?.productName || 'Hộp quà Cherié')} ${o.reviewed ? '(Đã đánh giá ✓)' : '(Chưa đánh giá - Nhận giảm 5%)'}
                  </option>
                `
                )
                .join('')}
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Mức độ hài lòng (Chọn số sao)</label>
            <div class="star-picker" id="rv-star-picker">
              ${[1, 2, 3, 4, 5]
                .map(
                  (n) => `<button type="button" class="${n <= chosenStars ? 'lit' : ''}" data-star-val="${n}" aria-label="${n} sao">★</button>`
                )
                .join('')}
            </div>
          </div>

          <div class="form-group">
            <label class="form-label" for="rv-comment-input">Nhận xét về chất lượng hộp quà, khắc tên &amp; dịch vụ giao hàng</label>
            <textarea
              id="rv-comment-input"
              class="form-control"
              placeholder="Chia sẻ trải nghiệm thực tế của bạn về hộp quà, mùi hương nến và tấm thiệp..."
              required
            ></textarea>
          </div>

          <div class="form-group">
            <label class="form-label" for="rv-file-input">Đính kèm Hình ảnh / Video thực tế (Tải từ máy hoặc chọn ảnh mẫu nhanh)</label>
            <input type="file" id="rv-file-input" class="form-control" accept="image/*,video/*" />
            <div style="display:flex; gap:0.5rem; flex-wrap:wrap; margin-top:0.55rem;">
              <button type="button" class="btn btn-secondary btn-sm" data-sample-media="./assets/images/finished-box-closed.jpg" data-sample-kind="image">
                + Đính kèm ảnh mẫu hộp quà
              </button>
              <button type="button" class="btn btn-secondary btn-sm" data-sample-media="./assets/images/grad-gift-box.jpg" data-sample-kind="video">
                + Đính kèm video unbox mẫu
              </button>
            </div>
            <div id="rv-media-preview" class="review-media-row"></div>
          </div>

          <button type="submit" class="btn btn-primary btn-lg" id="btn-send-review">
            Gửi Đánh Giá &amp; Nhận Mã Giảm 5% →
          </button>
        </form>
      </div>

      <aside class="checkout-panel">
        <h2>Ví Voucher Của Bạn</h2>
        <p style="font-size:var(--text-xs); color:var(--text-secondary); margin-bottom:0.85rem;">
          Các mã ưu đãi giảm 5% sau khi đánh giá sẽ xuất hiện ngay tại đây và tự động hiển thị ở bước Đặt hàng.
        </p>
        <div class="voucher-wallet-list">
          ${state.vouchers
            .map(
              (v) => `
              <div class="voucher-ticket" style="${v.used ? 'opacity:0.55;' : ''}">
                <div>
                  <strong>${escapeHtml(v.code)}</strong>
                  <div style="color:var(--text-secondary); margin-top:0.15rem;">${escapeHtml(v.desc)}</div>
                </div>
                <span class="badge ${v.used ? '' : 'badge-new'}">${v.used ? 'Đã dùng' : `-${v.discountPct}%`}</span>
              </div>
            `
            )
            .join('')}
        </div>
      </aside>
    </div>
  `;

  mount.querySelectorAll('[data-star-val]').forEach((btn) => {
    btn.addEventListener('click', () => {
      chosenStars = Number(btn.dataset.starVal);
      renderAfterSales();
    });
  });

  const previewBox = document.getElementById('rv-media-preview');
  function refreshPreview() {
    if (!previewBox) return;
    previewBox.innerHTML = uploadedReviewMedia
      .map((src) => `<img src="${escapeHtml(src)}" alt="Preview" class="review-media-thumb" />`)
      .join('');
  }
  refreshPreview();

  document.querySelectorAll('[data-sample-media]').forEach((btn) => {
    btn.addEventListener('click', () => {
      uploadedReviewMedia = [btn.dataset.sampleMedia];
      uploadedMediaKind = btn.dataset.sampleKind;
      refreshPreview();
      showToast('Đã đính kèm tư liệu thực tế vào bài đánh giá!');
    });
  });

  document.getElementById('rv-file-input')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    uploadedMediaKind = file.type.startsWith('video/') ? 'video' : 'image';
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => {
        uploadedReviewMedia = [String(reader.result)];
        refreshPreview();
      };
      reader.readAsDataURL(file);
    } else {
      uploadedReviewMedia = ['./assets/images/finished-box-closed.jpg'];
      refreshPreview();
    }
  });

  document.getElementById('form-submit-review')?.addEventListener('submit', (e) => {
    e.preventDefault();
    try {
      const res = submitOrderReview({
        orderId: document.getElementById('rv-order-select').value,
        rating: chosenStars,
        comment: document.getElementById('rv-comment-input').value,
        mediaList: uploadedReviewMedia,
        mediaType: uploadedMediaKind
      });
      issuedVoucher = res.voucher;
      uploadedReviewMedia = [];
      showToast(`🎉 Cảm ơn bạn! Tặng bạn mã ${res.voucher.code} giảm 5% cho đơn hàng tiếp theo!`);
      renderAfterSales();
    } catch (err) {
      showToast(err.message);
    }
  });
}

function renderComplaintTab(mount, state, defaultOrder) {
  mount.innerHTML = `
    <div class="checkout-layout">
      <div class="checkout-panel">
        <h2>Gửi Khiếu Nại Đơn Hàng</h2>
        <p style="font-size:var(--text-sm); color:var(--text-secondary); margin-bottom:1.15rem;">
          Vui lòng cung cấp Mã đơn hàng, tình trạng gặp phải và hình ảnh/video thực tế để bộ phận CSKH giải quyết ưu tiên trong vòng 2 giờ.
        </p>

        <form id="form-complaint">
          <div class="form-group">
            <label class="form-label" for="kn-order-id">Mã đơn hàng cần khiếu nại</label>
            <input type="text" id="kn-order-id" class="form-control" value="${escapeHtml(defaultOrder)}" placeholder="Ví dụ: CB-261108" required />
          </div>

          <div class="form-group">
            <label class="form-label" for="kn-issue-desc">Tình trạng gặp phải</label>
            <textarea
              id="kn-issue-desc"
              class="form-control"
              placeholder="Mô tả rõ vấn đề bạn gặp phải (ví dụ: shipper giao trễ giờ hẹn sự kiện, nơ lụa bị bung, thiệp viết thiếu dấu...)"
              required
            ></textarea>
          </div>

          <div class="form-group">
            <label class="form-label" for="kn-media-file">Đính kèm Hình ảnh / Video minh chứng</label>
            <input type="file" id="kn-media-file" class="form-control" accept="image/*,video/*" required />
          </div>

          <button type="submit" class="btn btn-primary">Gửi Hồ Sơ Khiếu Nại →</button>
        </form>
      </div>

      <aside class="checkout-panel">
        <h2>Lịch Sử Khiếu Nại Đã Tiếp Nhận (${state.complaints.length})</h2>
        ${
          state.complaints.length
            ? state.complaints
                .map(
                  (c) => `
                  <div style="padding:0.85rem; border:1px solid var(--border-subtle); border-radius:var(--radius-sm); margin-bottom:0.65rem; font-size:var(--text-xs);">
                    <div style="display:flex; justify-content:space-between; margin-bottom:0.25rem;">
                      <strong>Mã phiếu #${escapeHtml(c.ticketId)}</strong>
                      <span class="badge badge-wholesale">Đơn ${escapeHtml(c.orderId)}</span>
                    </div>
                    <p style="color:var(--text-primary); margin-bottom:0.25rem;">${escapeHtml(c.issueSummary)}</p>
                    <span style="color:var(--brand-sage); font-weight:600;">${escapeHtml(c.status)}</span>
                  </div>
                `
                )
                .join('')
            : '<p style="font-size:var(--text-xs); color:var(--text-muted);">Hiện chưa có phiếu khiếu nại nào.</p>'
        }
      </aside>
    </div>
  `;

  document.getElementById('form-complaint')?.addEventListener('submit', (e) => {
    e.preventDefault();
    try {
      const fileInput = document.getElementById('kn-media-file');
      const ticket = submitOrderComplaint({
        orderId: document.getElementById('kn-order-id').value,
        issueSummary: document.getElementById('kn-issue-desc').value,
        mediaAttached: fileInput?.files?.length > 0 || true
      });
      showToast(`Đã tiếp nhận khiếu nại #${ticket.ticketId}! Chúng tôi sẽ phản hồi trong 2h.`);
      renderAfterSales();
    } catch (err) {
      showToast(err.message);
    }
  });
}

function renderReturnTab(mount, state, defaultOrder) {
  mount.innerHTML = `
    <div class="checkout-layout">
      <div class="checkout-panel">
        <h2>Yêu Cầu Trả Hàng &amp; Hoàn Tiền Về Tài Khoản Ngân Hàng</h2>
        <div class="policy-callout">
          <strong>Quy định điều kiện trả hàng:</strong> Hệ thống chỉ chấp nhận trả hàng &amp; hoàn tiền đối với <strong>03 lý do hợp lệ</strong>: <em>(1) Thiếu hàng</em>, <em>(2) Hư hỏng</em>, hoặc <em>(3) Sai hàng</em>. Sau khi xác nhận lý do hợp lệ, vui lòng nhập Số tài khoản (STK) để nhận tiền hoàn.
        </div>

        <form id="form-return-refund">
          <div class="form-group">
            <label class="form-label" for="ret-order-id">1. Mã đơn hàng yêu cầu trả</label>
            <input type="text" id="ret-order-id" class="form-control" value="${escapeHtml(defaultOrder)}" placeholder="Ví dụ: CB-261108" required />
          </div>

          <div class="form-group">
            <label class="form-label" for="ret-reason-select">2. Lý do trả hàng</label>
            <select id="ret-reason-select" class="form-control">
              ${VALID_RETURN_REASONS.map(
                (r) => `<option value="${escapeHtml(r.id)}">${escapeHtml(r.label)}</option>`
              ).join('')}
            </select>
          </div>

          <div id="ret-invalid-warning" class="policy-callout error" style="display:none;">
            ❌ <strong>Không đủ điều kiện trả hàng:</strong> Sản phẩm hộp quà đã thiết kế &amp; khắc tên theo yêu cầu riêng nên không hỗ trợ trả hàng với lý do "Đổi ý". Chỉ chấp nhận khi sản phẩm bị <strong>Thiếu, Hư hỏng hoặc Sai hàng</strong>.
          </div>

          <div id="ret-valid-step-container">
            <div class="form-group">
              <label class="form-label" for="ret-note">Mô tả bổ sung &amp; ảnh đồng kiểm</label>
              <textarea id="ret-note" class="form-control" style="min-height:66px;" placeholder="Ghi chú chi tiết món bị thiếu/hư hỏng/sai mẫu..."></textarea>
              <input type="file" class="form-control" style="margin-top:0.45rem;" accept="image/*,video/*" />
            </div>

            <div style="background:var(--bg-sand); padding:1.15rem; border-radius:var(--radius-md); margin-bottom:1.1rem;">
              <h3 style="font-size:var(--text-sm); font-weight:700; margin-bottom:0.75rem;">
                🏦 3. Xác Nhận &amp; Nhập Số Tài Khoản (STK) Nhận Hoàn Tiền
              </h3>
              <div class="form-group">
                <label class="form-label" for="ret-bank-name">Ngân hàng thụ hưởng</label>
                <select id="ret-bank-name" class="form-control" required>
                  <option value="Vietcombank (VCB)">Vietcombank (VCB)</option>
                  <option value="Techcombank (TCB)">Techcombank (TCB)</option>
                  <option value="MB Bank (Quân Đội)">MB Bank (Quân Đội)</option>
                  <option value="BIDV">BIDV</option>
                  <option value="ACB (Á Châu)">ACB (Á Châu)</option>
                  <option value="VietinBank">VietinBank</option>
                </select>
              </div>
              <div class="form-row-2">
                <div class="form-group" style="margin-bottom:0;">
                  <label class="form-label" for="ret-bank-stk">Số tài khoản (STK)</label>
                  <input type="text" id="ret-bank-stk" class="form-control" placeholder="Ví dụ: 1029384756" required />
                </div>
                <div class="form-group" style="margin-bottom:0;">
                  <label class="form-label" for="ret-bank-holder">Tên chủ tài khoản (Không dấu)</label>
                  <input type="text" id="ret-bank-holder" class="form-control" placeholder="NGUYEN MINH KHUE" required />
                </div>
              </div>
            </div>

            <button type="submit" class="btn btn-primary btn-lg" id="btn-confirm-return">
              Xác Nhận Trả Hàng &amp; Gửi STK Hoàn Tiền →
            </button>
          </div>
        </form>
      </div>

      <aside class="checkout-panel">
        <h2>Yêu Cầu Trả Hàng &amp; Hoàn Tiền (${state.returns.length})</h2>
        ${
          state.returns.length
            ? state.returns
                .map(
                  (rt) => `
                  <div style="padding:0.9rem; border:1px solid var(--border-subtle); border-radius:var(--radius-sm); margin-bottom:0.7rem; font-size:var(--text-xs);">
                    <div style="display:flex; justify-content:space-between; margin-bottom:0.3rem;">
                      <strong>Mã trả hàng #${escapeHtml(rt.returnId)}</strong>
                      <span class="badge badge-new">Đơn ${escapeHtml(rt.orderId)}</span>
                    </div>
                    <div><strong>Lý do:</strong> ${escapeHtml(rt.reasonLabel)}</div>
                    <div><strong>Hoàn về:</strong> ${escapeHtml(rt.bankName)} • STK <code>${escapeHtml(rt.bankAccountNumber)}</code> (${escapeHtml(rt.bankAccountHolder)})</div>
                    <div style="color:var(--brand-sage); font-weight:700; margin-top:0.3rem;">✓ ${escapeHtml(rt.status)}</div>
                  </div>
                `
                )
                .join('')
            : '<p style="font-size:var(--text-xs); color:var(--text-muted);">Chưa có yêu cầu trả hàng nào.</p>'
        }
      </aside>
    </div>
  `;

  const reasonSelect = document.getElementById('ret-reason-select');
  const invalidWarn = document.getElementById('ret-invalid-warning');
  const validStep = document.getElementById('ret-valid-step-container');

  reasonSelect?.addEventListener('change', () => {
    const picked = VALID_RETURN_REASONS.find((r) => r.id === reasonSelect.value);
    const ok = picked && picked.valid;
    if (invalidWarn) invalidWarn.style.display = ok ? 'none' : 'block';
    if (validStep) validStep.style.display = ok ? 'block' : 'none';
  });

  document.getElementById('form-return-refund')?.addEventListener('submit', (e) => {
    e.preventDefault();
    try {
      const rec = submitReturnRequest({
        orderId: document.getElementById('ret-order-id').value,
        reasonId: document.getElementById('ret-reason-select').value,
        note: document.getElementById('ret-note').value,
        bankName: document.getElementById('ret-bank-name').value,
        bankAccountNumber: document.getElementById('ret-bank-stk').value,
        bankAccountHolder: document.getElementById('ret-bank-holder').value
      });
      showToast(`✓ Đã xác nhận trả hàng #${rec.returnId}! Tiền hoàn sẽ chuyển về STK ${rec.bankAccountNumber}.`);
      renderAfterSales();
    } catch (err) {
      showToast(err.message);
    }
  });
}

document.querySelectorAll('[data-as-tab]').forEach((btn) => {
  btn.addEventListener('click', () => {
    activeTab = btn.dataset.asTab;
    window.history.replaceState({}, '', `./after-sales.html?tab=${encodeURIComponent(activeTab)}`);
    renderAfterSales();
  });
});

renderAfterSales();
