/* ==========================================================================
   CHERIÉ BOX V2 — Automated Unit Tests (Catalog, Store & AI Chatbot Engine)
   ========================================================================== */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, '..');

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
const studio3d = await import('../js/components/gift-box-3d.js');

console.log('▶ Running CHERIÉ BOX V2.5 Unit Tests...');

// 1. Single Source of Truth Catalog Counts, Physical Assets & 3D Studio Specs
assert.equal(catalog.READY_MADE_SKUS.length, 24, 'Must have exact 24 Ready-Made SKUs (12 designs × Petite/Grand)');
assert.equal(catalog.EVERYDAY_PICKS.length, 15, 'Must have exact 15 Everyday Picks');
assert.equal(catalog.SEASONAL_PICKS.length, 12, 'Must have exact 12 Christmas Seasonal Picks');
assert.ok(
  studio3d.BOX_3D_DIMENSIONS.grand.width > studio3d.BOX_3D_DIMENSIONS.petite.width * 1.4 &&
    studio3d.BOX_3D_DIMENSIONS.grand.depth > studio3d.BOX_3D_DIMENSIONS.petite.depth * 1.25,
  '3D Grand box must be substantially larger than 3D Petite box'
);
for (const item of catalog.ALL_STUDIO_ITEMS) {
  assert.ok(studio3d.STUDIO_ITEM_3D_SPECS[item.id], `Missing 3D geometry spec for Studio item: ${item.id}`);
}

// Verify Petite (1-4 items) vs Grand (5-8 items) counts & every image/lid path exists on disk
for (const sku of catalog.READY_MADE_SKUS) {
  if (sku.size === 'petite') {
    assert.ok(sku.itemsIncluded.length >= 1 && sku.itemsIncluded.length <= 4, `${sku.id} Petite must have 1-4 items`);
  } else {
    assert.ok(sku.itemsIncluded.length >= 5 && sku.itemsIncluded.length <= 8, `${sku.id} Grand must have 5-8 items`);
  }
  assert.ok(sku.lidImage, `${sku.id} must define a matching blank lidImage`);
  for (const relPath of [...sku.images, sku.lidImage]) {
    const abs = path.resolve(PROJECT_ROOT, relPath);
    assert.ok(fs.existsSync(abs), `Missing Ready-Made image asset: ${relPath}`);
  }
}
for (const item of [...catalog.EVERYDAY_PICKS, ...catalog.SEASONAL_PICKS]) {
  const abs = path.resolve(PROJECT_ROOT, item.image);
  assert.ok(fs.existsSync(abs), `Missing Studio item asset: ${item.image}`);
}
for (const sub of ['new-year', 'christmas', 'valentine', 'womens-day', 'mens-day']) {
  const matches = catalog.READY_MADE_SKUS.filter((s) => s.occasion === 'holidays' && s.holidaySubtags.includes(sub));
  assert.ok(matches.length >= 2, `Holiday subtag ${sub} must have Petite & Grand SKUs`);
}
console.log('  ✓ Single Source of Truth verified (24 Ready-Made + blank lids, 15 Everyday, 12 Seasonal — 0 missing assets)');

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

// 4. Cherié Moment Upload, Hashtag, Like, Save, Comment, Reply & Delete User Post
const beforeCount = store.getState().moments.length;
const post = store.createMomentPost({
  title: 'Holiday Unboxing',
  feeling: 'Feeling festive',
  story: 'Loved the Merry Moments box!',
  hashtag: 'Christmas'
});
assert.equal(store.isUserDeletableMoment(post), true, 'User-created moment must be deletable');
assert.equal(store.isUserDeletableMoment({ id: 'mom-1' }), false, 'Seed community moment must be protected');
store.toggleMomentLike(post.id);
store.toggleMomentSave(post.id);
const afterCmt = store.addMomentComment(post.id, 'Looks amazing!');
const cmtId = afterCmt.comments[0].id;
store.addCommentReply(post.id, cmtId, 'Thank you so much!');
assert.equal(store.getState().moments[0].comments[0].replies.length, 1);

assert.throws(() => store.deleteMomentPost('mom-1'), /Only moments you posted/);
assert.equal(store.deleteMomentPost(post.id), true, 'User post must delete cleanly');
assert.equal(store.getState().moments.length, beforeCount, 'Moment count must restore after deletion');
console.log('  ✓ Cherié Moment upload, comments, replies & safe Delete Moment verified');

// 5. Bilingual AI Gift Assistant Engine (EN & VI + New Holiday SKUs + >900k Studio Fallback)
const sEn = bot.createBotSession();
bot.processUserMessage('Birthday gift', sEn);
bot.processUserMessage('Ready-Made Box', sEn);
const rAbove900 = bot.processUserMessage('Above 900,000 VND', sEn);
assert.ok(rAbove900.text.includes('No Ready-Made Gift Boxes'), 'Must state no Ready-Made >900k');
assert.ok(rAbove900.text.includes('The Gift Studio'), 'Must suggest Gift Studio >900k');

const sVal = bot.createBotSession();
bot.processUserMessage('Valentine gift', sVal);
bot.processUserMessage('Ready-Made Box', sVal);
const rVal = bot.processUserMessage('700k', sVal);
assert.ok(rVal.text.includes('Sweet Moments'), 'Valentine query must recommend Sweet Moments');

const sMen = bot.createBotSession();
bot.processUserMessage("Men's Day gift", sMen);
bot.processUserMessage('Ready-Made Box', sMen);
const rMen = bot.processUserMessage('700k', sMen);
assert.ok(rMen.text.includes('For Him'), "Men's Day query must recommend For Him");

const sVi = bot.createBotSession();
const rVi = bot.processUserMessage('Shop thanh toán thế nào ạ?', sVi);
assert.ok(rVi.text.includes('COD'), 'Vietnamese COD response verified');
console.log('  ✓ Bilingual EN/VI AI Gift Assistant, 5 Holiday Sub-occasions & >900k Studio rule verified');

console.log('✅ ALL CHERIÉ BOX V2.4 UNIT TESTS PASSED!');
