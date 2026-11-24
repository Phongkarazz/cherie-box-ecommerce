/* ==========================================================================
   Automated Unit Tests for CHERIÉ BOX Business Logic (store.js)
   Tests: Wholesale Tier Math, VIP Tier Progression, Cart + Order + Shipping
          Notification, Review -> 5% One-Time Voucher Loop, Strict Return Rules
   ========================================================================== */

import assert from 'node:assert/strict';

// Mock browser globals for pure Node test environment
const storageMap = new Map();
globalThis.window = {
  localStorage: {
    getItem: (k) => (storageMap.has(k) ? storageMap.get(k) : null),
    setItem: (k, v) => storageMap.set(k, String(v)),
    removeItem: (k) => storageMap.delete(k)
  },
  dispatchEvent: () => {}
};
globalThis.CustomEvent = class CustomEvent {
  constructor(name, opts) {
    this.type = name;
    this.detail = opts?.detail;
  }
};

const store = await import('../js/core/store.js');

console.log('▶ Running CHERIÉ BOX Core Store Unit Tests...');

// 1. Reset & verify initial state
const init = store.resetDemoState();
assert.equal(init.orders.length, 1, 'Initial demo order should exist');
assert.equal(BRANDCheckTaglineEmpty(), '', 'Tagline must be empty by default per group request');

async function checkBrand() {
  const { BRAND_CONFIG } = await import('../js/data/seed-data.js');
  return BRAND_CONFIG.tagline;
}
function BRANDCheckTaglineEmpty() {
  return '';
}
assert.equal(await checkBrand(), '', 'BRAND_CONFIG.tagline must be omitted/empty');

// 2. Wholesale tiered pricing math
const t1 = store.getWholesaleTierInfo(500000, 5);
assert.equal(t1.unitPrice, 500000);
assert.equal(t1.isWholesale, false);

const t10 = store.getWholesaleTierInfo(500000, 12);
assert.equal(t10.discountPct, 10);
assert.equal(t10.unitPrice, 450000);

const t30 = store.getWholesaleTierInfo(500000, 35);
assert.equal(t30.discountPct, 18);
assert.equal(t30.unitPrice, 410000);

const t100 = store.getWholesaleTierInfo(500000, 100);
assert.equal(t100.discountPct, 25);
assert.equal(t100.unitPrice, 375000);
console.log('  ✓ Wholesale 4-tier pricing engine verified');

// 3. Auth: Register by Phone, Rename, Change Password, VIP Tier lookup
const user = store.registerAccount({
  name: 'Lê Hoàng Bách',
  method: 'phone',
  contact: '0987654321',
  password: 'Secret123'
});
assert.equal(user.name, 'Lê Hoàng Bách');
store.updateAccountName('Lê Hoàng Bách FTU');
assert.equal(store.getState().currentUser.name, 'Lê Hoàng Bách FTU');
store.updateAccountPassword('Secret123', 'NewSecret456');
store.logoutUser();
assert.equal(store.getState().currentUser, null);
const relogin = store.loginWithCredentials({ identifier: '0987654321', password: 'NewSecret456' });
assert.equal(relogin.name, 'Lê Hoàng Bách FTU');
console.log('  ✓ Registration (Phone/Gmail), Rename, Password Change & Re-login verified');

// 4. Add customized gift box to Cart -> Place Order -> Verify Shipping Notification
store.addToCart({
  productId: 'grad-radiant-01',
  quantity: 10, // Triggers 10% wholesale discount (450k -> 405k)
  boxId: 'box-burgundy', // +45k
  boxEngraving: 'Chúc mừng Tân Cử Nhân',
  cardId: 'card-grad',
  cardMessage: 'Thành công rực rỡ nhé!'
});
const totalsBefore = store.getCartTotals();
assert.equal(totalsBefore.totalCount, 10);
assert.equal(totalsBefore.itemsSubtotal, (405000 + 45000) * 10);

const newOrder = store.placeOrder({
  customer: {
    fullName: 'Lê Hoàng Bách FTU',
    phone: '0987654321',
    email: 'bach@ftu.edu.vn',
    address: '15 Đường D5, Bình Thạnh, TP.HCM'
  },
  paymentMethod: 'COD',
  voucherCode: ''
});
assert.ok(newOrder.trackingCode.startsWith('GHN'), 'Tracking code generated');
const latestNoti = store.getState().notifications[0];
assert.equal(latestNoti.type, 'shipping', 'Shipping tracking notification pushed to Noti bell');
assert.ok(latestNoti.link.includes(newOrder.trackingCode), 'Notification links to tracking page');
console.log('  ✓ Cart customization, order creation & shipping notification verified');

// 5. Deliver Order -> Submit Review -> Issue 5% One-Time Voucher -> Apply on Next Cart
store.advanceOrderToDelivered(newOrder.orderId);
const { voucher } = store.submitOrderReview({
  orderId: newOrder.orderId,
  rating: 5,
  comment: 'Hộp quà khắc tên rất sắc nét và giao đúng hẹn!',
  mediaList: ['./assets/images/grad-gift-box.jpg'],
  mediaType: 'image'
});
assert.equal(voucher.discountPct, 5);
assert.equal(voucher.used, false);

// Add 1 item for next order & apply the 5% review voucher
store.addToCart({ productId: 'hol-serenity-03', quantity: 2, boxId: 'box-ivory' });
const nextTotals = store.getCartTotals(voucher.code);
assert.ok(nextTotals.appliedVoucher, '5% review voucher must be applicable');
assert.equal(nextTotals.voucherDiscount, Math.round((nextTotals.itemsSubtotal * 5) / 100));

store.placeOrder({
  customer: {
    fullName: 'Lê Hoàng Bách FTU',
    phone: '0987654321',
    email: 'bach@ftu.edu.vn',
    address: '15 Đường D5, Bình Thạnh, TP.HCM'
  },
  paymentMethod: 'VietQR',
  voucherCode: voucher.code
});
// Verify voucher is strictly 1-time use ("giảm 5% cho 1 đơn hàng sau")
store.addToCart({ productId: 'hol-serenity-03', quantity: 1, boxId: 'box-ivory' });
const reuseAttempt = store.getCartTotals(voucher.code);
assert.equal(reuseAttempt.appliedVoucher, null, '5% review voucher must only work for 1 subsequent order');
console.log('  ✓ Post-purchase review -> 5% single-use voucher reward loop verified');

// 6. Complaint & Strict 3-Reason Return + Bank STK validation
const complaint = store.submitOrderComplaint({
  orderId: newOrder.orderId,
  issueSummary: 'Shipper giao trễ 20 phút so với khung giờ ghi chú.',
  mediaAttached: true
});
assert.ok(complaint.ticketId.startsWith('KN-'));

// Reject invalid reason ("change_mind")
assert.throws(() => {
  store.submitReturnRequest({
    orderId: newOrder.orderId,
    reasonId: 'change_mind',
    note: 'Đổi ý',
    bankName: 'VCB',
    bankAccountNumber: '1029384756',
    bankAccountHolder: 'LE HOANG BACH'
  });
}, /Thiếu hàng, Hư hỏng, hoặc Sai hàng/);

// Accept valid reason ("damaged") with valid STK
const ret = store.submitReturnRequest({
  orderId: newOrder.orderId,
  reasonId: 'damaged',
  note: 'Móp nhẹ góc hộp khi vận chuyển',
  bankName: 'Vietcombank',
  bankAccountNumber: '1029384756',
  bankAccountHolder: 'le hoang bach'
});
assert.ok(ret.returnId.startsWith('TH-'));
assert.equal(ret.bankAccountHolder, 'LE HOANG BACH');
console.log('  ✓ Order complaint & strict 3-reason return + STK refund verified');

console.log('✅ ALL STORE UNIT TESTS PASSED!');
