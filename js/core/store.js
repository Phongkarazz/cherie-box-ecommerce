/* ==========================================================================
   CHERIÉ BOX V2 — Centralized Persistent State Store (LocalStorage + Events)
   Manages: Auth, Unified Cart (Ready-Made + Gift Studio), COD Orders,
            GHN Tracking, Delivered Notifications (Rating & 2-Option Return),
            and Cherié Moment Community Feed (Likes, Saves, Comments, Replies).
   ========================================================================== */

import {
  READY_MADE_SKUS,
  STUDIO_ITEMS_BY_ID,
  BOX_TYPES,
  INITIAL_PRODUCT_REVIEWS,
  INITIAL_MOMENTS,
  MOMENT_HASHTAGS,
  VN_LOCATIONS,
  calculateReadyMadePrice,
  calculateCustomBoxTotal
} from '../data/catalog.js';

const STORAGE_KEY = 'cherie_box_v2_state';

export const RETURN_REASONS = [
  { id: 'damaged', label: 'Damaged / Defective Item' },
  { id: 'wrong_item', label: 'Wrong Item Received' }
];

function createInitialState() {
  const sampleDeliveredOrder = {
    orderId: 'CB-240918',
    trackingCode: 'GHN84240918',
    createdAt: 'Nov 28, 2026 • 14:20',
    status: 'delivered',
    customer: {
      fullName: 'Emma Nguyen',
      phone: '0908246810',
      email: 'emma.nguyen@cheriebox.vn',
      city: 'Ho Chi Minh City',
      district: 'District 1',
      address: '42 Nguyen Hue Boulevard, Ben Nghe Ward'
    },
    paymentMethod: 'Cash on Delivery (COD)',
    items: [
      {
        cartItemId: 'seed-item-1',
        type: 'ready-made',
        skuId: 'birthday-bliss-grand',
        designId: 'birthday-bliss',
        title: 'Birthday Bliss — Grand',
        sizeLabel: 'Grand',
        image: './assets/images/birthday-bliss-box.jpg',
        itemsSummary: 'Scented Candle, Hand Cream, Ceramic Mug, Chocolate Box, Mini Plushie',
        lidName: 'Happy Birthday Chloe',
        cardNote: 'Wishing you the brightest year ahead!',
        quantity: 1,
        basePrice: 649000,
        engravingFee: 70000,
        unitPrice: 719000
      }
    ],
    subtotal: 719000,
    shippingFee: 25000,
    total: 744000,
    rated: false,
    returnSubmitted: false
  };

  return {
    currentUser: null,
    users: [
      {
        id: 'u-emma',
        name: 'Emma Nguyen',
        handle: '@emma.nguyen',
        email: 'emma.nguyen@cheriebox.vn',
        password: 'Password123',
        phone: '0908246810',
        city: 'Ho Chi Minh City',
        district: 'District 1',
        address: '42 Nguyen Hue Boulevard, Ben Nghe Ward',
        provider: 'email'
      }
    ],
    cart: [],
    orders: [sampleDeliveredOrder],
    notifications: [
      {
        id: 'noti-seed-delivered',
        type: 'delivered',
        orderId: 'CB-240918',
        trackingCode: 'GHN84240918',
        title: 'Order #CB-240918 Delivered Successfully',
        message: 'Your Birthday Bliss (Grand) gift box has been delivered via GHN. Rate your experience or report an issue below.',
        createdAt: 'Yesterday • 16:45',
        unread: true
      },
      {
        id: 'noti-seed-shipped',
        type: 'shipping',
        orderId: 'CB-240918',
        trackingCode: 'GHN84240918',
        title: 'Shipment Dispatched — Tracking GHN84240918',
        message: 'Order #CB-240918 was handed over to Giao Hàng Nhanh (GHN). Tap to view delivery milestones.',
        link: './tracking.html?code=GHN84240918',
        createdAt: 'Nov 28, 2026 • 17:10',
        unread: false
      }
    ],
    productReviews: JSON.parse(JSON.stringify(INITIAL_PRODUCT_REVIEWS)),
    returns: [],
    moments: JSON.parse(JSON.stringify(INITIAL_MOMENTS)),
    hashtags: [...MOMENT_HASHTAGS]
  };
}

let memoryStore = null;

export function getState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const fresh = createInitialState();
      saveState(fresh, false);
      return fresh;
    }
    return JSON.parse(raw);
  } catch {
    if (!memoryStore) memoryStore = createInitialState();
    return memoryStore;
  }
}

export function saveState(nextState, emit = true) {
  memoryStore = nextState;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
  } catch {
    // Fallback to in-memory state when storage is unavailable
  }
  if (emit && typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
    window.dispatchEvent(new CustomEvent('cherie:statechange', { detail: nextState }));
  }
}

export function resetStateToDefaults() {
  const fresh = createInitialState();
  saveState(fresh, true);
  return fresh;
}

export function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/* ==========================================================================
   Authentication (Sign In -> Transitions Header Button to User Silhouette)
   ========================================================================== */

export function signInWithEmail({ email, password }) {
  const state = getState();
  const cleanEmail = (email || '').trim().toLowerCase();
  const found = state.users.find((u) => u.email.toLowerCase() === cleanEmail);
  if (!found) {
    throw new Error('No account found with that email. Try signing up or using Google / Facebook.');
  }
  if (found.password !== password) {
    throw new Error('Incorrect password. Please try again.');
  }
  state.currentUser = { ...found };
  saveState(state);
  return state.currentUser;
}

export function signUpWithEmail({ name, email, password }) {
  const state = getState();
  const cleanName = (name || '').trim();
  const cleanEmail = (email || '').trim().toLowerCase();
  if (cleanName.length < 2) throw new Error('Please enter your full name.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error('Please enter a valid email address.');
  }
  if (!password || password.length < 6) {
    throw new Error('Password must be at least 6 characters.');
  }
  if (state.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
    throw new Error('An account with this email already exists.');
  }
  const handle = '@' + cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.|\.$/g, '');
  const newUser = {
    id: 'u-' + Date.now(),
    name: cleanName,
    handle: handle || '@cherie.guest',
    email: cleanEmail,
    password,
    phone: '',
    city: 'Ho Chi Minh City',
    district: 'District 1',
    address: '',
    provider: 'email'
  };
  state.users.push(newUser);
  state.currentUser = { ...newUser };
  saveState(state);
  return state.currentUser;
}

export function signInWithSocial(provider = 'google', customProfile = null) {
  const state = getState();
  if (!Array.isArray(state.users)) state.users = [];

  const normalizedProvider = provider === 'facebook' ? 'facebook' : 'google';
  const defaultGoogleUser = {
    id: 'u-google-emma',
    name: 'Emma Nguyen',
    handle: '@emma.nguyen',
    email: 'emma.nguyen@gmail.com',
    password: 'SocialLogin123',
    phone: '0908246810',
    city: 'Ho Chi Minh City',
    district: 'District 1',
    address: '42 Nguyen Hue Boulevard, Ben Nghe Ward',
    provider: 'google'
  };
  const defaultFacebookUser = {
    id: 'u-fb-claire',
    name: 'Claire Tran',
    handle: '@claire.tran',
    email: 'claire.tran@facebook.com',
    password: 'SocialLogin123',
    phone: '0912345678',
    city: 'Ho Chi Minh City',
    district: 'District 3',
    address: '128 Vo Van Tan Street',
    provider: 'facebook'
  };

  const baseProfile = normalizedProvider === 'facebook' ? defaultFacebookUser : defaultGoogleUser;
  const socialUser = customProfile
    ? { ...baseProfile, ...customProfile, provider: normalizedProvider }
    : baseProfile;

  const existingIdx = state.users.findIndex((u) => u.email.toLowerCase() === socialUser.email.toLowerCase());
  if (existingIdx === -1) {
    state.users.push(socialUser);
  } else {
    state.users[existingIdx] = { ...state.users[existingIdx], ...socialUser };
  }
  state.currentUser = { ...socialUser };
  saveState(state);
  return state.currentUser;
}

export function syncAuthenticatedUser(profile) {
  if (!profile || !profile.email) return null;
  const state = getState();
  if (!Array.isArray(state.users)) state.users = [];

  const cleanEmail = String(profile.email).trim().toLowerCase();
  const cleanName = String(profile.name || cleanEmail.split('@')[0]).trim();
  const derivedHandle =
    profile.handle ||
    '@' + cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.|\.$/g, '');

  const existingIdx = state.users.findIndex((u) => u.email.toLowerCase() === cleanEmail);
  const existing = existingIdx >= 0 ? state.users[existingIdx] : null;

  const mergedUser = {
    id: profile.id || existing?.id || 'u-' + Date.now(),
    name: cleanName,
    handle: derivedHandle || existing?.handle || '@cherie.guest',
    email: cleanEmail,
    photoURL: profile.photoURL || existing?.photoURL || '',
    phone: profile.phone ?? existing?.phone ?? '',
    city: profile.city || existing?.city || 'Ho Chi Minh City',
    district: profile.district || existing?.district || 'District 1',
    address: profile.address ?? existing?.address ?? '',
    provider: profile.provider || existing?.provider || 'email',
    password: existing?.password || 'OAuthManaged'
  };

  if (existingIdx === -1) {
    state.users.push(mergedUser);
  } else {
    state.users[existingIdx] = mergedUser;
  }
  state.currentUser = { ...mergedUser };
  saveState(state);
  return state.currentUser;
}

export function signOutUser() {
  const state = getState();
  state.currentUser = null;
  saveState(state);
}

/* ==========================================================================
   Catalog Reviews & Ratings Lookup
   ========================================================================== */

export function getReviewsForDesign(designId) {
  const state = getState();
  return state.productReviews[designId] || [];
}

export function getDesignRatingStats(designId) {
  const list = getReviewsForDesign(designId);
  if (!list.length) return { avg: 5.0, count: 0 };
  const sum = list.reduce((acc, r) => acc + Number(r.stars || 5), 0);
  return { avg: Number((sum / list.length).toFixed(1)), count: list.length };
}

/* ==========================================================================
   Shopping Cart (Ready-Made SKUs + Custom Gift Studio Boxes)
   ========================================================================== */

export function addReadyMadeToCart({ skuId, quantity = 1, lidName = '', cardNote = '' }) {
  const sku = READY_MADE_SKUS.find((s) => s.id === skuId);
  if (!sku) throw new Error('Selected gift box was not found.');
  const qty = Math.max(1, Number(quantity) || 1);
  const cleanLid = (lidName || '').trim();
  const cleanNote = (cardNote || '').trim();
  const pricing = calculateReadyMadePrice(sku.price, cleanLid);

  const state = getState();
  const signature = `rm||${sku.id}||${cleanLid}||${cleanNote}`;
  const existing = state.cart.find((c) => c.signature === signature);

  if (existing) {
    existing.quantity += qty;
  } else {
    state.cart.push({
      cartItemId: 'ci-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      signature,
      type: 'ready-made',
      skuId: sku.id,
      designId: sku.designId,
      title: `${sku.name} — ${sku.sizeLabel}`,
      sizeLabel: sku.sizeLabel,
      image: sku.images[0],
      itemsSummary: sku.itemsIncluded.join(', '),
      lidName: cleanLid,
      cardNote: cleanNote,
      quantity: qty,
      basePrice: pricing.basePrice,
      engravingFee: pricing.engravingFee,
      unitPrice: pricing.unitTotal
    });
  }

  saveState(state);
  return state.cart;
}

export function addCustomStudioBoxToCart({ boxSizeId, itemsMap = {}, lidName = '', cardNote = '', quantity = 1 }) {
  const box = BOX_TYPES[boxSizeId];
  if (!box) throw new Error('Please choose a valid box type (Petite or Grand).');

  const calc = calculateCustomBoxTotal(boxSizeId, itemsMap);
  if (calc.itemCount < box.minItems || calc.itemCount > box.maxItems) {
    throw new Error(
      `${box.name} box requires ${box.minItems} to ${box.maxItems} items (currently ${calc.itemCount} selected).`
    );
  }

  const cleanLid = (lidName || '').trim();
  const cleanNote = (cardNote || '').trim();
  const itemEntries = Object.entries(itemsMap)
    .filter(([, q]) => Number(q) > 0)
    .map(([id, q]) => {
      const item = STUDIO_ITEMS_BY_ID[id];
      return { id, name: item.name, price: item.price, qty: Number(q), image: item.image };
    });

  const summary = itemEntries.map((i) => `${i.name} ×${i.qty}`).join(', ');
  const state = getState();
  const signature = `studio||${box.id}||${summary}||${cleanLid}||${cleanNote}`;
  const existing = state.cart.find((c) => c.signature === signature);

  if (existing) {
    existing.quantity += Math.max(1, Number(quantity) || 1);
  } else {
    state.cart.push({
      cartItemId: 'ci-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      signature,
      type: 'custom-studio',
      skuId: `custom-${box.id}`,
      designId: 'custom-studio',
      title: `Custom Gift Box — ${box.name}`,
      sizeLabel: box.name,
      image: itemEntries[0]?.image || box.image,
      itemsSummary: summary,
      customItems: itemEntries,
      lidName: cleanLid,
      cardNote: cleanNote,
      quantity: Math.max(1, Number(quantity) || 1),
      basePrice: calc.total,
      engravingFee: 0, // Free in The Gift Studio
      unitPrice: calc.total
    });
  }

  saveState(state);
  return state.cart;
}

export function updateCartQty(cartItemId, delta) {
  const state = getState();
  const idx = state.cart.findIndex((i) => i.cartItemId === cartItemId);
  if (idx === -1) return;
  const nextQty = state.cart[idx].quantity + Number(delta);
  if (nextQty <= 0) {
    state.cart.splice(idx, 1);
  } else {
    state.cart[idx].quantity = nextQty;
  }
  saveState(state);
}

export function removeCartItem(cartItemId) {
  const state = getState();
  state.cart = state.cart.filter((i) => i.cartItemId !== cartItemId);
  saveState(state);
}

export function getCartSummary(city = 'Ho Chi Minh City') {
  const state = getState();
  const count = state.cart.reduce((s, i) => s + i.quantity, 0);
  const subtotal = state.cart.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
  const loc = VN_LOCATIONS[city] || VN_LOCATIONS['Ho Chi Minh City'];
  const shippingFee = count === 0 ? 0 : loc.shippingFee;
  return {
    count,
    subtotal,
    shippingFee,
    eta: loc.eta,
    total: subtotal + shippingFee
  };
}

/* ==========================================================================
   COD Checkout, GHN Tracking & Post-Delivery Rating / Return Flows
   ========================================================================== */

export function placeCodOrder({ fullName, phone, email, city, district, address }) {
  const state = getState();
  if (!state.cart.length) {
    throw new Error('Your cart is empty. Please add a gift box before completing your order.');
  }
  if (!fullName?.trim() || !phone?.trim() || !email?.trim() || !address?.trim()) {
    throw new Error('Please fill in all required Personal and Delivery Information fields.');
  }

  const summary = getCartSummary(city);
  const codeNum = String(Math.floor(100000 + Math.random() * 900000));
  const orderId = `CB-${codeNum}`;
  const trackingCode = `GHN84${codeNum}`;
  const createdAt = new Date().toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  const order = {
    orderId,
    trackingCode,
    createdAt,
    status: 'shipping',
    customer: {
      fullName: fullName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      city: city || 'Ho Chi Minh City',
      district: district || 'District 1',
      address: address.trim()
    },
    paymentMethod: 'Cash on Delivery (COD)',
    items: [...state.cart],
    subtotal: summary.subtotal,
    shippingFee: summary.shippingFee,
    total: summary.total,
    rated: false,
    returnSubmitted: false
  };

  state.orders.unshift(order);
  state.cart = [];

  state.notifications.unshift({
    id: 'noti-ship-' + Date.now(),
    type: 'shipping',
    orderId,
    trackingCode,
    title: `Order #${orderId} Confirmed — Tracking ${trackingCode}`,
    message: `Your gift order is being prepared for Giao Hàng Nhanh (GHN). Tap to track your shipment.`,
    link: `./tracking.html?code=${trackingCode}`,
    createdAt: 'Just now',
    unread: true
  });

  saveState(state);
  return order;
}

export function markOrderAsDelivered(orderIdOrLatest = null) {
  const state = getState();
  const order = orderIdOrLatest
    ? state.orders.find((o) => o.orderId === orderIdOrLatest || o.trackingCode === orderIdOrLatest)
    : state.orders[0];
  if (!order) throw new Error('No order found to mark as delivered.');

  order.status = 'delivered';
  const exists = state.notifications.some(
    (n) => n.type === 'delivered' && n.orderId === order.orderId
  );
  if (!exists) {
    state.notifications.unshift({
      id: 'noti-deliv-' + Date.now(),
      type: 'delivered',
      orderId: order.orderId,
      trackingCode: order.trackingCode,
      title: `Order #${order.orderId} Delivered Successfully`,
      message: `Your gift box has been delivered via GHN! You can leave a rating or request a return below.`,
      createdAt: 'Just now',
      unread: true
    });
  }

  saveState(state);
  return order;
}

export function markNotificationRead(notiId) {
  const state = getState();
  const found = state.notifications.find((n) => n.id === notiId);
  if (found) found.unread = false;
  saveState(state);
}

export function markAllNotificationsRead() {
  const state = getState();
  state.notifications.forEach((n) => {
    n.unread = false;
  });
  saveState(state);
}

/* Inline Notification Action 1: Rating (Stars + Text Comment ONLY, NO media upload) */
export function submitOrderRating({ orderId, stars, comment }) {
  const state = getState();
  const order = state.orders.find((o) => o.orderId === orderId);
  if (!order) throw new Error('Order not found.');
  if (order.rated) throw new Error('You have already submitted a rating for this order.');

  const numStars = Math.min(5, Math.max(1, Number(stars) || 5));
  const cleanComment = (comment || '').trim();
  if (cleanComment.length < 3) {
    throw new Error('Please write a brief review comment before submitting.');
  }

  const author = state.currentUser ? state.currentUser.name : order.customer.fullName;
  const dateStr = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  for (const item of order.items) {
    const key = item.designId || 'birthday-bliss';
    if (!state.productReviews[key]) state.productReviews[key] = [];
    state.productReviews[key].unshift({
      id: 'rev-' + Date.now(),
      author,
      stars: numStars,
      date: dateStr,
      comment: cleanComment
    });
  }

  order.rated = true;
  saveState(state);
  return order;
}

/* Inline Notification Action 2: Return (Strictly 2 Options: Damaged or Wrong Item + Photo/Video) */
export function submitOrderReturn({ orderId, reason, mediaAttached, mediaName = '' }) {
  const state = getState();
  const order = state.orders.find((o) => o.orderId === orderId);
  if (!order) throw new Error('Order not found.');
  if (order.returnSubmitted) throw new Error('A return request has already been submitted for this order.');

  const validReason = RETURN_REASONS.find((r) => r.id === reason);
  if (!validReason) {
    throw new Error('Returns are strictly accepted only for Damaged/Defective Items or Wrong Items Received.');
  }
  if (!mediaAttached) {
    throw new Error('Please upload a supporting photo or video of the issue before submitting.');
  }

  const record = {
    returnId: 'RET-' + Math.floor(1000 + Math.random() * 9000),
    orderId: order.orderId,
    reasonId: validReason.id,
    reasonLabel: validReason.label,
    mediaName: mediaName || 'evidence-upload',
    status: 'Submitted — Pending CHERIÉ BOX Verification',
    createdAt: new Date().toLocaleString('en-US')
  };

  order.returnSubmitted = true;
  state.returns.unshift(record);
  saveState(state);
  return record;
}

/* ==========================================================================
   Cherié Moment Community Feed (Hashtags, Upload, Likes, Saves, Replies)
   ========================================================================== */

const SEED_MOMENT_IDS = new Set(INITIAL_MOMENTS.map((m) => m.id));

export function isUserDeletableMoment(post) {
  if (!post || !post.id) return false;
  return Boolean(post.isUserCreated) || !SEED_MOMENT_IDS.has(post.id);
}

export function createMomentPost({ title, feeling, story, hashtag, image }) {
  const state = getState();
  const cleanStory = (story || '').trim();
  const cleanTag = (hashtag || 'Birthday').replace(/^#/, '').trim();
  if (!cleanStory) throw new Error('Please share a short thought or story for your moment.');
  if (!cleanTag) throw new Error('Please select a hashtag to categorize your post.');

  const authorHandle = state.currentUser ? state.currentUser.handle : '@cherie.guest';
  const newPost = {
    id: 'mom-' + Date.now(),
    title: (title || '').trim() || 'A Moment to Cherish',
    author: authorHandle,
    feeling: (feeling || '').trim() || 'Feeling joyful ✨',
    story: cleanStory,
    hashtag: cleanTag,
    image: image || './assets/images/moment-unboxing-joy.jpg',
    likes: 1,
    saves: 0,
    likedByMe: true,
    savedByMe: false,
    isUserCreated: true,
    createdAt: 'Just now',
    comments: []
  };

  if (!state.hashtags.includes(cleanTag)) {
    state.hashtags.unshift(cleanTag);
  }
  state.moments.unshift(newPost);
  saveState(state);
  return newPost;
}

export function deleteMomentPost(postId) {
  const state = getState();
  const idx = state.moments.findIndex((m) => m.id === postId);
  if (idx === -1) return false;
  const target = state.moments[idx];
  if (!isUserDeletableMoment(target)) {
    throw new Error('Only moments you posted can be deleted.');
  }
  state.moments.splice(idx, 1);
  saveState(state);
  return true;
}

export function toggleMomentLike(postId) {
  const state = getState();
  const post = state.moments.find((m) => m.id === postId);
  if (!post) return null;
  post.likedByMe = !post.likedByMe;
  post.likes = Math.max(0, post.likes + (post.likedByMe ? 1 : -1));
  saveState(state);
  return post;
}

export function toggleMomentSave(postId) {
  const state = getState();
  const post = state.moments.find((m) => m.id === postId);
  if (!post) return null;
  post.savedByMe = !post.savedByMe;
  post.saves = Math.max(0, post.saves + (post.savedByMe ? 1 : -1));
  saveState(state);
  return post;
}

export function addMomentComment(postId, text) {
  const clean = (text || '').trim();
  if (!clean) throw new Error('Please write a comment before posting.');
  const state = getState();
  const post = state.moments.find((m) => m.id === postId);
  if (!post) throw new Error('Post not found.');

  const author = state.currentUser ? state.currentUser.handle : '@cherie.guest';
  const newComment = {
    id: 'cmt-' + Date.now(),
    author,
    text: clean,
    likes: 0,
    likedByMe: false,
    replies: []
  };
  post.comments.push(newComment);
  saveState(state);
  return post;
}

export function toggleCommentLike(postId, commentId) {
  const state = getState();
  const post = state.moments.find((m) => m.id === postId);
  const cmt = post?.comments.find((c) => c.id === commentId);
  if (!cmt) return null;
  cmt.likedByMe = !cmt.likedByMe;
  cmt.likes = Math.max(0, cmt.likes + (cmt.likedByMe ? 1 : -1));
  saveState(state);
  return post;
}

export function addCommentReply(postId, commentId, replyText) {
  const clean = (replyText || '').trim();
  if (!clean) throw new Error('Please enter a reply.');
  const state = getState();
  const post = state.moments.find((m) => m.id === postId);
  const cmt = post?.comments.find((c) => c.id === commentId);
  if (!cmt) throw new Error('Comment not found.');

  const author = state.currentUser ? state.currentUser.handle : '@cherie.guest';
  cmt.replies.push({
    id: 'rep-' + Date.now(),
    author,
    text: clean
  });
  saveState(state);
  return post;
}
