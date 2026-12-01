/* ==========================================================================
   CHERIÉ BOX V2 — Single Source of Truth Catalog & Business Data
   Consumed identically by: Shop, Product Detail, The Gift Studio, and
   the AI Gift Assistant Chatbot (zero price drift or hallucination).
   ========================================================================== */

export const BRAND_INFO = {
  name: 'CheriéBox',
  formalName: 'CHERIÉ BOX',
  taglineLines: ['A moment to cherish', 'A memory to keep'],
  promoBanner: 'CHRISTMAS SALE UP TO 20%',
  phone: '1900 8593',
  email: 'cheriebox24@gmail.com',
  serviceArea: 'Mainly Ho Chi Minh City (HCMC), with nationwide delivery via Giao Hàng Nhanh (GHN).',
  socials: {
    instagram: 'https://www.instagram.com/',
    facebook: 'https://www.facebook.com/',
    tiktok: 'https://www.tiktok.com/'
  }
};

export const CUSTOMIZATION_FEES = {
  readyMadeLidEngraving: 70000, // +70,000 VND when Name on Gift Box is entered on Ready-Made Box
  studioLidEngraving: 0,        // Free (0 VND) in The Gift Studio
  greetingCardNote: 0           // Always Free (0 VND)
};

export const BOX_TYPES = {
  petite: {
    id: 'petite',
    name: 'Petite',
    minItems: 1,
    maxItems: 4,
    capacityLabel: '1 → 4 items',
    basePrice: 45000,
    description: 'A compact signature ivory gift box with burgundy silk ribbon for a small, thoughtful gesture.',
    image: './assets/images/grad-gift-box.jpg'
  },
  grand: {
    id: 'grand',
    name: 'Grand',
    minItems: 5,
    maxItems: 8,
    capacityLabel: '5 → 8 items',
    basePrice: 65000,
    description: 'A generous signature ivory gift box with burgundy silk ribbon for a complete gifting experience.',
    image: './assets/images/hero-showcase.jpg'
  }
};

export const OCCASIONS = [
  {
    id: 'holidays',
    name: 'Holidays',
    cardTitle: 'Holiday',
    description: 'Festive collections for Christmas, New Year, Valentine’s Day, Women’s Day, and Men’s Day.',
    image: './assets/images/christmas-merry-box.jpg'
  },
  {
    id: 'birthday',
    name: 'Birthday',
    cardTitle: 'Birthday',
    description: 'Cheerful, heartfelt curations crafted to celebrate another wonderful year.',
    image: './assets/images/birthday-bliss-box.jpg'
  },
  {
    id: 'graduation',
    name: 'Graduation',
    cardTitle: 'Graduation',
    description: 'Encouraging, practical keepsakes honoring academic milestones and new chapters.',
    image: './assets/images/grad-gift-box.jpg'
  },
  {
    id: 'events',
    name: 'Events',
    cardTitle: 'Events',
    description: 'Polished, versatile gift boxes for farewells, club gatherings, parties, and thank-you gestures.',
    image: './assets/images/corp-vip-box.jpg'
  }
];

export const HOLIDAY_SUBTAGS = [
  { id: 'all', label: 'All Holidays' },
  { id: 'new-year', label: 'New Year' },
  { id: 'christmas', label: 'Christmas' },
  { id: 'valentine', label: 'Valentine' },
  { id: 'womens-day', label: "Women's Day" },
  { id: 'mens-day', label: "Men's Day" }
];

export const EVERYDAY_CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'candles-fragrance', label: 'Candles & Fragrance' },
  { id: 'lifestyle', label: 'Lifestyle' },
  { id: 'sweets-treats', label: 'Sweets & Treats' },
  { id: 'beauty-selfcare', label: 'Beauty & Self-care' },
  { id: 'little-extras', label: 'Little Extras' }
];

/* ==========================================================================
   2.7 Everyday Picks (15 Verified Individual Items)
   ========================================================================== */
export const EVERYDAY_PICKS = [
  {
    id: 'ep-scented-candle',
    name: 'Scented Candle',
    group: 'everyday',
    category: 'candles-fragrance',
    categoryLabel: 'Candles & Fragrance',
    description: 'A scented candle for a relaxing atmosphere.',
    price: 129000,
    image: './assets/images/comp-soy-candle.jpg'
  },
  {
    id: 'ep-room-spray',
    name: 'Mini Room Spray',
    group: 'everyday',
    category: 'candles-fragrance',
    categoryLabel: 'Candles & Fragrance',
    description: 'A compact room spray with a refreshing fragrance.',
    price: 99000,
    image: './assets/images/new-aroma-box.jpg'
  },
  {
    id: 'ep-reed-diffuser',
    name: 'Reed Diffuser',
    group: 'everyday',
    category: 'candles-fragrance',
    categoryLabel: 'Candles & Fragrance',
    description: 'A decorative diffuser for a pleasant room fragrance.',
    price: 159000,
    image: './assets/images/new-aroma-box.jpg'
  },
  {
    id: 'ep-hand-cream',
    name: 'Hand Cream',
    group: 'everyday',
    category: 'beauty-selfcare',
    categoryLabel: 'Beauty & Self-care',
    description: 'A moisturizing hand cream for everyday care.',
    price: 89000,
    image: './assets/images/birthday-bliss-box.jpg'
  },
  {
    id: 'ep-lip-balm',
    name: 'Lip Balm',
    group: 'everyday',
    category: 'beauty-selfcare',
    categoryLabel: 'Beauty & Self-care',
    description: 'A nourishing lip balm for soft lips.',
    price: 69000,
    image: './assets/images/holiday-rose-box.jpg'
  },
  {
    id: 'ep-sheet-mask',
    name: 'Sheet Mask Set',
    group: 'everyday',
    category: 'beauty-selfcare',
    categoryLabel: 'Beauty & Self-care',
    description: 'A set of facial masks for skincare routines.',
    price: 79000,
    image: './assets/images/new-aroma-box.jpg'
  },
  {
    id: 'ep-ceramic-mug',
    name: 'Ceramic Mug',
    group: 'everyday',
    category: 'lifestyle',
    categoryLabel: 'Lifestyle',
    description: 'A minimalist ceramic mug for daily use.',
    price: 139000,
    image: './assets/images/corp-vip-box.jpg'
  },
  {
    id: 'ep-mini-notebook',
    name: 'Mini Notebook',
    group: 'everyday',
    category: 'lifestyle',
    categoryLabel: 'Lifestyle',
    description: 'A compact notebook for notes and daily thoughts.',
    price: 79000,
    image: './assets/images/corp-event-box.jpg'
  },
  {
    id: 'ep-tumbler',
    name: 'Tumbler',
    group: 'everyday',
    category: 'lifestyle',
    categoryLabel: 'Lifestyle',
    description: 'A reusable tumbler for everyday drinks.',
    price: 189000,
    image: './assets/images/comp-engraved-tumbler.jpg'
  },
  {
    id: 'ep-chocolate-box',
    name: 'Chocolate Box',
    group: 'everyday',
    category: 'sweets-treats',
    categoryLabel: 'Sweets & Treats',
    description: 'A small box of assorted chocolates.',
    price: 119000,
    image: './assets/images/hero-showcase.jpg'
  },
  {
    id: 'ep-butter-cookies',
    name: 'Butter Cookies',
    group: 'everyday',
    category: 'sweets-treats',
    categoryLabel: 'Sweets & Treats',
    description: 'A box of classic buttery cookies.',
    price: 99000,
    image: './assets/images/festive-tea-box.jpg'
  },
  {
    id: 'ep-candy-jar',
    name: 'Mini Candy Jar',
    group: 'everyday',
    category: 'sweets-treats',
    categoryLabel: 'Sweets & Treats',
    description: 'A small jar filled with assorted candies.',
    price: 69000,
    image: './assets/images/holiday-rose-box.jpg'
  },
  {
    id: 'ep-mini-plushie',
    name: 'Mini Plushie',
    group: 'everyday',
    category: 'little-extras',
    categoryLabel: 'Little Extras',
    description: 'A cute plush accessory for a thoughtful gift.',
    price: 109000,
    image: './assets/images/comp-grad-bear.jpg'
  },
  {
    id: 'ep-keychain',
    name: 'Decorative Keychain',
    group: 'everyday',
    category: 'little-extras',
    categoryLabel: 'Little Extras',
    description: 'A small decorative keychain for everyday use.',
    price: 59000,
    image: './assets/images/grad-keepsake-set.jpg'
  },
  {
    id: 'ep-hair-clip',
    name: 'Hair Claw Clip',
    group: 'everyday',
    category: 'little-extras',
    categoryLabel: 'Little Extras',
    description: 'A stylish hair accessory for everyday use.',
    price: 69000,
    image: './assets/images/comp-silk-bouquet.jpg'
  }
];

/* ==========================================================================
   2.8 Seasonal Picks — Christmas Collection (12 Verified Festive Items)
   ========================================================================== */
export const SEASONAL_PICKS = [
  {
    id: 'sp-candy-cane',
    name: 'Candy Cane',
    group: 'seasonal',
    category: 'christmas',
    categoryLabel: 'Christmas Collection',
    description: 'Traditional red-and-white peppermint candy canes.',
    price: 39000,
    image: './assets/images/christmas-merry-box.jpg'
  },
  {
    id: 'sp-gingerbread',
    name: 'Gingerbread Man Cookies',
    group: 'seasonal',
    category: 'christmas',
    categoryLabel: 'Christmas Collection',
    description: 'Festive gingerbread cookies shaped like little people.',
    price: 109000,
    image: './assets/images/festive-tea-box.jpg'
  },
  {
    id: 'sp-choco-tin',
    name: 'Christmas Chocolate Tin',
    group: 'seasonal',
    category: 'christmas',
    categoryLabel: 'Christmas Collection',
    description: 'Assorted chocolates packaged in a festive Christmas tin.',
    price: 139000,
    image: './assets/images/christmas-merry-box.jpg'
  },
  {
    id: 'sp-hot-cocoa',
    name: 'Hot Cocoa Kit',
    group: 'seasonal',
    category: 'christmas',
    categoryLabel: 'Christmas Collection',
    description: 'A cozy hot chocolate set with cocoa powder and marshmallows.',
    price: 129000,
    image: './assets/images/festive-tea-box.jpg'
  },
  {
    id: 'sp-xmas-candle',
    name: 'Christmas Scented Candle',
    group: 'seasonal',
    category: 'christmas',
    categoryLabel: 'Christmas Collection',
    description: 'A festive candle with a warm, cozy Christmas fragrance.',
    price: 149000,
    image: './assets/images/comp-soy-candle.jpg'
  },
  {
    id: 'sp-xmas-mug',
    name: 'Christmas Ceramic Mug',
    group: 'seasonal',
    category: 'christmas',
    categoryLabel: 'Christmas Collection',
    description: 'A ceramic mug featuring a festive Christmas design.',
    price: 159000,
    image: './assets/images/christmas-merry-box.jpg'
  },
  {
    id: 'sp-santa-plush',
    name: 'Mini Santa Plushie',
    group: 'seasonal',
    category: 'christmas',
    categoryLabel: 'Christmas Collection',
    description: 'A soft miniature Santa Claus plush toy.',
    price: 119000,
    image: './assets/images/comp-grad-bear.jpg'
  },
  {
    id: 'sp-snowman-plush',
    name: 'Mini Snowman Plushie',
    group: 'seasonal',
    category: 'christmas',
    categoryLabel: 'Christmas Collection',
    description: 'A cute miniature snowman plush toy.',
    price: 119000,
    image: './assets/images/christmas-merry-box.jpg'
  },
  {
    id: 'sp-snow-globe',
    name: 'Mini Snow Globe',
    group: 'seasonal',
    category: 'christmas',
    categoryLabel: 'Christmas Collection',
    description: 'A decorative snow globe featuring a winter scene.',
    price: 149000,
    image: './assets/images/holiday-rose-box.jpg'
  },
  {
    id: 'sp-stocking',
    name: 'Christmas Stocking',
    group: 'seasonal',
    category: 'christmas',
    categoryLabel: 'Christmas Collection',
    description: 'A decorative Christmas stocking for small gifts and treats.',
    price: 79000,
    image: './assets/images/festive-tea-box.jpg'
  },
  {
    id: 'sp-ornaments',
    name: 'Christmas Tree Ornament Set',
    group: 'seasonal',
    category: 'christmas',
    categoryLabel: 'Christmas Collection',
    description: 'A small set of festive Christmas tree ornaments.',
    price: 89000,
    image: './assets/images/christmas-merry-box.jpg'
  },
  {
    id: 'sp-reindeer-keychain',
    name: 'Reindeer Keychain',
    group: 'seasonal',
    category: 'christmas',
    categoryLabel: 'Christmas Collection',
    description: 'A festive keychain featuring a reindeer design.',
    price: 79000,
    image: './assets/images/grad-keepsake-set.jpg'
  }
];

export const ALL_STUDIO_ITEMS = [...EVERYDAY_PICKS, ...SEASONAL_PICKS];

export const STUDIO_ITEMS_BY_ID = Object.fromEntries(
  ALL_STUDIO_ITEMS.map((item) => [item.id, item])
);

/* ==========================================================================
   2.6 Ready-Made Gift Boxes (16 Verified SKUs = 8 Designs × Petite & Grand)
   ========================================================================== */
export const READY_MADE_SKUS = [
  {
    id: 'birthday-bliss-petite',
    designId: 'birthday-bliss',
    name: 'Birthday Bliss',
    occasion: 'birthday',
    occasionLabel: 'Birthday',
    holidaySubtags: ['valentine', 'womens-day'],
    size: 'petite',
    sizeLabel: 'Petite',
    price: 379000,
    badge: 'Best Seller',
    isBestSeller: true,
    isNew: false,
    itemsIncluded: ['Scented Candle', 'Hand Cream', 'Chocolate Box'],
    summary: 'A cheerful, relaxing birthday gesture pairing soothing fragrance, hand care, and artisan chocolates.',
    images: [
      './assets/images/birthday-bliss-box.jpg',
      './assets/images/comp-soy-candle.jpg',
      './assets/images/finished-box-closed.jpg'
    ]
  },
  {
    id: 'birthday-bliss-grand',
    designId: 'birthday-bliss',
    name: 'Birthday Bliss',
    occasion: 'birthday',
    occasionLabel: 'Birthday',
    holidaySubtags: ['valentine', 'womens-day'],
    size: 'grand',
    sizeLabel: 'Grand',
    price: 649000,
    badge: 'Best Seller',
    isBestSeller: true,
    isNew: false,
    itemsIncluded: ['Scented Candle', 'Hand Cream', 'Ceramic Mug', 'Chocolate Box', 'Mini Plushie'],
    summary: 'Our signature complete birthday box filled with five warm, pampering favorites.',
    images: [
      './assets/images/birthday-bliss-box.jpg',
      './assets/images/hero-showcase.jpg',
      './assets/images/finished-box-closed.jpg'
    ]
  },
  {
    id: 'sweet-celebration-petite',
    designId: 'sweet-celebration',
    name: 'Sweet Celebration',
    occasion: 'birthday',
    occasionLabel: 'Birthday',
    holidaySubtags: ['valentine'],
    size: 'petite',
    sizeLabel: 'Petite',
    price: 339000,
    badge: 'New',
    isBestSeller: false,
    isNew: true,
    itemsIncluded: ['Mini Plushie', 'Chocolate Box', 'Mini Candy Jar'],
    summary: 'A playful, sweet trio designed to bring an instant smile on birthdays and anniversaries.',
    images: [
      './assets/images/holiday-rose-box.jpg',
      './assets/images/comp-grad-bear.jpg',
      './assets/images/finished-box-closed.jpg'
    ]
  },
  {
    id: 'sweet-celebration-grand',
    designId: 'sweet-celebration',
    name: 'Sweet Celebration',
    occasion: 'birthday',
    occasionLabel: 'Birthday',
    holidaySubtags: ['valentine', 'womens-day'],
    size: 'grand',
    sizeLabel: 'Grand',
    price: 629000,
    badge: '',
    isBestSeller: false,
    isNew: false,
    itemsIncluded: ['Scented Candle', 'Ceramic Mug', 'Chocolate Box', 'Mini Plushie', 'Hair Claw Clip'],
    summary: 'An elevated celebration box blending cozy lifestyle keepsakes with sweet treats.',
    images: [
      './assets/images/holiday-rose-box.jpg',
      './assets/images/birthday-bliss-box.jpg',
      './assets/images/finished-box-closed.jpg'
    ]
  },
  {
    id: 'the-next-chapter-petite',
    designId: 'the-next-chapter',
    name: 'The Next Chapter',
    occasion: 'graduation',
    occasionLabel: 'Graduation',
    holidaySubtags: ['mens-day'],
    size: 'petite',
    sizeLabel: 'Petite',
    price: 359000,
    badge: 'Best Seller',
    isBestSeller: true,
    isNew: false,
    itemsIncluded: ['Ceramic Mug', 'Mini Notebook', 'Butter Cookies'],
    summary: 'Encouraging, practical essentials for graduates stepping into their exciting new chapter.',
    images: [
      './assets/images/grad-gift-box.jpg',
      './assets/images/corp-event-box.jpg',
      './assets/images/finished-box-closed.jpg'
    ]
  },
  {
    id: 'the-next-chapter-grand',
    designId: 'the-next-chapter',
    name: 'The Next Chapter',
    occasion: 'graduation',
    occasionLabel: 'Graduation',
    holidaySubtags: [],
    size: 'grand',
    sizeLabel: 'Grand',
    price: 599000,
    badge: '',
    isBestSeller: true,
    isNew: false,
    itemsIncluded: ['Ceramic Mug', 'Mini Notebook', 'Scented Candle', 'Hand Cream', 'Butter Cookies'],
    summary: 'A generous graduation keepsake set pairing daily desk companions with calming self-care.',
    images: [
      './assets/images/grad-gift-box.jpg',
      './assets/images/comp-soy-candle.jpg',
      './assets/images/finished-box-closed.jpg'
    ]
  },
  {
    id: 'bright-beginnings-petite',
    designId: 'bright-beginnings',
    name: 'Bright Beginnings',
    occasion: 'graduation',
    occasionLabel: 'Graduation',
    holidaySubtags: ['mens-day'],
    size: 'petite',
    sizeLabel: 'Petite',
    price: 409000,
    badge: 'New',
    isBestSeller: false,
    isNew: true,
    itemsIncluded: ['Tumbler', 'Mini Notebook', 'Butter Cookies'],
    summary: 'Built for busy new beginnings with an insulated tumbler, daily notebook, and buttery treats.',
    images: [
      './assets/images/grad-keepsake-set.jpg',
      './assets/images/comp-engraved-tumbler.jpg',
      './assets/images/finished-box-closed.jpg'
    ]
  },
  {
    id: 'bright-beginnings-grand',
    designId: 'bright-beginnings',
    name: 'Bright Beginnings',
    occasion: 'graduation',
    occasionLabel: 'Graduation',
    holidaySubtags: ['mens-day'],
    size: 'grand',
    sizeLabel: 'Grand',
    price: 709000,
    badge: 'Best Seller',
    isBestSeller: true,
    isNew: false,
    itemsIncluded: ['Tumbler', 'Mini Notebook', 'Scented Candle', 'Hand Cream', 'Butter Cookies', 'Decorative Keychain'],
    summary: 'Our most comprehensive six-piece milestone collection celebrating academic achievement.',
    images: [
      './assets/images/grad-keepsake-set.jpg',
      './assets/images/grad-gift-box.jpg',
      './assets/images/finished-box-closed.jpg'
    ]
  },
  {
    id: 'merry-moments-petite',
    designId: 'merry-moments',
    name: 'Merry Moments',
    occasion: 'holidays',
    occasionLabel: 'Holidays',
    holidaySubtags: ['christmas', 'new-year'],
    size: 'petite',
    sizeLabel: 'Petite',
    price: 399000,
    badge: 'Sale',
    isChristmasPromo: true,
    isBestSeller: true,
    isNew: true,
    itemsIncluded: ['Christmas Scented Candle', 'Christmas Chocolate Tin', 'Christmas Tree Ornament Set'],
    summary: 'Festive winter aromatics, holiday chocolates, and keepsake tree ornaments wrapped in burgundy silk.',
    images: [
      './assets/images/christmas-merry-box.jpg',
      './assets/images/festive-tea-box.jpg',
      './assets/images/finished-box-closed.jpg'
    ]
  },
  {
    id: 'merry-moments-grand',
    designId: 'merry-moments',
    name: 'Merry Moments',
    occasion: 'holidays',
    occasionLabel: 'Holidays',
    holidaySubtags: ['christmas', 'new-year'],
    size: 'grand',
    sizeLabel: 'Grand',
    price: 679000,
    badge: 'Sale',
    isChristmasPromo: true,
    isBestSeller: true,
    isNew: true,
    itemsIncluded: ['Christmas Scented Candle', 'Christmas Chocolate Tin', 'Mini Snowman Plushie', 'Christmas Tree Ornament Set', 'Christmas Ceramic Mug'],
    summary: 'The flagship Christmas celebration box brimming with five joyful seasonal treasures.',
    images: [
      './assets/images/christmas-merry-box.jpg',
      './assets/images/hero-showcase.jpg',
      './assets/images/finished-box-closed.jpg'
    ]
  },
  {
    id: 'cozy-christmas-petite',
    designId: 'cozy-christmas',
    name: 'Cozy Christmas',
    occasion: 'holidays',
    occasionLabel: 'Holidays',
    holidaySubtags: ['christmas', 'new-year'],
    size: 'petite',
    sizeLabel: 'Petite',
    price: 319000,
    badge: 'Sale',
    isChristmasPromo: true,
    isBestSeller: false,
    isNew: true,
    itemsIncluded: ['Hot Cocoa Kit', 'Candy Cane', 'Gingerbread Man Cookies'],
    summary: 'Everything needed for a warm, sweet December evening by the tree.',
    images: [
      './assets/images/festive-tea-box.jpg',
      './assets/images/christmas-merry-box.jpg',
      './assets/images/finished-box-closed.jpg'
    ]
  },
  {
    id: 'cozy-christmas-grand',
    designId: 'cozy-christmas',
    name: 'Cozy Christmas',
    occasion: 'holidays',
    occasionLabel: 'Holidays',
    holidaySubtags: ['christmas', 'new-year'],
    size: 'grand',
    sizeLabel: 'Grand',
    price: 719000,
    badge: 'Sale',
    isChristmasPromo: true,
    isBestSeller: true,
    isNew: true,
    itemsIncluded: ['Hot Cocoa Kit', 'Candy Cane', 'Gingerbread Man Cookies', 'Christmas Scented Candle', 'Mini Snow Globe', 'Christmas Stocking'],
    summary: 'Six nostalgic holiday delights featuring a winter snow globe, cocoa kit, candle, and festive treats.',
    images: [
      './assets/images/festive-tea-box.jpg',
      './assets/images/christmas-merry-box.jpg',
      './assets/images/finished-box-closed.jpg'
    ]
  },
  {
    id: 'little-celebration-petite',
    designId: 'little-celebration',
    name: 'Little Celebration',
    occasion: 'events',
    occasionLabel: 'Events',
    holidaySubtags: ['new-year'],
    size: 'petite',
    sizeLabel: 'Petite',
    price: 299000,
    badge: '',
    isBestSeller: false,
    isNew: false,
    itemsIncluded: ['Mini Room Spray', 'Butter Cookies', 'Decorative Keychain'],
    summary: 'A versatile, budget-friendly token of appreciation for club events, parties, and milestones.',
    images: [
      './assets/images/corp-event-box.jpg',
      './assets/images/new-aroma-box.jpg',
      './assets/images/finished-box-closed.jpg'
    ]
  },
  {
    id: 'little-celebration-grand',
    designId: 'little-celebration',
    name: 'Little Celebration',
    occasion: 'events',
    occasionLabel: 'Events',
    holidaySubtags: ['new-year'],
    size: 'grand',
    sizeLabel: 'Grand',
    price: 579000,
    badge: '',
    isBestSeller: false,
    isNew: false,
    itemsIncluded: ['Mini Room Spray', 'Ceramic Mug', 'Butter Cookies', 'Chocolate Box', 'Decorative Keychain'],
    summary: 'A refined five-item gift box crafted for farewells, team milestones, and special gatherings.',
    images: [
      './assets/images/corp-event-box.jpg',
      './assets/images/corp-vip-box.jpg',
      './assets/images/finished-box-closed.jpg'
    ]
  },
  {
    id: 'thank-you-petite',
    designId: 'thank-you',
    name: 'Thank You',
    occasion: 'events',
    occasionLabel: 'Events',
    holidaySubtags: ['womens-day'],
    size: 'petite',
    sizeLabel: 'Petite',
    price: 309000,
    badge: '',
    isBestSeller: false,
    isNew: false,
    itemsIncluded: ['Hand Cream', 'Chocolate Box', 'Decorative Keychain'],
    summary: 'A warm, graceful way to express sincere gratitude to mentors, colleagues, or friends.',
    images: [
      './assets/images/corp-vip-box.jpg',
      './assets/images/hero-showcase.jpg',
      './assets/images/finished-box-closed.jpg'
    ]
  },
  {
    id: 'thank-you-grand',
    designId: 'thank-you',
    name: 'Thank You',
    occasion: 'events',
    occasionLabel: 'Events',
    holidaySubtags: ['womens-day', 'mens-day'],
    size: 'grand',
    sizeLabel: 'Grand',
    price: 729000,
    badge: 'Best Seller',
    isBestSeller: true,
    isNew: false,
    itemsIncluded: ['Reed Diffuser', 'Hand Cream', 'Ceramic Mug', 'Chocolate Box', 'Butter Cookies', 'Decorative Keychain'],
    summary: 'Our most distinguished six-piece gratitude curation featuring a reed diffuser and ceramic mug.',
    images: [
      './assets/images/corp-vip-box.jpg',
      './assets/images/new-aroma-box.jpg',
      './assets/images/finished-box-closed.jpg'
    ]
  }
];

export function formatVND(amount) {
  const num = Math.max(0, Math.round(Number(amount) || 0));
  return num.toLocaleString('en-US') + 'đ';
}

export function calculateReadyMadePrice(skuPrice, lidName = '') {
  const hasEngraving = Boolean(lidName && lidName.trim().length > 0);
  const engravingFee = hasEngraving ? CUSTOMIZATION_FEES.readyMadeLidEngraving : 0;
  return {
    basePrice: skuPrice,
    engravingFee,
    unitTotal: skuPrice + engravingFee
  };
}

export function calculateCustomBoxTotal(boxSizeId, selectedItemsMap = {}) {
  const box = BOX_TYPES[boxSizeId] || BOX_TYPES.petite;
  let itemCount = 0;
  let itemsSubtotal = 0;
  for (const [itemId, qty] of Object.entries(selectedItemsMap)) {
    const count = Math.max(0, Number(qty) || 0);
    const item = STUDIO_ITEMS_BY_ID[itemId];
    if (item && count > 0) {
      itemCount += count;
      itemsSubtotal += item.price * count;
    }
  }
  return {
    box,
    itemCount,
    baseBoxPrice: box.basePrice,
    itemsSubtotal,
    engravingFee: CUSTOMIZATION_FEES.studioLidEngraving,
    cardFee: CUSTOMIZATION_FEES.greetingCardNote,
    total: box.basePrice + itemsSubtotal
  };
}

/* ==========================================================================
   Seed Product Ratings & Cherié Moment Community Feed
   ========================================================================== */
export const INITIAL_PRODUCT_REVIEWS = {
  'birthday-bliss': [
    { id: 'rev-1', author: 'Minh Anh', stars: 5, date: 'Nov 24, 2026', comment: 'The ivory box and burgundy silk ribbon looked gorgeous in person. My best friend loved the candle scent!' },
    { id: 'rev-2', author: 'Sophia Nguyen', stars: 5, date: 'Nov 19, 2026', comment: 'Ordered the Grand size with her name on the lid—clean foil lettering and fast HCMC delivery.' }
  ],
  'the-next-chapter': [
    { id: 'rev-3', author: 'Hoang Nam', stars: 5, date: 'Nov 22, 2026', comment: 'Practical graduation gift! The ceramic mug and notebook feel super well-made.' }
  ],
  'merry-moments': [
    { id: 'rev-4', author: 'Claire Tran', stars: 5, date: 'Nov 27, 2026', comment: 'Such a cozy holiday set. The Christmas candle smells warm without being overpowering.' }
  ],
  'thank-you': [
    { id: 'rev-5', author: 'Daniel Le', stars: 5, date: 'Nov 18, 2026', comment: 'Sent this to my internship mentor—classy presentation and thoughtful handwritten note.' }
  ]
};

export const MOMENT_HASHTAGS = [
  'Birthday',
  'Anniversary',
  'Graduation',
  'Christmas',
  'Holidays',
  'Events',
  'ThankYou',
  'GiftStudio',
  'UnboxingJoy',
  'BestFriends',
  'CozyVibes',
  'SweetMoments'
];

export const INITIAL_MOMENTS = [
  {
    id: 'mom-1',
    title: 'Best Birthday Surprise Ever',
    author: '@linh.chee',
    feeling: 'Feeling grateful 😊',
    story: 'Opened this personalized CheriéBox with my name stamped right on the lid! Every single piece inside—from the soy candle to the chocolate box—felt so thoughtful.',
    hashtag: 'Birthday',
    image: './assets/images/moment-unboxing-joy.jpg',
    likes: 102,
    saves: 48,
    likedByMe: false,
    savedByMe: false,
    createdAt: '2 hours ago',
    comments: [
      {
        id: 'cmt-101',
        author: '@maya.tran',
        text: 'OMG so great! I love how neat the burgundy ribbon looks!',
        likes: 10,
        likedByMe: false,
        replies: [
          { id: 'rep-1', author: '@linh.chee', text: 'Right?! I am keeping the box for my desk keepsakes!' }
        ]
      }
    ]
  },
  {
    id: 'mom-2',
    title: 'Our 2nd Anniversary Custom Box',
    author: '@khanh.vy',
    feeling: 'Feeling so happy 🥰',
    story: 'Built a Petite box in The Gift Studio with a scented candle, lip balm, chocolate box, and mini plushie. Writing the greeting card online saved me so much time!',
    hashtag: 'Anniversary',
    image: './assets/images/holiday-rose-box.jpg',
    likes: 89,
    saves: 37,
    likedByMe: false,
    savedByMe: false,
    createdAt: 'Yesterday',
    comments: [
      {
        id: 'cmt-102',
        author: '@alex.pham',
        text: 'Stealing this exact combo for next month, thank you!',
        likes: 6,
        likedByMe: false,
        replies: []
      }
    ]
  },
  {
    id: 'mom-3',
    title: 'Early Holiday Cheer',
    author: '@hannah.ng',
    feeling: 'Feeling festive 🎄',
    story: 'Got the Merry Moments box for our secret Santa exchange and everyone wanted to know where it came from.',
    hashtag: 'Christmas',
    image: './assets/images/christmas-merry-box.jpg',
    likes: 124,
    saves: 64,
    likedByMe: false,
    savedByMe: false,
    createdAt: '3 days ago',
    comments: []
  },
  {
    id: 'mom-4',
    title: 'Cheers to Graduation Day',
    author: '@minh.quan',
    feeling: 'Feeling proud 🎓',
    story: 'Gifted Bright Beginnings to my sister on her graduation morning. Having the tumbler and notebook together was spot on.',
    hashtag: 'Graduation',
    image: './assets/images/grad-gift-box.jpg',
    likes: 76,
    saves: 29,
    likedByMe: false,
    savedByMe: false,
    createdAt: '5 days ago',
    comments: []
  }
];

export const VN_LOCATIONS = {
  'Ho Chi Minh City': {
    zone: 'hcmc',
    shippingFee: 25000,
    eta: 'Approximately 1 day via GHN',
    districts: [
      'District 1', 'District 3', 'District 4', 'District 5', 'District 7',
      'District 10', 'Binh Thanh District', 'Phu Nhuan District', 'Tan Binh District',
      'Go Vap District', 'Thu Duc City'
    ]
  },
  'Binh Duong': {
    zone: 'inter-regional',
    shippingFee: 32000,
    eta: 'Approximately 1–2 days via GHN',
    districts: ['Thu Dau Mot City', 'Di An City', 'Thuan An City']
  },
  'Dong Nai': {
    zone: 'inter-regional',
    shippingFee: 32000,
    eta: 'Approximately 1–2 days via GHN',
    districts: ['Bien Hoa City', 'Long Thanh District']
  },
  'Can Tho': {
    zone: 'inter-regional',
    shippingFee: 35000,
    eta: 'Approximately 1–2 days via GHN',
    districts: ['Ninh Kieu District', 'Cai Rang District']
  },
  'Da Nang': {
    zone: 'inter-provincial',
    shippingFee: 42000,
    eta: 'Approximately 2–3 days via GHN',
    districts: ['Hai Chau District', 'Son Tra District', 'Ngu Hanh Son District']
  },
  'Ha Noi': {
    zone: 'inter-provincial',
    shippingFee: 45000,
    eta: 'Approximately 2–3 days via GHN',
    districts: ['Hoan Kiem District', 'Ba Dinh District', 'Dong Da District', 'Cau Giay District', 'Tay Ho District']
  }
};
