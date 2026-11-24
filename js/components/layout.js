/* ==========================================================================
   CHERIÉ BOX — Shared Header, Toolbar, Auth/Account Modals, Cart, Noti & Demo
   Implements Wireframe Sections I, II, VI & Presenter Demo Toolbar
   ========================================================================== */

import { BRAND_CONFIG, CATEGORIES } from '../data/seed-data.js';
import {
  getState,
  getAllProducts,
  formatVND,
  getVipTierBySpent,
  loginWithCredentials,
  loginWithSocialProvider,
  registerAccount,
  logoutUser,
  updateAccountName,
  updateAccountPassword,
  updateAccountProfileAndSettings,
  updateCartItemQty,
  removeCartItem,
  getCartTotals,
  markNotificationRead,
  markAllNotificationsRead,
  advanceOrderToDelivered,
  resetDemoState
} from '../core/store.js';
import { escapeHtml } from './product-card.js';

export function showToast(message) {
  let stack = document.getElementById('toast-container');
  if (!stack) {
    stack = document.createElement('div');
    stack.id = 'toast-container';
    stack.className = 'toast-container';
    document.body.appendChild(stack);
  }
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  stack.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 220ms ease';
    setTimeout(() => toast.remove(), 240);
  }, 3400);
}

function getAvatarInitials(name = 'KH') {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function initSharedLayout(activeNav = 'home') {
  const headerMount = document.getElementById('site-header-mount');
  const footerMount = document.getElementById('site-footer-mount');

  if (headerMount) {
    headerMount.innerHTML = buildHeaderShell(activeNav);
  }
  if (footerMount) {
    footerMount.innerHTML = buildFooterShell();
  }

  injectOverlays();
  syncDynamicHeaderAndCart();
  bindHeaderEvents();

  window.addEventListener('cherie:statechange', () => {
    syncDynamicHeaderAndCart();
  });
}

function buildHeaderShell(activeNav) {
  const taglineMarkup = BRAND_CONFIG.tagline
    ? `<span class="brand-tagline">${escapeHtml(BRAND_CONFIG.tagline)}</span>`
    : '';

  return `
    <!-- I.1 Top Bar: Fanpage nằm chính giữa phía trên -->
    <div class="top-fanpage-bar">
      <div class="top-fanpage-inner">
        <span class="top-fanpage-note">Quà tặng thủ công & giải pháp quà sự kiện theo yêu cầu</span>
        <span class="top-fanpage-divider">|</span>
        <a href="${escapeHtml(BRAND_CONFIG.fanpageUrl)}" target="_blank" rel="noopener noreferrer" class="fanpage-center-link" id="top-fanpage-link">
          <span>📘</span>
          <span>${escapeHtml(BRAND_CONFIG.fanpageLabel)}</span>
        </a>
        <span class="top-fanpage-divider">|</span>
        <span class="top-fanpage-note">Hotline B2C/B2B: <strong>${escapeHtml(BRAND_CONFIG.hotline)}</strong></span>
      </div>
    </div>

    <!-- I.2 Main Sticky Header -->
    <header class="site-header">
      <div class="container header-upper">
        <!-- Logo - Tên Brand (Tagline đã bỏ theo yêu cầu nhóm, có sẵn slot khi cần thêm) -->
        <a href="./index.html" class="brand-logo" id="header-brand-logo">
          <span class="brand-seal" aria-hidden="true">C</span>
          <span class="brand-wordmark-wrap">
            <span class="brand-name">${escapeHtml(BRAND_CONFIG.name)}</span>
            ${taglineMarkup}
          </span>
        </a>

        <!-- Góc phải phía trên: Search Engine + Noti + Giỏ hàng + Sign In / Tài khoản & Hạng thành viên -->
        <div class="header-right-actions">
          <div class="search-box-wrap">
            <form class="search-form" id="global-search-form" action="./products.html" method="get" role="search">
              <label for="global-search-input" class="sr-only">Tìm kiếm hộp quà</label>
              <input
                type="search"
                id="global-search-input"
                name="q"
                class="search-input"
                placeholder="Tìm quà tốt nghiệp, sự kiện, nến thơm..."
                autocomplete="off"
              />
              <button type="submit" class="search-submit-btn" id="global-search-submit" aria-label="Tìm kiếm">
                🔍
              </button>
            </form>
            <div class="search-suggestions" id="global-search-suggestions"></div>
          </div>

          <!-- Chuông Noti -->
          <div class="noti-wrap">
            <button type="button" class="icon-action-btn" id="header-noti-btn" aria-label="Thông báo đơn hàng & vận đơn">
              <span>🔔</span>
              <span class="counter-badge hidden" id="header-noti-badge">0</span>
            </button>
            <div class="dropdown-panel noti-panel" id="header-noti-panel">
              <div class="noti-panel-header">
                <h3>Thông báo của bạn</h3>
                <button type="button" class="btn-ghost btn-sm" id="mark-all-noti-read-btn">Đọc tất cả</button>
              </div>
              <div class="noti-list" id="header-noti-list"></div>
            </div>
          </div>

          <!-- Giỏ hàng (kế bên tài khoản khách hàng) -->
          <button type="button" class="icon-action-btn" id="header-cart-btn" aria-label="Mở giỏ hàng">
            <span>🛍️</span>
            <span class="counter-badge hidden" id="header-cart-badge">0</span>
          </button>

          <!-- Vùng Tài khoản / Đăng nhập cập nhật động theo trạng thái đăng nhập -->
          <div id="header-auth-slot"></div>
        </div>
      </div>

      <!-- I.3 Thanh công cụ nằm dưới Logo -->
      <nav class="header-nav-bar" aria-label="Thanh công cụ chính">
        <div class="container" style="display:flex; align-items:center; gap:0.5rem;">
          <ul class="nav-list">
            <li class="nav-item">
              <a href="./index.html" class="nav-link ${activeNav === 'home' ? 'active' : ''}" id="nav-home">Trang chủ</a>
            </li>
            <li class="nav-item">
              <a href="./products.html" class="nav-link ${activeNav === 'products' ? 'active' : ''}" id="nav-products">
                <span>Sản phẩm</span>
                <span class="nav-caret">▾</span>
              </a>
              <div class="nav-submenu">
                ${CATEGORIES.map(
                  (c) => `
                  <a href="./products.html?cat=${encodeURIComponent(c.id)}" class="nav-sublink">
                    <span>${escapeHtml(c.name)}</span>
                    <span>›</span>
                  </a>
                `
                ).join('')}
              </div>
            </li>
            <li class="nav-item">
              <a href="./blog.html" class="nav-link ${activeNav === 'blog' ? 'active' : ''}" id="nav-blog">
                <span>Bài viết</span>
                <span class="nav-caret">▾</span>
              </a>
              <div class="nav-submenu">
                <a href="./blog.html?type=news" class="nav-sublink"><span>Tin tức</span><span>›</span></a>
                <a href="./blog.html?type=events" class="nav-sublink"><span>Sự kiện</span><span>›</span></a>
              </div>
            </li>
            <li class="nav-item">
              <a href="./info.html?page=order-guide" class="nav-link ${activeNav === 'info' ? 'active' : ''}" id="nav-info">
                <span>Thông tin</span>
                <span class="nav-caret">▾</span>
              </a>
              <div class="nav-submenu">
                <a href="./info.html?page=order-guide" class="nav-sublink"><span>Hướng dẫn đặt hàng</span><span>›</span></a>
                <a href="./info.html?page=shipping-return" class="nav-sublink"><span>Giao hàng và đổi hàng</span><span>›</span></a>
                <a href="./info.html?page=vip-program" class="nav-sublink"><span>Khách hàng VIP</span><span>›</span></a>
                <a href="./info.html?page=about-us" class="nav-sublink"><span>Về chúng tôi</span><span>›</span></a>
                <a href="./info.html?page=privacy-policy" class="nav-sublink"><span>Chính sách bảo mật thông tin khách hàng</span><span>›</span></a>
              </div>
            </li>
          </ul>

          <div class="nav-highlight-right">
            <a href="./tracking.html" class="btn-ghost btn-sm" id="nav-tracking-shortcut">🚚 Tra cứu vận đơn</a>
            <a href="./after-sales.html" class="nav-aftersales-link" id="nav-aftersales-shortcut">✦ Đánh giá -5% / Đổi trả</a>
          </div>
        </div>
      </nav>
    </header>
  `;
}

function buildFooterShell() {
  return `
    <footer class="site-footer">
      <div class="container">
        <div class="footer-grid">
          <div>
            <div class="footer-brand-name">${escapeHtml(BRAND_CONFIG.name)}</div>
            <p style="font-size:var(--text-sm); margin-bottom:0.85rem;">
              Hệ thống thương mại điện tử quà tặng cá nhân hóa & quà tặng sự kiện doanh nghiệp. Chọn hộp, khắc tên riêng và xem trước lời chúc thiệp theo thời gian thực.
            </p>
            <p style="font-size:var(--text-xs); color:var(--brand-gold-light);">
              📍 ${escapeHtml(BRAND_CONFIG.address)}<br/>
              📞 Hotline: ${escapeHtml(BRAND_CONFIG.hotline)} • Email: ${escapeHtml(BRAND_CONFIG.email)}
            </p>
          </div>

          <div>
            <h3 class="footer-heading">Danh mục Sản phẩm</h3>
            <ul class="footer-links">
              <li><a href="./products.html?cat=whats-new">What's New (Mới ra mắt)</a></li>
              <li><a href="./products.html?cat=graduation">Quà tốt nghiệp</a></li>
              <li><a href="./products.html?cat=corporate">Quà tặng sự kiện & tổ chức</a></li>
              <li><a href="./products.html?cat=holiday">Quà tặng dịp lễ</a></li>
            </ul>
          </div>

          <div>
            <h3 class="footer-heading">Thông tin & Chính sách</h3>
            <ul class="footer-links">
              <li><a href="./info.html?page=order-guide">Hướng dẫn đặt hàng</a></li>
              <li><a href="./info.html?page=shipping-return">Giao hàng và đổi hàng</a></li>
              <li><a href="./info.html?page=vip-program">Khách hàng VIP</a></li>
              <li><a href="./info.html?page=about-us">Về chúng tôi</a></li>
              <li><a href="./info.html?page=privacy-policy">Chính sách bảo mật thông tin KH</a></li>
            </ul>
          </div>

          <div>
            <h3 class="footer-heading">Chăm sóc Sau mua hàng</h3>
            <ul class="footer-links">
              <li><a href="./tracking.html">Theo dõi mã vận đơn GHN</a></li>
              <li><a href="./after-sales.html?tab=review">Đánh giá đơn — Nhận giảm 5%</a></li>
              <li><a href="./after-sales.html?tab=complaint">Gửi khiếu nại đơn hàng</a></li>
              <li><a href="./after-sales.html?tab=return">Yêu cầu trả hàng & hoàn tiền STK</a></li>
              <li><a href="${escapeHtml(BRAND_CONFIG.fanpageUrl)}" target="_blank" rel="noopener noreferrer">Kết nối Fanpage Facebook</a></li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          <span>© 2026 ${escapeHtml(BRAND_CONFIG.name)}. Tự code hoàn toàn bằng HTML5, CSS3 & Vanilla JavaScript (ES6+).</span>
          <span>Tuân thủ Luật Bảo vệ quyền lợi người tiêu dùng & Nghị định 13/2023/NĐ-CP</span>
        </div>
      </div>
    </footer>
  `;
}

function injectOverlays() {
  if (document.getElementById('cherie-global-overlays')) return;
  const wrap = document.createElement('div');
  wrap.id = 'cherie-global-overlays';
  wrap.innerHTML = `
    <!-- Cart Drawer -->
    <div class="drawer-backdrop" id="cart-drawer-backdrop" aria-hidden="true">
      <aside class="cart-drawer" aria-label="Giỏ hàng của bạn">
        <div class="cart-drawer-header">
          <h2>Giỏ hàng của bạn</h2>
          <button type="button" class="modal-close-btn" id="close-cart-drawer-btn" aria-label="Đóng giỏ hàng">✕</button>
        </div>
        <div class="cart-drawer-body" id="cart-drawer-items"></div>
        <div class="cart-drawer-footer" id="cart-drawer-footer"></div>
      </aside>
    </div>

    <!-- Auth Modal (Sign In: Google, Facebook, Email | Sign Up: Gmail hoặc SĐT) -->
    <div class="modal-backdrop" id="auth-modal-backdrop" aria-hidden="true">
      <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="auth-modal-heading">
        <button type="button" class="modal-close-btn" data-close-modal="auth-modal-backdrop" aria-label="Đóng">✕</button>
        <h2 class="modal-title" id="auth-modal-heading">Chào mừng đến với CHERIÉ BOX</h2>
        <p class="modal-subtitle">Đăng nhập để tích lũy Hạng thành viên VIP, lưu Voucher giảm 5% và theo dõi vận đơn.</p>

        <div class="tab-pills">
          <button type="button" class="tab-pill-btn active" id="auth-tab-signin">Đăng nhập (Sign In)</button>
          <button type="button" class="tab-pill-btn" id="auth-tab-signup">Đăng ký (Sign Up)</button>
        </div>

        <!-- Sign In View -->
        <div id="auth-signin-pane">
          <div class="social-auth-grid">
            <button type="button" class="social-btn" id="btn-social-google">
              <span>🌐</span><span>Google</span>
            </button>
            <button type="button" class="social-btn" id="btn-social-facebook">
              <span>📘</span><span>Facebook</span>
            </button>
          </div>
          <div class="auth-divider">hoặc đăng nhập bằng Email</div>
          <form id="form-signin">
            <div class="form-group">
              <label class="form-label" for="signin-identifier">Email (hoặc SĐT đã đăng ký)</label>
              <input type="text" id="signin-identifier" class="form-control" value="minhkhue.ftu@gmail.com" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="signin-password">Mật khẩu</label>
              <input type="password" id="signin-password" class="form-control" value="Password123" required />
            </div>
            <button type="submit" class="btn btn-primary" style="width:100%;">Đăng nhập ngay</button>
          </form>
        </div>

        <!-- Sign Up View (Gmail hoặc SĐT per Wireframe I) -->
        <div id="auth-signup-pane" style="display:none;">
          <form id="form-signup">
            <div class="form-group">
              <label class="form-label" for="signup-name">Họ và tên hiển thị</label>
              <input type="text" id="signup-name" class="form-control" placeholder="Ví dụ: Lê Minh Anh" required />
            </div>
            <div class="form-group">
              <label class="form-label">Chọn phương thức đăng ký</label>
              <div class="tab-pills" style="margin-bottom:0.5rem;">
                <button type="button" class="tab-pill-btn active" data-signup-method="gmail">Đăng ký bằng Gmail</button>
                <button type="button" class="tab-pill-btn" data-signup-method="phone">Đăng ký bằng SĐT</button>
              </div>
              <input type="hidden" id="signup-method-input" value="gmail" />
              <input type="text" id="signup-contact" class="form-control" placeholder="tenban@gmail.com" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="signup-password">Tạo mật khẩu (tối thiểu 6 ký tự)</label>
              <input type="password" id="signup-password" class="form-control" placeholder="••••••••" required />
            </div>
            <button type="submit" class="btn btn-primary" style="width:100%;">Hoàn tất Đăng ký</button>
          </form>
        </div>
      </div>
    </div>

    <!-- Account Management Modal (Thông tin TK | Cài đặt | Đổi tên TK | Đổi mật khẩu) -->
    <div class="modal-backdrop" id="account-modal-backdrop" aria-hidden="true">
      <div class="modal-card modal-lg" role="dialog" aria-modal="true" aria-labelledby="account-modal-heading">
        <button type="button" class="modal-close-btn" data-close-modal="account-modal-backdrop" aria-label="Đóng">✕</button>
        <h2 class="modal-title" id="account-modal-heading">Quản lý Tài khoản Khách hàng</h2>
        <div id="account-modal-content"></div>
      </div>
    </div>

    <!-- QR Code Share Modal for Classroom Presentation -->
    <div class="modal-backdrop" id="qr-modal-backdrop" aria-hidden="true">
      <div class="modal-card" style="text-align:center;" role="dialog" aria-modal="true">
        <button type="button" class="modal-close-btn" data-close-modal="qr-modal-backdrop" aria-label="Đóng">✕</button>
        <h2 class="modal-title">Trải nghiệm CHERIÉ BOX Trực tiếp</h2>
        <p class="modal-subtitle">Quét mã QR hoặc truy cập đường dẫn bên dưới để trải nghiệm giao diện Mobile & Desktop.</p>
        <div id="qr-svg-box" style="display:flex; justify-content:center; margin-block:1rem;"></div>
        <div id="qr-url-display" style="font-size:var(--text-xs); background:var(--bg-sand); padding:0.6rem; border-radius:var(--radius-xs); word-break:break-all; font-weight:600;"></div>
      </div>
    </div>

    <!-- Presenter Demo Mode Widget -->
    <div class="demo-widget" id="presenter-demo-widget">
      <div class="demo-panel" id="presenter-demo-panel">
        <div class="demo-panel-title">🎓 Chế độ Demo Thuyết trình (7–8 phút)</div>
        <p class="demo-panel-desc">Kích hoạt nhanh các trạng thái hệ thống ngay trên lớp để trình diễn mượt toàn bộ 7 phần wireframe:</p>
        <div class="demo-btn-stack">
          <button type="button" class="demo-action-btn" id="demo-btn-quick-vip">
            👑 1. Đăng nhập nhanh khách VIP Vàng (Mục II)
          </button>
          <button type="button" class="demo-action-btn" id="demo-btn-deliver-latest">
            📦 2. Giả lập Giao thành công đơn mới nhất & bắn Noti tặng Voucher 5% (Mục VI–VII)
          </button>
          <button type="button" class="demo-action-btn" id="demo-btn-show-qr">
            📱 3. Hiện Mã QR Website cho Giảng viên & Lớp
          </button>
          <button type="button" class="demo-action-btn" id="demo-btn-reset">
            🔄 4. Khôi phục dữ liệu mẫu ban đầu
          </button>
        </div>
      </div>
      <button type="button" class="demo-fab" id="presenter-demo-toggle">
        <span>🎓</span>
        <span>Demo Mode</span>
      </button>
    </div>
  `;
  document.body.appendChild(wrap);
}

export function openAuthModal(defaultTab = 'signin') {
  const backdrop = document.getElementById('auth-modal-backdrop');
  if (!backdrop) return;
  backdrop.classList.add('open');
  switchAuthTab(defaultTab);
}

function switchAuthTab(tab) {
  const btnIn = document.getElementById('auth-tab-signin');
  const btnUp = document.getElementById('auth-tab-signup');
  const paneIn = document.getElementById('auth-signin-pane');
  const paneUp = document.getElementById('auth-signup-pane');
  if (!btnIn || !paneIn) return;
  if (tab === 'signup') {
    btnUp.classList.add('active');
    btnIn.classList.remove('active');
    paneUp.style.display = 'block';
    paneIn.style.display = 'none';
  } else {
    btnIn.classList.add('active');
    btnUp.classList.remove('active');
    paneIn.style.display = 'block';
    paneUp.style.display = 'none';
  }
}

export function openAccountModal(section = 'profile') {
  const state = getState();
  if (!state.currentUser) {
    openAuthModal('signin');
    return;
  }
  const backdrop = document.getElementById('account-modal-backdrop');
  const container = document.getElementById('account-modal-content');
  if (!backdrop || !container) return;

  const user = state.currentUser;
  const { current: vip, nextTier } = getVipTierBySpent(user.totalSpent);
  const progressPct = nextTier
    ? Math.min(100, Math.round((user.totalSpent / nextTier.minSpent) * 100))
    : 100;

  const tabsHtml = `
    <div class="tab-pills" style="flex-wrap:wrap;">
      <button type="button" class="tab-pill-btn ${section === 'profile' ? 'active' : ''}" data-acc-sec="profile">Thông tin tài khoản</button>
      <button type="button" class="tab-pill-btn ${section === 'settings' ? 'active' : ''}" data-acc-sec="settings">Cài đặt</button>
      <button type="button" class="tab-pill-btn ${section === 'rename' ? 'active' : ''}" data-acc-sec="rename">Đổi tên tài khoản</button>
      <button type="button" class="tab-pill-btn ${section === 'password' ? 'active' : ''}" data-acc-sec="password">Đổi mật khẩu</button>
    </div>
  `;

  let bodyHtml = '';
  if (section === 'profile') {
    const activeVouchers = state.vouchers.filter((v) => !v.used);
    bodyHtml = `
      <div style="background:var(--bg-sand); padding:1.1rem; border-radius:var(--radius-md); margin-bottom:1.1rem;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
          <div>
            <strong style="font-size:var(--text-md);">${vip.icon} ${escapeHtml(vip.name)}</strong>
            <p style="font-size:var(--text-xs); color:var(--text-secondary);">Chi tiêu tích lũy: <strong>${formatVND(user.totalSpent)}</strong> • Ưu đãi tự động: <strong>Giảm ${vip.discountPct}%</strong></p>
          </div>
          <a href="./info.html?page=vip-program" class="btn btn-secondary btn-sm">Quyền lợi VIP</a>
        </div>
        <div style="height:8px; background:var(--bg-surface); border-radius:99px; overflow:hidden; margin-top:0.65rem;">
          <div style="height:100%; width:${progressPct}%; background:var(--brand-gold);"></div>
        </div>
        <p style="font-size:11.5px; color:var(--text-secondary); margin-top:0.35rem;">
          ${nextTier ? `Còn ${formatVND(nextTier.minSpent - user.totalSpent)} nữa để thăng lên ${nextTier.icon} ${nextTier.name}` : 'Bạn đang ở hạng thành viên cao nhất của Cherié Box!'}
        </p>
      </div>

      <div class="form-row-2" style="margin-bottom:1rem;">
        <div style="padding:0.75rem; border:1px solid var(--border-subtle); border-radius:var(--radius-sm);">
          <span style="font-size:11.5px; color:var(--text-muted);">Họ tên tài khoản</span>
          <strong style="display:block;">${escapeHtml(user.name)}</strong>
        </div>
        <div style="padding:0.75rem; border:1px solid var(--border-subtle); border-radius:var(--radius-sm);">
          <span style="font-size:11.5px; color:var(--text-muted);">Liên hệ (Email / SĐT)</span>
          <strong style="display:block;">${escapeHtml(user.email)} • ${escapeHtml(user.phone)}</strong>
        </div>
      </div>

      <h3 style="font-size:var(--text-sm); font-weight:700; margin-bottom:0.5rem;">🎟️ Ví Voucher khả dụng (${activeVouchers.length})</h3>
      <div class="voucher-wallet-list" style="margin-bottom:1.1rem;">
        ${
          activeVouchers.length
            ? activeVouchers
                .map(
                  (v) => `
                <div class="voucher-ticket">
                  <div>
                    <strong>${escapeHtml(v.code)}</strong> — ${escapeHtml(v.desc)}
                  </div>
                  <span class="badge badge-wholesale">Giảm ${v.discountPct}%</span>
                </div>`
                )
                .join('')
            : '<p style="font-size:var(--text-xs); color:var(--text-muted);">Hiện chưa có voucher khả dụng.</p>'
        }
      </div>

      <h3 style="font-size:var(--text-sm); font-weight:700; margin-bottom:0.5rem;">📦 Đơn hàng gần đây (${state.orders.length})</h3>
      <div style="display:flex; flex-direction:column; gap:0.5rem;">
        ${state.orders
          .slice(0, 4)
          .map(
            (o) => `
            <div style="display:flex; justify-content:space-between; align-items:center; padding:0.65rem 0.85rem; border:1px solid var(--border-subtle); border-radius:var(--radius-sm); font-size:var(--text-xs);">
              <div>
                <strong>#${escapeHtml(o.orderId)}</strong> • Vận đơn: <a href="./tracking.html?code=${encodeURIComponent(o.trackingCode)}" style="color:var(--brand-primary); font-weight:600;">${escapeHtml(o.trackingCode)}</a>
                <div style="color:var(--text-secondary);">${formatVND(o.total)} • ${o.status === 'delivered' ? 'Đã giao thành công' : 'Đang vận chuyển'}</div>
              </div>
              <a href="./tracking.html?code=${encodeURIComponent(o.trackingCode)}" class="btn btn-secondary btn-sm">Theo dõi</a>
            </div>
          `
          )
          .join('')}
      </div>
    `;
  } else if (section === 'settings') {
    bodyHtml = `
      <form id="form-acc-settings">
        <div class="form-group">
          <label class="form-label" for="acc-set-phone">Số điện thoại liên hệ</label>
          <input type="text" id="acc-set-phone" class="form-control" value="${escapeHtml(user.phone)}" required />
        </div>
        <div class="form-group">
          <label class="form-label" for="acc-set-address">Địa chỉ nhận hàng mặc định</label>
          <textarea id="acc-set-address" class="form-control" required>${escapeHtml(user.defaultAddress)}</textarea>
        </div>
        <div class="form-group" style="display:flex; flex-direction:column; gap:0.45rem;">
          <label style="display:flex; align-items:center; gap:0.5rem; font-size:var(--text-sm);">
            <input type="checkbox" id="acc-set-push" ${user.settings?.orderPushNoti ? 'checked' : ''} />
            Nhận thông báo đẩy mã vận đơn & nhắc đánh giá nhận Voucher 5%
          </label>
          <label style="display:flex; align-items:center; gap:0.5rem; font-size:var(--text-sm);">
            <input type="checkbox" id="acc-set-promo" ${user.settings?.promoEmails ? 'checked' : ''} />
            Nhận bản tin ưu đãi mùa lễ & quà tặng VIP qua Email
          </label>
        </div>
        <button type="submit" class="btn btn-primary">Lưu cài đặt tài khoản</button>
      </form>
    `;
  } else if (section === 'rename') {
    bodyHtml = `
      <form id="form-acc-rename">
        <div class="form-group">
          <label class="form-label">Tên tài khoản hiện tại</label>
          <input type="text" class="form-control" value="${escapeHtml(user.name)}" disabled />
        </div>
        <div class="form-group">
          <label class="form-label" for="acc-new-name">Tên hiển thị mới</label>
          <input type="text" id="acc-new-name" class="form-control" placeholder="Nhập tên mới của bạn..." required />
        </div>
        <button type="submit" class="btn btn-primary">Cập nhật tên tài khoản</button>
      </form>
    `;
  } else if (section === 'password') {
    bodyHtml = `
      <form id="form-acc-password">
        <div class="form-group">
          <label class="form-label" for="acc-old-pass">Mật khẩu hiện tại (Mặc định mẫu: Password123)</label>
          <input type="password" id="acc-old-pass" class="form-control" required />
        </div>
        <div class="form-group">
          <label class="form-label" for="acc-new-pass">Mật khẩu mới (tối thiểu 6 ký tự)</label>
          <input type="password" id="acc-new-pass" class="form-control" required />
        </div>
        <button type="submit" class="btn btn-primary">Đổi mật khẩu</button>
      </form>
    `;
  }

  container.innerHTML = tabsHtml + bodyHtml;
  backdrop.classList.add('open');

  container.querySelectorAll('[data-acc-sec]').forEach((btn) => {
    btn.addEventListener('click', () => openAccountModal(btn.dataset.accSec));
  });

  const formSettings = document.getElementById('form-acc-settings');
  if (formSettings) {
    formSettings.addEventListener('submit', (e) => {
      e.preventDefault();
      try {
        updateAccountProfileAndSettings({
          phone: document.getElementById('acc-set-phone').value,
          defaultAddress: document.getElementById('acc-set-address').value,
          orderPushNoti: document.getElementById('acc-set-push').checked,
          promoEmails: document.getElementById('acc-set-promo').checked
        });
        showToast('Đã lưu cài đặt tài khoản & địa chỉ mặc định!');
        openAccountModal('profile');
      } catch (err) {
        showToast(err.message);
      }
    });
  }

  const formRename = document.getElementById('form-acc-rename');
  if (formRename) {
    formRename.addEventListener('submit', (e) => {
      e.preventDefault();
      try {
        updateAccountName(document.getElementById('acc-new-name').value);
        showToast('Đã đổi tên tài khoản thành công!');
        openAccountModal('profile');
      } catch (err) {
        showToast(err.message);
      }
    });
  }

  const formPass = document.getElementById('form-acc-password');
  if (formPass) {
    formPass.addEventListener('submit', (e) => {
      e.preventDefault();
      try {
        updateAccountPassword(
          document.getElementById('acc-old-pass').value,
          document.getElementById('acc-new-pass').value
        );
        showToast('Đã đổi mật khẩu an toàn thành công!');
        openAccountModal('profile');
      } catch (err) {
        showToast(err.message);
      }
    });
  }
}

export function openCartDrawer() {
  const backdrop = document.getElementById('cart-drawer-backdrop');
  if (backdrop) backdrop.classList.add('open');
}

function syncDynamicHeaderAndCart() {
  const state = getState();
  const authSlot = document.getElementById('header-auth-slot');
  const cartBadge = document.getElementById('header-cart-badge');
  const notiBadge = document.getElementById('header-noti-badge');
  const notiList = document.getElementById('header-noti-list');

  // 1. Auth vs Logged-in Account + VIP Tier icon next to account
  if (authSlot) {
    if (!state.currentUser) {
      authSlot.innerHTML = `
        <div class="auth-trigger-wrap">
          <button type="button" class="signin-trigger-btn" id="header-signin-trigger">
            <span>👤</span>
            <span>Sign In</span>
          </button>
          <!-- Bấm vào Sign In có 2 option: Sign In và Sign Up -->
          <div class="auth-choice-popover" id="header-auth-choice-popover">
            <div class="auth-choice-caption">Tài khoản khách hàng Cherié Box</div>
            <button type="button" class="btn btn-primary btn-sm" id="popover-choose-signin">Đăng nhập (Sign In)</button>
            <button type="button" class="btn btn-secondary btn-sm" id="popover-choose-signup">Đăng ký mới (Sign Up)</button>
          </div>
        </div>
      `;
    } else {
      const user = state.currentUser;
      const { current: vip } = getVipTierBySpent(user.totalSpent);
      authSlot.innerHTML = `
        <div class="logged-in-group">
          <!-- Icon Hạng thành viên nằm ngay bên cạnh tài khoản khách hàng -->
          <button type="button" class="vip-tier-pill" id="header-vip-badge-btn" title="Hạng thành viên hiện tại: ${escapeHtml(vip.name)}">
            <span>${vip.icon}</span>
            <span>${escapeHtml(vip.shortLabel)}</span>
          </button>

          <!-- Tài khoản khách hàng: bấm vào trải thông tin xuống đủ 5 mục -->
          <div class="account-cluster-wrap">
            <button type="button" class="account-trigger-btn" id="header-account-trigger">
              <span class="account-avatar">${escapeHtml(getAvatarInitials(user.name))}</span>
              <span class="account-name-short">${escapeHtml(user.name)}</span>
              <span style="font-size:10px; opacity:0.65;">▾</span>
            </button>
            <div class="dropdown-panel" id="header-account-dropdown">
              <div class="dropdown-user-header">
                <strong>${escapeHtml(user.name)}</strong>
                <span>${vip.icon} ${escapeHtml(vip.name)} • Giảm ${vip.discountPct}%</span>
              </div>
              <button type="button" class="dropdown-menu-item" data-open-acc="profile">👤 Thông tin tài khoản</button>
              <button type="button" class="dropdown-menu-item" data-open-acc="settings">⚙️ Cài đặt</button>
              <button type="button" class="dropdown-menu-item" data-open-acc="rename">✏️ Đổi tên tài khoản</button>
              <button type="button" class="dropdown-menu-item" data-open-acc="password">🔒 Đổi mật khẩu</button>
              <button type="button" class="dropdown-menu-item danger" id="header-logout-btn">🚪 Đăng xuất</button>
            </div>
          </div>
        </div>
      `;
    }
  }

  // 2. Badges
  const totals = getCartTotals();
  if (cartBadge) {
    cartBadge.textContent = totals.totalCount;
    cartBadge.classList.toggle('hidden', totals.totalCount === 0);
  }

  const unreadCount = state.notifications.filter((n) => n.unread).length;
  if (notiBadge) {
    notiBadge.textContent = unreadCount;
    notiBadge.classList.toggle('hidden', unreadCount === 0);
  }

  // 3. Notification Bell List
  if (notiList) {
    if (!state.notifications.length) {
      notiList.innerHTML = `<p style="padding:1.5rem; text-align:center; font-size:var(--text-xs); color:var(--text-muted);">Chưa có thông báo mới.</p>`;
    } else {
      notiList.innerHTML = state.notifications
        .map((n) => {
          const icon =
            n.type === 'shipping' ? '🚚' : n.type === 'review_invite' ? '⭐' : n.type === 'voucher_reward' ? '🎟️' : '🔔';
          return `
            <div class="noti-item ${n.unread ? 'unread' : ''}" data-noti-id="${escapeHtml(n.id)}" data-noti-link="${escapeHtml(n.link || './index.html')}">
              <div class="noti-icon">${icon}</div>
              <div class="noti-body">
                <div class="noti-title">${escapeHtml(n.title)}</div>
                <div class="noti-desc">${escapeHtml(n.message)}</div>
                ${n.ctaText ? `<span class="noti-cta">${escapeHtml(n.ctaText)}</span>` : ''}
                <div class="noti-time">${escapeHtml(n.createdAt)}</div>
              </div>
            </div>
          `;
        })
        .join('');
    }
  }

  // 4. Cart Drawer Contents
  const cartItemsEl = document.getElementById('cart-drawer-items');
  const cartFooterEl = document.getElementById('cart-drawer-footer');
  if (cartItemsEl && cartFooterEl) {
    if (!state.cart.length) {
      cartItemsEl.innerHTML = `
        <div style="text-align:center; padding:3rem 1rem;">
          <div style="font-size:2.4rem; margin-bottom:0.5rem;">🎁</div>
          <p style="font-weight:600; margin-bottom:0.35rem;">Giỏ quà của bạn đang trống</p>
          <p style="font-size:var(--text-xs); color:var(--text-secondary); margin-bottom:1.2rem;">Hãy chọn một set quà và tự tay khắc tên lên nắp hộp nhé!</p>
          <a href="./products.html" class="btn btn-primary btn-sm">Khám phá Sản phẩm</a>
        </div>
      `;
      cartFooterEl.innerHTML = '';
    } else {
      cartItemsEl.innerHTML = state.cart
        .map(
          (item) => `
          <div class="cart-item">
            <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.productName)}" class="cart-item-img" />
            <div class="cart-item-info">
              <div class="cart-item-title">${escapeHtml(item.productName)}</div>
              <div class="cart-item-custom">
                <div><strong>Box:</strong> ${escapeHtml(item.boxName)} ${item.boxFee ? `(+${formatVND(item.boxFee)})` : ''}</div>
                ${item.boxEngraving ? `<div><strong>Tên trên Box:</strong> "${escapeHtml(item.boxEngraving)}"</div>` : ''}
                ${item.cardMessage ? `<div><strong>Thiệp:</strong> "${escapeHtml(item.cardMessage)}"</div>` : ''}
                <div style="color:var(--brand-sage); font-weight:600;">${escapeHtml(item.wholesaleLabel)}</div>
              </div>
              <div class="cart-item-bottom">
                <div class="qty-stepper">
                  <button type="button" data-cart-dec="${escapeHtml(item.cartItemId)}" aria-label="Giảm số lượng">−</button>
                  <span>${item.quantity}</span>
                  <button type="button" data-cart-inc="${escapeHtml(item.cartItemId)}" aria-label="Tăng số lượng">+</button>
                </div>
                <strong style="font-size:var(--text-sm); color:var(--brand-primary);">
                  ${formatVND((item.unitPrice + item.boxFee) * item.quantity)}
                </strong>
                <button type="button" data-cart-rm="${escapeHtml(item.cartItemId)}" style="font-size:var(--text-xs); color:var(--text-muted);" title="Xóa">✕</button>
              </div>
            </div>
          </div>
        `
        )
        .join('');

      cartFooterEl.innerHTML = `
        ${
          totals.vipDiscount > 0
            ? `<div style="display:flex; justify-content:space-between; font-size:var(--text-xs); color:var(--brand-sage); margin-bottom:0.35rem;">
                <span>Đặc quyền thành viên VIP (-${totals.vipPct}%):</span>
                <span>-${formatVND(totals.vipDiscount)}</span>
              </div>`
            : ''
        }
        <div class="cart-summary-row">
          <span>Tạm tính (${totals.totalCount} hộp):</span>
          <span style="color:var(--brand-primary);">${formatVND(totals.itemsSubtotal - totals.vipDiscount)}</span>
        </div>
        <a href="./checkout.html" class="btn btn-primary" style="width:100%;" id="cart-go-checkout-btn">
          Tiến hành Đặt hàng & Áp Voucher →
        </a>
      `;
    }
  }
}

function bindHeaderEvents() {
  // Delegated click handling for dynamic header popovers, cart, modals & demo widget
  document.addEventListener('click', (e) => {
    const signInTrigger = e.target.closest('#header-signin-trigger');
    const authChoicePopover = document.getElementById('header-auth-choice-popover');
    if (signInTrigger && authChoicePopover) {
      e.stopPropagation();
      closeAllHeaderDropdowns('auth-choice');
      authChoicePopover.classList.toggle('open');
      return;
    }

    if (e.target.closest('#popover-choose-signin')) {
      closeAllHeaderDropdowns();
      openAuthModal('signin');
      return;
    }
    if (e.target.closest('#popover-choose-signup')) {
      closeAllHeaderDropdowns();
      openAuthModal('signup');
      return;
    }

    const vipBtn = e.target.closest('#header-vip-badge-btn');
    if (vipBtn) {
      openAccountModal('profile');
      return;
    }

    const accTrigger = e.target.closest('#header-account-trigger');
    const accDropdown = document.getElementById('header-account-dropdown');
    if (accTrigger && accDropdown) {
      e.stopPropagation();
      closeAllHeaderDropdowns('account');
      accDropdown.classList.toggle('open');
      return;
    }

    const openAccItem = e.target.closest('[data-open-acc]');
    if (openAccItem) {
      closeAllHeaderDropdowns();
      openAccountModal(openAccItem.dataset.openAcc);
      return;
    }

    if (e.target.closest('#header-logout-btn')) {
      closeAllHeaderDropdowns();
      logoutUser();
      showToast('Đã đăng xuất khỏi tài khoản.');
      return;
    }

    const notiBtn = e.target.closest('#header-noti-btn');
    const notiPanel = document.getElementById('header-noti-panel');
    if (notiBtn && notiPanel) {
      e.stopPropagation();
      closeAllHeaderDropdowns('noti');
      notiPanel.classList.toggle('open');
      return;
    }

    if (e.target.closest('#mark-all-noti-read-btn')) {
      e.stopPropagation();
      markAllNotificationsRead();
      return;
    }

    const notiItem = e.target.closest('[data-noti-id]');
    if (notiItem) {
      markNotificationRead(notiItem.dataset.notiId);
      window.location.href = notiItem.dataset.notiLink;
      return;
    }

    if (e.target.closest('#header-cart-btn')) {
      openCartDrawer();
      return;
    }

    if (e.target.closest('#close-cart-drawer-btn') || e.target.id === 'cart-drawer-backdrop') {
      document.getElementById('cart-drawer-backdrop')?.classList.remove('open');
      return;
    }

    const decBtn = e.target.closest('[data-cart-dec]');
    if (decBtn) {
      updateCartItemQty(decBtn.dataset.cartDec, -1);
      return;
    }
    const incBtn = e.target.closest('[data-cart-inc]');
    if (incBtn) {
      updateCartItemQty(incBtn.dataset.cartInc, 1);
      return;
    }
    const rmBtn = e.target.closest('[data-cart-rm]');
    if (rmBtn) {
      removeCartItem(rmBtn.dataset.cartRm);
      return;
    }

    const closeModalBtn = e.target.closest('[data-close-modal]');
    if (closeModalBtn) {
      document.getElementById(closeModalBtn.dataset.closeModal)?.classList.remove('open');
      return;
    }
    if (e.target.classList.contains('modal-backdrop')) {
      e.target.classList.remove('open');
      return;
    }

    // Close open header popovers when clicking outside
    if (!e.target.closest('.noti-wrap') && !e.target.closest('.account-cluster-wrap') && !e.target.closest('.auth-trigger-wrap') && !e.target.closest('.search-box-wrap')) {
      closeAllHeaderDropdowns();
    }
  });

  // Live Search Autocomplete
  const searchInput = document.getElementById('global-search-input');
  const searchSuggest = document.getElementById('global-search-suggestions');
  if (searchInput && searchSuggest) {
    searchInput.addEventListener('input', () => {
      const kw = searchInput.value.trim().toLowerCase();
      if (!kw) {
        searchSuggest.classList.remove('open');
        return;
      }
      const matches = getAllProducts()
        .filter(
          (p) =>
            p.name.toLowerCase().includes(kw) ||
            p.summary.toLowerCase().includes(kw) ||
            p.itemsInside.some((it) => it.toLowerCase().includes(kw))
        )
        .slice(0, 5);

      if (!matches.length) {
        searchSuggest.innerHTML = `<div style="padding:0.8rem 1rem; font-size:var(--text-xs); color:var(--text-muted);">Không tìm thấy hộp quà khớp với "${escapeHtml(searchInput.value)}".</div>`;
      } else {
        searchSuggest.innerHTML = matches
          .map(
            (m) => `
            <a href="./product.html?id=${encodeURIComponent(m.id)}" class="search-suggestion-item">
              <img src="${escapeHtml(m.images[0])}" alt="" class="search-suggestion-thumb" />
              <div class="search-suggestion-meta">
                <div class="search-suggestion-title">${escapeHtml(m.name)}</div>
                <div class="search-suggestion-price">${formatVND(m.basePrice)}</div>
              </div>
            </a>
          `
          )
          .join('');
      }
      searchSuggest.classList.add('open');
    });
  }

  // Auth Modal Interactions
  document.getElementById('auth-tab-signin')?.addEventListener('click', () => switchAuthTab('signin'));
  document.getElementById('auth-tab-signup')?.addEventListener('click', () => switchAuthTab('signup'));

  document.querySelectorAll('[data-signup-method]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-signup-method]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const method = btn.dataset.signupMethod;
      document.getElementById('signup-method-input').value = method;
      const contactInput = document.getElementById('signup-contact');
      contactInput.placeholder = method === 'phone' ? 'Nhập SĐT (ví dụ: 0908123456)' : 'tenban@gmail.com';
    });
  });

  document.getElementById('btn-social-google')?.addEventListener('click', () => {
    const user = loginWithSocialProvider('google');
    document.getElementById('auth-modal-backdrop')?.classList.remove('open');
    showToast(`Đã đăng nhập Google: Xin chào ${user.name}!`);
  });

  document.getElementById('btn-social-facebook')?.addEventListener('click', () => {
    const user = loginWithSocialProvider('facebook');
    document.getElementById('auth-modal-backdrop')?.classList.remove('open');
    showToast(`Đã đăng nhập Facebook: Xin chào ${user.name}!`);
  });

  document.getElementById('form-signin')?.addEventListener('submit', (e) => {
    e.preventDefault();
    try {
      const user = loginWithCredentials({
        identifier: document.getElementById('signin-identifier').value,
        password: document.getElementById('signin-password').value
      });
      document.getElementById('auth-modal-backdrop')?.classList.remove('open');
      showToast(`Chào mừng trở lại, ${user.name}!`);
    } catch (err) {
      showToast(err.message);
    }
  });

  document.getElementById('form-signup')?.addEventListener('submit', (e) => {
    e.preventDefault();
    try {
      const user = registerAccount({
        name: document.getElementById('signup-name').value,
        method: document.getElementById('signup-method-input').value,
        contact: document.getElementById('signup-contact').value,
        password: document.getElementById('signup-password').value
      });
      document.getElementById('auth-modal-backdrop')?.classList.remove('open');
      showToast(`Đăng ký thành công! Chào mừng ${user.name} đến với CHERIÉ BOX.`);
    } catch (err) {
      showToast(err.message);
    }
  });

  // Presenter Demo Mode Widget
  const demoToggle = document.getElementById('presenter-demo-toggle');
  const demoPanel = document.getElementById('presenter-demo-panel');
  demoToggle?.addEventListener('click', (e) => {
    e.stopPropagation();
    demoPanel?.classList.toggle('open');
  });

  document.getElementById('demo-btn-quick-vip')?.addEventListener('click', () => {
    const user = loginWithSocialProvider('google');
    demoPanel?.classList.remove('open');
    showToast(`👑 Đã chuyển sang tài khoản mẫu ${user.name} (Hạng Vàng VIP)!`);
  });

  document.getElementById('demo-btn-deliver-latest')?.addEventListener('click', () => {
    try {
      const updated = advanceOrderToDelivered();
      demoPanel?.classList.remove('open');
      showToast(`📦 Đơn #${updated.orderId} đã chuyển sang Giao thành công! Bấm chuông 🔔 để nhận lời mời Review giảm 5%.`);
    } catch (err) {
      showToast(err.message);
    }
  });

  document.getElementById('demo-btn-show-qr')?.addEventListener('click', () => {
    demoPanel?.classList.remove('open');
    const qrBackdrop = document.getElementById('qr-modal-backdrop');
    const urlText = window.location.origin + window.location.pathname.replace(/[^/]*$/, 'index.html');
    document.getElementById('qr-url-display').textContent = urlText;
    document.getElementById('qr-svg-box').innerHTML = renderStylizedQrBadge(urlText);
    qrBackdrop?.classList.add('open');
  });

  document.getElementById('demo-btn-reset')?.addEventListener('click', () => {
    resetDemoState();
    demoPanel?.classList.remove('open');
    showToast('🔄 Đã khôi phục dữ liệu mẫu về trạng thái ban đầu!');
    setTimeout(() => window.location.reload(), 500);
  });
}

function closeAllHeaderDropdowns(except = '') {
  if (except !== 'auth-choice') document.getElementById('header-auth-choice-popover')?.classList.remove('open');
  if (except !== 'account') document.getElementById('header-account-dropdown')?.classList.remove('open');
  if (except !== 'noti') document.getElementById('header-noti-panel')?.classList.remove('open');
  document.getElementById('global-search-suggestions')?.classList.remove('open');
}

function renderStylizedQrBadge(url) {
  // Deterministic visual QR matrix + official API image fallback when online
  const encoded = encodeURIComponent(url);
  return `
    <div style="padding:1rem; background:#fff; border:2px solid var(--border-subtle); border-radius:var(--radius-md); display:inline-block;">
      <img
        src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encoded}"
        alt="QR Code truy cập CHERIÉ BOX"
        width="190"
        height="190"
        style="margin:0 auto;"
        onerror="this.style.display='none'; this.nextElementSibling.style.display='grid';"
      />
      <div style="display:none; width:190px; height:190px; place-items:center; background:var(--bg-sand); font-size:var(--text-xs); padding:1rem;">
        Mở link bên dưới để truy cập trực tiếp trên trình duyệt
      </div>
    </div>
  `;
}
