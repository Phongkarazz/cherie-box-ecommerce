/* ==========================================================================
   CHERIÉ BOX — Centralized Persistent State Engine (LocalStorage + Events)
   Handles: Auth, VIP Tiers, Cart, Wholesale Pricing, Vouchers, Orders,
            Tracking Notifications, Review->5% Voucher Loop, Complaints & Returns
   ========================================================================== */

import { PRODUCTS, BOX_OPTIONS, CARD_TEMPLATES } from '../data/seed-data.js';

const STORAGE_KEY = 'cherie_box_store_v1';

export const VIP_TIERS = [
  { id: 'member', name: 'Thành viên Thân thiết', shortLabel: 'Member', minSpent: 0, discountPct: 0, icon: '🎗️' },
  { id: 'silver', name: 'Hạng Bạc (Silver)', shortLabel: 'VIP Silver', minSpent: 1500000, discountPct: 3, icon: '🥈' },
  { id: 'gold', name: 'Hạng Vàng (Gold)', shortLabel: 'VIP Gold', minSpent: 5000000, discountPct: 5, icon: '👑' },
  { id: 'diamond', name: 'VIP Kim Cương', shortLabel: 'VIP Diamond', minSpent: 15000000, discountPct: 10, icon: '💎' }
];

export const VALID_RETURN_REASONS = [
  { id: 'missing', label: 'Giao thiếu thành phần / thiếu số lượng sản phẩm', valid: true },
  { id: 'damaged', label: 'Sản phẩm bị hư hỏng, vỡ hoặc móp biến dạng khi nhận', valid: true },
  { id: 'wrong_item', label: 'Giao sai hàng / sai mẫu box hoặc sai nội dung khắc tên', valid: true },
  { id: 'change_mind', label: 'Đổi ý / Không còn nhu cầu sử dụng (Không áp dụng đổi trả)', valid: false }
];

export function formatVND(amount) {
  const num = Math.max(0, Math.round(Number(amount) || 0));
  return num.toLocaleString('vi-VN') + 'đ';
}

/* Mục IV Wireframe: Tính đơn giá tự động theo mốc Giá sỉ */
export function getWholesaleTierInfo(basePrice, quantity) {
  const qty = Math.max(1, Number(quantity) || 1);
  if (qty >= 100) {
    return { tierLabel: 'Giá sỉ Tổ chức (100+ hộp)', discountPct: 25, unitPrice: Math.round(basePrice * 0.75), isWholesale: true };
  }
  if (qty >= 30) {
    return { tierLabel: 'Giá sỉ Sự kiện (30–99 hộp)', discountPct: 18, unitPrice: Math.round(basePrice * 0.82), isWholesale: true };
  }
  if (qty >= 10) {
    return { tierLabel: 'Giá sỉ Nhóm/CLB (10–29 hộp)', discountPct: 10, unitPrice: Math.round(basePrice * 0.90), isWholesale: true };
  }
  return { tierLabel: 'Giá bán lẻ (1–9 hộp)', discountPct: 0, unitPrice: basePrice, isWholesale: false };
}

export function getVipTierBySpent(totalSpent = 0) {
  let current = VIP_TIERS[0];
  for (const tier of VIP_TIERS) {
    if (totalSpent >= tier.minSpent) current = tier;
  }
  const nextIdx = VIP_TIERS.indexOf(current) + 1;
  const nextTier = nextIdx < VIP_TIERS.length ? VIP_TIERS[nextIdx] : null;
  return { current, nextTier };
}

function buildInitialState() {
  const defaultDemoOrder = {
    orderId: 'CB-261108',
    trackingCode: 'GHN894261108',
    createdAt: '20/11/2026 14:30',
    status: 'delivered', // 'processing' | 'shipping' | 'delivered'
    customer: {
      fullName: 'Nguyễn Minh Khuê',
      phone: '0908246810',
      email: 'minhkhue.ftu@gmail.com',
      address: 'Cơ sở II ĐH Ngoại Thương, Số 15 Đường D5, Phường 25, Quận Bình Thạnh, TP.HCM'
    },
    paymentMethod: 'VietQR — Chuyển khoản ngân hàng',
    items: [
      {
        productId: 'grad-radiant-01',
        productName: 'Set Quà Tốt Nghiệp "Tân Cử Nhân Rạng Rỡ"',
        image: './assets/images/grad-gift-box.jpg',
        quantity: 2,
        unitPrice: 450000,
        boxId: 'box-burgundy',
        boxName: 'Hộp Nam Châm Đỏ Rượu Vang Đóng Sáp Đồng',
        boxFee: 45000,
        boxEngraving: 'Tân Cử Nhân Minh Khuê',
        cardId: 'card-grad',
        cardName: 'Thiệp Vinh Danh Tân Cử Nhân',
        cardMessage: 'Chúc mừng lễ tốt nghiệp rực rỡ và hành trình mới thật thành công!'
      }
    ],
    subtotal: 990000,
    discountAmount: 0,
    shippingFee: 0,
    total: 990000,
    reviewed: false
  };

  return {
    currentUser: null,
    users: [
      {
        id: 'u-demo-gold',
        name: 'Nguyễn Minh Khuê',
        email: 'minhkhue.ftu@gmail.com',
        phone: '0908246810',
        password: 'Password123',
        provider: 'email',
        totalSpent: 5450000, // Hạng Vàng (VIP Gold)
        defaultAddress: 'Số 15 Đường D5, Phường 25, Quận Bình Thạnh, TP. Hồ Chí Minh',
        savedAddresses: [
          'Số 15 Đường D5, Phường 25, Quận Bình Thạnh, TP. Hồ Chí Minh',
          'Tòa nhà Bitexco, Số 2 Hải Triều, Quận 1, TP. Hồ Chí Minh'
        ],
        settings: {
          orderPushNoti: true,
          promoEmails: true
        }
      }
    ],
    cart: [],
    vouchers: [
      {
        code: 'CHAOCHERIE',
        discountPct: 5,
        maxDiscount: 80000,
        desc: 'Ưu đãi chào mừng khách hàng mới giảm 5% (tối đa 80.000đ)',
        used: false,
        source: 'welcome'
      }
    ],
    orders: [defaultDemoOrder],
    notifications: [
      {
        id: 'noti-init-ship',
        type: 'shipping',
        title: 'Mã vận đơn GHN894261108 — Đơn #CB-261108',
        message: 'Kiện quà của bạn đã được bàn giao cho Giao Hàng Nhanh. Nhấn để theo dõi lộ trình giao hàng.',
        link: './tracking.html?code=GHN894261108',
        ctaText: 'Theo dõi vận đơn →',
        orderId: 'CB-261108',
        trackingCode: 'GHN894261108',
        unread: true,
        createdAt: '21/11/2026 09:15'
      },
      {
        id: 'noti-init-review',
        type: 'review_invite',
        title: 'Đánh giá đơn #CB-261108 — Nhận ngay Voucher giảm 5%!',
        message: 'Đơn hàng #CB-261108 đã giao thành công. Hãy chia sẻ đánh giá kèm hình ảnh để nhận mã giảm 5% cho đơn sau.',
        link: './after-sales.html?tab=review&order=CB-261108',
        ctaText: 'Đánh giá nhận giảm 5% →',
        orderId: 'CB-261108',
        unread: true,
        createdAt: '22/11/2026 16:40'
      }
    ],
    stockOverrides: {},
    customReviews: {}, // { [productId]: [reviewObj, ...] }
    complaints: [],
    returns: []
  };
}

let memoryFallback = null;

export function getState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = buildInitialState();
      saveState(initial, false);
      return initial;
    }
    return JSON.parse(raw);
  } catch {
    if (!memoryFallback) memoryFallback = buildInitialState();
    return memoryFallback;
  }
}

export function saveState(nextState, emit = true) {
  memoryFallback = nextState;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
  } catch {
    // Fallback in restricted environments
  }
  if (emit && typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('cherie:statechange', { detail: nextState }));
  }
}

export function resetDemoState() {
  const fresh = buildInitialState();
  saveState(fresh, true);
  return fresh;
}

/* ======================== CATALOG HELPERS ======================== */

export function getAllProducts() {
  const state = getState();
  return PRODUCTS.map((p) => {
    const stock = state.stockOverrides[p.id] !== undefined ? state.stockOverrides[p.id] : p.stock;
    const extraReviews = state.customReviews[p.id] || [];
    const allReviews = [...extraReviews, ...p.reviews];
    const avgRating = allReviews.length
      ? (allReviews.reduce((sum, r) => sum + Number(r.rating || 5), 0) / allReviews.length).toFixed(1)
      : '5.0';
    return {
      ...p,
      stock,
      reviews: allReviews,
      avgRating: Number(avgRating),
      reviewCount: allReviews.length
    };
  });
}

export function getProductById(productId) {
  return getAllProducts().find((p) => p.id === productId) || getAllProducts()[0];
}

/* ======================== AUTH & ACCOUNT ======================== */

export function loginWithCredentials({ identifier, password }) {
  const state = getState();
  const clean = (identifier || '').trim().toLowerCase();
  const user = state.users.find(
    (u) => u.email.toLowerCase() === clean || u.phone === clean
  );
  if (!user) {
    throw new Error('Không tìm thấy tài khoản với Email/SĐT này. Bạn có thể đăng ký mới hoặc bấm đăng nhập Google/Facebook.');
  }
  if (user.password !== password) {
    throw new Error('Mật khẩu chưa chính xác. Vui lòng kiểm tra lại.');
  }
  state.currentUser = { ...user };
  saveState(state);
  return state.currentUser;
}

export function loginWithSocialProvider(provider = 'google') {
  const state = getState();
  const socialProfile =
    provider === 'facebook'
      ? {
          id: 'u-fb-user',
          name: 'Trần Bảo Ngọc',
          email: 'baongoc.fb@cherie-social.vn',
          phone: '0912345678',
          password: 'SocialAuth123',
          provider: 'facebook',
          totalSpent: 2100000, // Hạng Bạc
          defaultAddress: '224 Điện Biên Phủ, Phường Võ Thị Sáu, Quận 3, TP. Hồ Chí Minh',
          savedAddresses: ['224 Điện Biên Phủ, Phường Võ Thị Sáu, Quận 3, TP. Hồ Chí Minh'],
          settings: { orderPushNoti: true, promoEmails: true }
        }
      : {
          ...state.users[0],
          provider: 'google'
        };

  const existingIdx = state.users.findIndex((u) => u.email === socialProfile.email);
  if (existingIdx === -1) {
    state.users.push(socialProfile);
  }
  state.currentUser = existingIdx >= 0 ? { ...state.users[existingIdx] } : socialProfile;
  saveState(state);
  return state.currentUser;
}

export function registerAccount({ name, method, contact, password }) {
  const state = getState();
  const cleanContact = (contact || '').trim();
  if (!name || name.trim().length < 2) {
    throw new Error('Vui lòng nhập họ tên hiển thị hợp lệ.');
  }
  if (method === 'phone') {
    if (!/^0\d{9}$/.test(cleanContact)) {
      throw new Error('Số điện thoại cần gồm 10 chữ số bắt đầu bằng số 0 (ví dụ: 0908123456).');
    }
  } else {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanContact)) {
      throw new Error('Địa chỉ Gmail không đúng định dạng (ví dụ: tenban@gmail.com).');
    }
  }
  if (!password || password.length < 6) {
    throw new Error('Mật khẩu cần tối thiểu 6 ký tự.');
  }

  const dup = state.users.find(
    (u) =>
      (method === 'phone' && u.phone === cleanContact) ||
      (method !== 'phone' && u.email.toLowerCase() === cleanContact.toLowerCase())
  );
  if (dup) {
    throw new Error('Tài khoản Gmail/SĐT này đã được đăng ký trước đó.');
  }

  const newUser = {
    id: 'u-' + Date.now(),
    name: name.trim(),
    email: method === 'phone' ? `${cleanContact}@phone.cheriebox.vn` : cleanContact,
    phone: method === 'phone' ? cleanContact : '0900000000',
    password,
    provider: method,
    totalSpent: 0,
    defaultAddress: '98 Nguyễn Văn Thương, Phường 25, Quận Bình Thạnh, TP. Hồ Chí Minh',
    savedAddresses: ['98 Nguyễn Văn Thương, Phường 25, Quận Bình Thạnh, TP. Hồ Chí Minh'],
    settings: { orderPushNoti: true, promoEmails: true }
  };

  state.users.push(newUser);
  state.currentUser = { ...newUser };
  state.notifications.unshift({
    id: 'noti-welcome-' + Date.now(),
    type: 'account',
    title: 'Chào mừng thành viên mới của CHERIÉ BOX!',
    message: 'Tài khoản của bạn đã sẵn sàng kèm mã ưu đãi CHAOCHERIE giảm 5% trong Ví Voucher.',
    link: './products.html',
    ctaText: 'Khám phá hộp quà →',
    unread: true,
    createdAt: 'Vừa xong'
  });
  saveState(state);
  return state.currentUser;
}

export function logoutUser() {
  const state = getState();
  state.currentUser = null;
  saveState(state);
}

export function updateAccountName(newName) {
  if (!newName || newName.trim().length < 2) {
    throw new Error('Tên tài khoản mới cần từ 2 ký tự trở lên.');
  }
  const state = getState();
  if (!state.currentUser) throw new Error('Vui lòng đăng nhập trước.');
  state.currentUser.name = newName.trim();
  const idx = state.users.findIndex((u) => u.id === state.currentUser.id);
  if (idx >= 0) state.users[idx].name = newName.trim();
  saveState(state);
  return state.currentUser;
}

export function updateAccountPassword(oldPass, newPass) {
  const state = getState();
  if (!state.currentUser) throw new Error('Vui lòng đăng nhập trước.');
  const idx = state.users.findIndex((u) => u.id === state.currentUser.id);
  const currentPass = idx >= 0 ? state.users[idx].password : state.currentUser.password;
  if (oldPass !== currentPass) {
    throw new Error('Mật khẩu hiện tại không chính xác.');
  }
  if (!newPass || newPass.length < 6) {
    throw new Error('Mật khẩu mới cần tối thiểu 6 ký tự.');
  }
  state.currentUser.password = newPass;
  if (idx >= 0) state.users[idx].password = newPass;
  saveState(state);
}

export function updateAccountProfileAndSettings({ phone, defaultAddress, orderPushNoti, promoEmails }) {
  const state = getState();
  if (!state.currentUser) throw new Error('Vui lòng đăng nhập trước.');
  if (phone) state.currentUser.phone = phone.trim();
  if (defaultAddress) {
    const addr = defaultAddress.trim();
    state.currentUser.defaultAddress = addr;
    if (!state.currentUser.savedAddresses.includes(addr)) {
      state.currentUser.savedAddresses.unshift(addr);
    }
  }
  state.currentUser.settings = {
    orderPushNoti: Boolean(orderPushNoti),
    promoEmails: Boolean(promoEmails)
  };
  const idx = state.users.findIndex((u) => u.id === state.currentUser.id);
  if (idx >= 0) state.users[idx] = { ...state.currentUser };
  saveState(state);
  return state.currentUser;
}

/* ======================== SHOPPING CART ======================== */

export function addToCart({
  productId,
  quantity = 1,
  boxId = 'box-ivory',
  boxEngraving = '',
  cardId = 'card-grad',
  cardMessage = '',
  cardFont = 'script'
}) {
  const state = getState();
  const product = getProductById(productId);
  const box = BOX_OPTIONS.find((b) => b.id === boxId) || BOX_OPTIONS[0];
  const card = CARD_TEMPLATES.find((c) => c.id === cardId) || CARD_TEMPLATES[0];
  const qty = Math.max(1, Number(quantity) || 1);

  if (qty > product.stock) {
    throw new Error(`Sản phẩm hiện chỉ còn ${product.stock} hộp trong kho.`);
  }

  const signature = [
    product.id,
    box.id,
    boxEngraving.trim(),
    card.id,
    cardMessage.trim(),
    cardFont
  ].join('||');

  const existing = state.cart.find((item) => item.signature === signature);
  if (existing) {
    existing.quantity = Math.min(product.stock, existing.quantity + qty);
    const tier = getWholesaleTierInfo(product.basePrice, existing.quantity);
    existing.unitPrice = tier.unitPrice;
    existing.wholesaleLabel = tier.tierLabel;
  } else {
    const tier = getWholesaleTierInfo(product.basePrice, qty);
    state.cart.push({
      cartItemId: 'ci-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      signature,
      productId: product.id,
      productName: product.name,
      basePrice: product.basePrice,
      unitPrice: tier.unitPrice,
      wholesaleLabel: tier.tierLabel,
      image: product.images[0],
      quantity: qty,
      boxId: box.id,
      boxName: box.name,
      boxFee: box.fee,
      boxEngraving: boxEngraving.trim(),
      cardId: card.id,
      cardName: card.name,
      cardMessage: cardMessage.trim(),
      cardFont
    });
  }

  saveState(state);
  return state.cart;
}

export function updateCartItemQty(cartItemId, deltaOrExact, isExact = false) {
  const state = getState();
  const idx = state.cart.findIndex((i) => i.cartItemId === cartItemId);
  if (idx === -1) return;
  const item = state.cart[idx];
  const product = getProductById(item.productId);
  const nextQty = isExact ? Number(deltaOrExact) : item.quantity + Number(deltaOrExact);

  if (nextQty <= 0) {
    state.cart.splice(idx, 1);
  } else {
    item.quantity = Math.min(product.stock, nextQty);
    const tier = getWholesaleTierInfo(item.basePrice, item.quantity);
    item.unitPrice = tier.unitPrice;
    item.wholesaleLabel = tier.tierLabel;
  }
  saveState(state);
}

export function removeCartItem(cartItemId) {
  const state = getState();
  state.cart = state.cart.filter((i) => i.cartItemId !== cartItemId);
  saveState(state);
}

export function getCartTotals(voucherCode = '') {
  const state = getState();
  const itemsSubtotal = state.cart.reduce(
    (sum, item) => sum + (item.unitPrice + item.boxFee) * item.quantity,
    0
  );
  const totalCount = state.cart.reduce((sum, item) => sum + item.quantity, 0);

  let vipDiscount = 0;
  let vipPct = 0;
  if (state.currentUser) {
    const { current } = getVipTierBySpent(state.currentUser.totalSpent);
    vipPct = current.discountPct;
    vipDiscount = Math.round((itemsSubtotal * vipPct) / 100);
  }

  let voucherDiscount = 0;
  let appliedVoucher = null;
  if (voucherCode) {
    const clean = voucherCode.trim().toUpperCase();
    const found = state.vouchers.find((v) => v.code.toUpperCase() === clean && !v.used);
    if (found && itemsSubtotal > 0) {
      appliedVoucher = found;
      const rawDiscount = Math.round((itemsSubtotal * found.discountPct) / 100);
      voucherDiscount = found.maxDiscount ? Math.min(found.maxDiscount, rawDiscount) : rawDiscount;
    }
  }

  const shippingFee = itemsSubtotal === 0 || itemsSubtotal >= 500000 || vipPct >= 5 ? 0 : 30000;
  const grandTotal = Math.max(0, itemsSubtotal - vipDiscount - voucherDiscount + shippingFee);

  return {
    totalCount,
    itemsSubtotal,
    vipPct,
    vipDiscount,
    appliedVoucher,
    voucherDiscount,
    shippingFee,
    grandTotal
  };
}

/* ======================== CHECKOUT & SHIPPING NOTI ======================== */

export function placeOrder({ customer, paymentMethod, voucherCode }) {
  const state = getState();
  if (!state.cart.length) {
    throw new Error('Giỏ hàng đang trống. Vui lòng chọn ít nhất 1 sản phẩm.');
  }
  if (!customer?.fullName || !customer?.phone || !customer?.address) {
    throw new Error('Vui lòng điền đầy đủ Họ tên, Số điện thoại và Địa chỉ nhận hàng.');
  }

  const totals = getCartTotals(voucherCode);
  const suffix = String(Math.floor(100000 + Math.random() * 900000));
  const orderId = `CB-${suffix}`;
  const trackingCode = `GHN84${suffix}`;
  const nowStr = new Date().toLocaleString('vi-VN', { hour12: false });

  // Deduct stock
  for (const item of state.cart) {
    const prod = getProductById(item.productId);
    state.stockOverrides[item.productId] = Math.max(0, prod.stock - item.quantity);
  }

  // Mark 1-time voucher as used
  if (totals.appliedVoucher) {
    const vIdx = state.vouchers.findIndex((v) => v.code === totals.appliedVoucher.code);
    if (vIdx >= 0) state.vouchers[vIdx].used = true;
  }

  // Accumulate VIP spending if logged in
  if (state.currentUser) {
    state.currentUser.totalSpent += totals.grandTotal;
    if (customer.address && !state.currentUser.savedAddresses.includes(customer.address)) {
      state.currentUser.savedAddresses.push(customer.address);
    }
    const uIdx = state.users.findIndex((u) => u.id === state.currentUser.id);
    if (uIdx >= 0) state.users[uIdx] = { ...state.currentUser };
  }

  const newOrder = {
    orderId,
    trackingCode,
    createdAt: nowStr,
    status: 'shipping',
    customer,
    paymentMethod,
    items: [...state.cart],
    subtotal: totals.itemsSubtotal,
    discountAmount: totals.vipDiscount + totals.voucherDiscount,
    appliedVoucherCode: totals.appliedVoucher ? totals.appliedVoucher.code : null,
    shippingFee: totals.shippingFee,
    total: totals.grandTotal,
    reviewed: false
  };

  state.orders.unshift(newOrder);
  state.cart = [];

  // Mục VI Wireframe: Thông báo mã vận đơn trên Noti -> dẫn tới web theo dõi đơn
  state.notifications.unshift({
    id: 'noti-ship-' + Date.now(),
    type: 'shipping',
    title: `Mã vận đơn ${trackingCode} — Đơn #${orderId}`,
    message: `Đơn hàng #${orderId} đã có mã vận đơn giao hàng. Nhấn để chuyển tới cổng theo dõi hành trình đơn.`,
    link: `./tracking.html?code=${trackingCode}`,
    ctaText: 'Theo dõi đơn hàng ngay →',
    orderId,
    trackingCode,
    unread: true,
    createdAt: 'Vừa xong'
  });

  saveState(state);
  return newOrder;
}

export function markNotificationRead(notiId) {
  const state = getState();
  const target = state.notifications.find((n) => n.id === notiId);
  if (target) target.unread = false;
  saveState(state);
}

export function markAllNotificationsRead() {
  const state = getState();
  state.notifications.forEach((n) => {
    n.unread = false;
  });
  saveState(state);
}

export function advanceOrderToDelivered(orderIdOrLatest = null) {
  const state = getState();
  const order = orderIdOrLatest
    ? state.orders.find((o) => o.orderId === orderIdOrLatest || o.trackingCode === orderIdOrLatest)
    : state.orders[0];
  if (!order) throw new Error('Chưa có đơn hàng nào để cập nhật trạng thái.');

  order.status = 'delivered';

  // Mục VII Wireframe: Thông báo mời review trên Noti -> giảm 5% cho 1 đơn hàng sau
  const alreadyInvited = state.notifications.some(
    (n) => n.type === 'review_invite' && n.orderId === order.orderId
  );
  if (!alreadyInvited) {
    state.notifications.unshift({
      id: 'noti-rv-' + Date.now(),
      type: 'review_invite',
      title: `Đơn #${order.orderId} đã giao! Đánh giá nhận Voucher giảm 5%`,
      message: 'Cảm ơn bạn đã mua sắm tại Cherié Box. Hãy đánh giá sao & hình ảnh để nhận ngay mã giảm 5% cho 1 đơn sau!',
      link: `./after-sales.html?tab=review&order=${order.orderId}`,
      ctaText: 'Đánh giá nhận mã 5% →',
      orderId: order.orderId,
      unread: true,
      createdAt: 'Vừa xong'
    });
  }

  saveState(state);
  return order;
}

/* ======================== VII. AFTER-SALES FLOWS ======================== */

/* VII.1: Review & đánh giá -> Tặng mã giảm 5% cho 1 đơn hàng sau */
export function submitOrderReview({ orderId, rating, comment, mediaList = [], mediaType = 'image' }) {
  const state = getState();
  const order = state.orders.find((o) => o.orderId.toUpperCase() === (orderId || '').trim().toUpperCase());
  if (!order) {
    throw new Error('Không tìm thấy mã đơn hàng để đánh giá.');
  }
  if (order.reviewed) {
    throw new Error('Đơn hàng này đã được đánh giá và nhận Voucher giảm 5% trước đó.');
  }
  if (!comment || comment.trim().length < 5) {
    throw new Error('Vui lòng chia sẻ cảm nhận tối thiểu 5 ký tự.');
  }

  const authorName = state.currentUser ? state.currentUser.name : order.customer.fullName;
  const vipLabel = state.currentUser
    ? getVipTierBySpent(state.currentUser.totalSpent).current.name
    : 'Khách hàng Đã mua';

  for (const item of order.items) {
    if (!state.customReviews[item.productId]) {
      state.customReviews[item.productId] = [];
    }
    state.customReviews[item.productId].unshift({
      id: 'rv-user-' + Date.now(),
      author: authorName,
      vipBadge: vipLabel,
      rating: Number(rating) || 5,
      date: new Date().toLocaleDateString('vi-VN'),
      boxChosen: item.boxName,
      comment: comment.trim(),
      media: mediaList.length ? mediaList : [item.image],
      mediaType
    });
  }

  order.reviewed = true;

  const rewardCode = 'THANKYOU5-' + Math.random().toString(36).substring(2, 6).toUpperCase();
  const newVoucher = {
    code: rewardCode,
    discountPct: 5,
    maxDiscount: null,
    desc: `Giảm 5% cho 1 đơn hàng tiếp theo (Quà tri ân đánh giá đơn #${order.orderId})`,
    used: false,
    source: 'review_reward'
  };
  state.vouchers.unshift(newVoucher);

  state.notifications.unshift({
    id: 'noti-voucher-' + Date.now(),
    type: 'voucher_reward',
    title: `Tặng bạn mã ${rewardCode} — Giảm 5% đơn tiếp theo!`,
    message: `Cảm ơn đánh giá của bạn cho đơn #${order.orderId}. Mã đã được lưu vào Ví Voucher của bạn.`,
    link: './products.html',
    ctaText: 'Dùng mã mua sắm ngay →',
    unread: true,
    createdAt: 'Vừa xong'
  });

  saveState(state);
  return { order, voucher: newVoucher };
}

/* VII.2: Khiếu nại đơn hàng -> nhập mã đơn, tình trạng gặp phải, hình ảnh/video */
export function submitOrderComplaint({ orderId, issueSummary, mediaAttached }) {
  const state = getState();
  const cleanId = (orderId || '').trim().toUpperCase();
  if (!cleanId) throw new Error('Vui lòng nhập Mã đơn hàng cần khiếu nại.');
  if (!issueSummary || issueSummary.trim().length < 8) {
    throw new Error('Vui lòng mô tả chi tiết tình trạng bạn gặp phải.');
  }

  const ticket = {
    ticketId: 'KN-' + String(Math.floor(1000 + Math.random() * 9000)),
    orderId: cleanId,
    issueSummary: issueSummary.trim(),
    hasMedia: Boolean(mediaAttached),
    status: 'Đang ưu tiên xử lý (Phản hồi trong 2h)',
    createdAt: new Date().toLocaleString('vi-VN', { hour12: false })
  };

  state.complaints.unshift(ticket);
  state.notifications.unshift({
    id: 'noti-kn-' + Date.now(),
    type: 'support',
    title: `Đã tiếp nhận khiếu nại #${ticket.ticketId} cho đơn ${cleanId}`,
    message: 'Bộ phận Chăm sóc khách hàng đã nhận hình ảnh/video minh chứng và sẽ liên hệ lại trong 2 giờ.',
    link: './after-sales.html?tab=complaint',
    ctaText: 'Xem hồ sơ khiếu nại →',
    unread: true,
    createdAt: 'Vừa xong'
  });

  saveState(state);
  return ticket;
}

/* VII.3: Trả hàng -> mã đơn, lý do (chỉ chấp nhận thiếu, hư hỏng, sai hàng) -> xác nhận, nhập STK */
export function submitReturnRequest({ orderId, reasonId, note, bankName, bankAccountNumber, bankAccountHolder }) {
  const state = getState();
  const cleanId = (orderId || '').trim().toUpperCase();
  if (!cleanId) throw new Error('Vui lòng nhập Mã đơn hàng cần trả.');

  const reasonObj = VALID_RETURN_REASONS.find((r) => r.id === reasonId);
  if (!reasonObj || !reasonObj.valid) {
    throw new Error('Chính sách trả hàng chỉ chấp nhận 3 lý do: Thiếu hàng, Hư hỏng, hoặc Sai hàng.');
  }
  if (!bankName || !bankAccountNumber || !bankAccountHolder) {
    throw new Error('Vui lòng nhập đầy đủ Ngân hàng, Số tài khoản (STK) và Tên chủ tài khoản để nhận hoàn tiền.');
  }
  if (!/^\d{6,19}$/.test(bankAccountNumber.replace(/\s+/g, ''))) {
    throw new Error('Số tài khoản ngân hàng chỉ bao gồm chữ số (từ 6–19 số).');
  }

  const retRecord = {
    returnId: 'TH-' + String(Math.floor(1000 + Math.random() * 9000)),
    orderId: cleanId,
    reasonLabel: reasonObj.label,
    note: (note || '').trim(),
    bankName: bankName.trim(),
    bankAccountNumber: bankAccountNumber.replace(/\s+/g, ''),
    bankAccountHolder: bankAccountHolder.trim().toUpperCase(),
    status: 'Đã duyệt điều kiện trả hàng — Đang chuyển khoản hoàn tiền',
    createdAt: new Date().toLocaleString('vi-VN', { hour12: false })
  };

  state.returns.unshift(retRecord);
  state.notifications.unshift({
    id: 'noti-ret-' + Date.now(),
    type: 'return',
    title: `Xác nhận trả hàng #${retRecord.returnId} — Đơn ${cleanId}`,
    message: `Yêu cầu hoàn tiền về STK ${retRecord.bankAccountNumber} (${retRecord.bankName}) đã được xác nhận.`,
    link: './after-sales.html?tab=return',
    ctaText: 'Xem chi tiết hoàn tiền →',
    unread: true,
    createdAt: 'Vừa xong'
  });

  saveState(state);
  return retRecord;
}
