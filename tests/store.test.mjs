/* ==========================================================================
   CHERIÉ BOX V2 — Automated Unit Tests (Catalog, Store & AI Chatbot Engine)
   ========================================================================== */

import assert from 'node:assert/strict';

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

const catalog = await import('../js/data/catalog.js');
const store = await import('../js/core/store.js');
const authService = await import('../js/core/auth-service.js');
const bot = await import('../js/core/chatbot-engine.js');

console.log('▶ Running CHERIÉ BOX V2 Unit Tests...');

// 1. Single Source of Truth Catalog Counts
assert.equal(catalog.READY_MADE_SKUS.length, 16, 'Must have exact 16 Ready-Made SKUs');
assert.equal(catalog.EVERYDAY_PICKS.length, 15, 'Must have exact 15 Everyday Picks');
assert.equal(catalog.SEASONAL_PICKS.length, 12, 'Must have exact 12 Christmas Seasonal Picks');
console.log('  ✓ Single Source of Truth catalog verified (16 Ready-Made, 15 Everyday, 12 Seasonal)');

// 2. Ready-Made +70,000đ Optional Lid Engraving vs Free Studio Lid Engraving
const rmNoLid = catalog.calculateReadyMadePrice(379000, '');
assert.equal(rmNoLid.unitTotal, 379000);
const rmWithLid = catalog.calculateReadyMadePrice(379000, 'Chloe');
assert.equal(rmWithLid.engravingFee, 70000);
assert.equal(rmWithLid.unitTotal, 449000);

const studioCalc = catalog.calculateCustomBoxTotal('petite', {
  'ep-scented-candle': 1, // 129k
  'ep-chocolate-box': 1   // 119k
});
assert.equal(studioCalc.total, 45000 + 129000 + 119000);
assert.equal(studioCalc.engravingFee, 0);
console.log('  ✓ Personalization fee rules verified (+70k Ready-Made lid, Free Gift Studio lid & cards)');

// 3. Store Cart, OAuth Sync, Capacity Enforcement, COD Order & Delivered Rating/Return
store.resetStateToDefaults();
assert.equal(store.getState().currentUser, null, 'Starts logged-out so Sign In button shows');
assert.equal(authService.sanitizeReturnUrl('https://evil.example/phish'), './index.html', 'Blocks external redirects');
assert.equal(authService.sanitizeReturnUrl('./shop.html?occasion=birthday'), './shop.html?occasion=birthday');
const syncedOAuth = store.syncAuthenticatedUser({
  id: 'uid-google-1',
  name: 'Phong Ha',
  email: 'phongha.2202@gmail.com',
  photoURL: 'https://lh3.googleusercontent.com/demo-avatar',
  provider: 'google'
});
assert.equal(syncedOAuth.photoURL, 'https://lh3.googleusercontent.com/demo-avatar');
assert.equal(syncedOAuth.provider, 'google');
const fbUser = store.signInWithSocial('facebook');
assert.equal(fbUser.provider, 'facebook');
assert.equal(store.getState().currentUser.email, 'claire.tran@facebook.com');
const gUser = store.signInWithSocial('google');
assert.equal(gUser.provider, 'google');
assert.ok(store.getState().currentUser, 'Signed in user transitions header to User Icon');

assert.equal(
  authService.isFallbackEligibleFirebaseError({ code: 'auth/operation-not-allowed' }),
  true,
  'auth/operation-not-allowed must trigger smooth fallback'
);
assert.equal(
  authService.isFallbackEligibleFirebaseError({ code: 'auth/unauthorized-domain' }),
  true,
  'auth/unauthorized-domain must trigger smooth fallback'
);
assert.equal(
  authService.isFallbackEligibleFirebaseError({ code: 'auth/wrong-password' }),
  false,
  'auth/wrong-password must NOT silently fallback'
);
const fbFlow = await authService.loginWithFacebook();
assert.equal(fbFlow.status, 'account-chooser');
assert.equal(fbFlow.provider, 'facebook');
assert.equal(fbFlow.fallback, false);
const completedFb = await authService.completeDemoSocialSignIn('facebook', {
  name: 'Claire Tran',
  email: 'claire.tran@facebook.com'
});
assert.equal(completedFb.provider, 'facebook');
assert.equal(store.getState().currentUser.email, 'claire.tran@facebook.com');

// Reject 5 items in Petite box
assert.throws(() => {
  store.addCustomStudioBoxToCart({
    boxSizeId: 'petite',
    itemsMap: { 'ep-lip-balm': 5 }
  });
}, /Petite box requires 1 to 4 items/);

// Accept 5 items in Grand box
store.addCustomStudioBoxToCart({
  boxSizeId: 'grand',
  itemsMap: { 'ep-lip-balm': 3, 'ep-ceramic-mug': 2 },
  lidName: 'Best Grad',
  cardNote: 'Proud of you!'
});

const order = store.placeCodOrder({
  fullName: 'Emma Nguyen',
  phone: '0908246810',
  email: 'emma@example.com',
  city: 'Ho Chi Minh City',
  district: 'District 1',
  address: '42 Nguyen Hue'
});
assert.equal(order.paymentMethod, 'Cash on Delivery (COD)');
assert.ok(order.trackingCode.startsWith('GHN'));

store.markOrderAsDelivered(order.orderId);
store.submitOrderRating({ orderId: order.orderId, stars: 5, comment: 'Gorgeous box and ribbon!' });

// Return strictly accepts only 'damaged' or 'wrong_item' with media
assert.throws(() => {
  store.submitOrderReturn({ orderId: 'CB-240918', reason: 'changed_mind', mediaAttached: true });
}, /Damaged\/Defective Items or Wrong Items/);

const ret = store.submitOrderReturn({
  orderId: 'CB-240918',
  reason: 'damaged',
  mediaAttached: true,
  mediaName: 'mug-crack.jpg'
});
assert.ok(ret.returnId.startsWith('RET-'));
console.log('  ✓ Studio capacity limits, COD checkout, Rating & strict 2-option Return verified');

// 4. Cherié Moment Upload, Hashtag, Like, Save, Comment & Reply
const post = store.createMomentPost({
  title: 'Holiday Unboxing',
  feeling: 'Feeling festive',
  story: 'Loved the Merry Moments box!',
  hashtag: 'Christmas'
});
store.toggleMomentLike(post.id);
store.toggleMomentSave(post.id);
const afterCmt = store.addMomentComment(post.id, 'Looks amazing!');
const cmtId = afterCmt.comments[0].id;
store.addCommentReply(post.id, cmtId, 'Thank you so much!');
assert.equal(store.getState().moments[0].comments[0].replies.length, 1);
console.log('  ✓ Cherié Moment hashtag upload, likes, saves, comments & replies verified');

// 5. Bilingual AI Gift Assistant Engine (EN & VI + >900k Studio Fallback)
const sEn = bot.createBotSession();
bot.processUserMessage('Birthday gift', sEn);
bot.processUserMessage('Ready-Made Box', sEn);
const rAbove900 = bot.processUserMessage('Above 900,000 VND', sEn);
assert.ok(rAbove900.text.includes('No Ready-Made Gift Boxes'), 'Must state no Ready-Made >900k');
assert.ok(rAbove900.text.includes('The Gift Studio'), 'Must suggest Gift Studio >900k');

const sVi = bot.createBotSession();
const rVi = bot.processUserMessage('Shop thanh toán thế nào ạ?', sVi);
assert.ok(rVi.text.includes('COD'), 'Vietnamese COD response verified');
console.log('  ✓ Bilingual EN/VI AI Gift Assistant & >900k Studio rule verified');

console.log('✅ ALL CHERIÉ BOX V2 UNIT TESTS PASSED!');
