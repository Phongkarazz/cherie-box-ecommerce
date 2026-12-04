# CHERIÉ BOX — Upgraded Website Product Specifications (`product.specifics.md`)

> **Version:** 2.0 (Optimal English Edition)  
> **Site Language:** 100% English (Customer-facing UI & Content)  
> **Target Deployment:** Static Multi-Page Web App (Pure HTML5, Vanilla CSS3, ES6 Modular JavaScript + `localStorage`) deployed on Vercel & GitHub Pages  
> **Source Alignment:** Synthesized and optimized from team feedback (`specific.docx`) and business/product knowledge base (`chatbot.docx`).

---

## 1. Design Philosophy & Guiding Principles

Every architectural, visual, and UX decision in CHERIÉ BOX v2.0 must adhere strictly to five pillars:

1. **Useful & Practical:** Every button, filter, counter, and live preview element must directly assist the user in discovering, customizing, or purchasing a gift. Zero decorative bloat, zero unused widgets, and zero dead links.
2. **Aesthetic & Harmonious:** Warm, minimalist editorial boutique aesthetic featuring generous whitespace, refined serif/sans typography pairing, cohesive product photography, and **fixed signature box & ribbon colors** to preserve unmistakable brand identity.
3. **Intuitive (Zero Learning Curve):** First-time visitors must immediately grasp the flow—whether picking a Ready-Made Gift Box in 2 clicks or building a bespoke box in *The Gift Studio*—without needing tutorials or tooltips.
4. **Purposeful Minimalism:** Streamlined **Cash on Delivery (COD) only** checkout, collapsible filter drawers, clean 3-step customization (`Pick It → Make It → Give It`), and frictionless post-delivery actions.
5. **Attention to Detail:** Crisp micro-interactions including a **Shopee-style parabolic fly-to-cart animation**, live running price calculation, real-time lid engraving preview, capacity feedback, and seamless responsiveness across Desktop (`1280px+`), Tablet (`768px`), and Mobile (`390px`).

---

## 2. Optimal Upgrade Decisions & Conflict Resolution (v1 → v2)

During cross-audit of `specific.docx` and `chatbot.docx`, several inconsistencies and ambiguities were identified and resolved into a single **Optimal v2 Specification**:

| Topic | Conflict / Gap Identified in Source Docs | Optimal v2 Resolution |
| :--- | :--- | :--- |
| **Language & Scope** | v1 was Vietnamese with B2B wholesale tiers & VIP points; v2 docs define a **100% English** B2C boutique focused on Ready-Made Boxes, The Gift Studio, and Cherié Moment. | Rebuild all customer-facing pages in **100% natural English**. Remove B2B wholesale pricing tables and VIP tier clutter to honor *Purposeful Minimalism*. |
| **Box & Ribbon Customization** | v1 offered 4 selectable box materials/colors; `chatbot.docx` mandates **fixed box & ribbon colors** with **2 box sizes (`Petite` & `Grand`)**. | Standardize on **1 signature box & ribbon aesthetic** (Warm Ivory Rigid Box + Burgundy Silk Ribbon + Gold Foil accent) in **2 sizes**: `Petite` (`1–4 items`, `45,000 VND`) and `Grand` (`5–8 items`, `65,000 VND`). |
| **Payment Methods** | v1 included COD, VietQR, MoMo, ZaloPay; `chatbot.docx` mandates **COD only**. | Checkout supports **Cash on Delivery (COD) exclusively**—eliminating payment friction and visual clutter. |
| **Delivery Fee** | `chatbot.docx` Sec. 6 & 9 state GHN shipping fee is calculated separately at checkout, while Sec. 8 FAQ contradicted this ("included in price"). | Standardize everywhere: **GHN delivery fee is calculated separately** based on delivery zone/weight and displayed transparently in the Checkout Order Summary before confirmation. |
| **Post-Delivery Notification Actions** | `specific.docx` specifies two inline buttons (**`Rating`** without photo/video + **`Return`** with strictly 2 reasons + photo/video), while `chatbot.docx` referred to a `"Complain"` button / `"feedback corner"`. | Delivery confirmation notification embeds exactly two action buttons at the bottom: **`Rating`** (Stars + Text Comment only) and **`Return`** (strictly 2 options: *Damaged/Defective Item* or *Wrong Item Received* + Photo/Video upload + Submit). |
| **Personalization Fees** | `image_3.png` specifies `70.000` for Ready-Made lid engraving while `image_5.png` specifies `Free` in The Gift Studio (and `Free` for all Greeting Cards). | **Ready-Made Box Lid Engraving = `+70,000 VND`** (optional); **The Gift Studio Lid Engraving = `Free` (`0 VND`)**; **Greeting Card Note = `Free` (`0 VND`)** everywhere. |
| **Phantom SKU ("Sweet Moments Box")** | `chatbot.docx` Sec. 9 listed `"Sweet Moments Box"` for Valentine's Day, which does not exist in the official 16-SKU catalog. | Enforce a strict **Single Source of Truth Catalog** (`16 Ready-Made SKUs`, `15 Everyday Picks`, `12 Christmas Seasonal Picks`). All UI views and Chatbot recommendations read from this exact dataset. |

---

## 3. Brand Identity, Contact & Visual System

### 3.1 Brand Essence
- **Brand Name:** `CHERIÉ BOX` (`CheriéBox` wordmark)
- **Hero Tagline:** *"A moment to cherish / A memory to keep"* (displayed on Home and Cherié Moment hero banners; top navbar remains clean).
- **Mission:** *"To make every gift more meaningful by turning personal thoughts into thoughtful gestures and moments worth cherishing."*
- **Core Values:**
  1. **Personalization** — Every gift reflects the recipient's personality and preferences.
  2. **Thoughtfulness** — Every detail contributes to making a gift more meaningful.
  3. **Convenience** — Select, personalize, and send gifts seamlessly in one place.
  4. **Creativity** — Freedom to combine curated items into a one-of-a-kind box.
- **Service Area:** Primarily Ho Chi Minh City (HCMC), with inter-regional and inter-provincial delivery across Vietnam via **Giao Hàng Nhanh (GHN)**.
- **Official Contacts:**
  - **Phone / Zalo:** `1900 8593`
  - **Email:** `cheriebox24@gmail.com`
  - **Social Links:** Direct app/web links to **Instagram**, **Facebook**, and **TikTok**.

### 3.2 Editorial Design Tokens
- **Palette:**
  - Canvas Background: `#FAF7F2` (Warm Ivory Paper)
  - Card Surface: `#FFFFFF` (Crisp White)
  - Secondary Surface: `#F3EDE4` (Soft Sand Linen)
  - Primary Accent (Signature Ribbon): `#772C36` (Deep Burgundy) / Hover `#5E2129`
  - Secondary Accent (Foil Engraving): `#BA883B` (Champagne Gold)
  - Semantic Success / Delivery Accent: `#436A52` (Botanical Sage)
  - Primary Ink / Footer Surface: `#2C1E1A` (Warm Espresso)
- **Typography:**
  - Editorial Headings: `Cormorant Garamond` (Serif)
  - Signature Box Lid Foil Engraving (`Cindy Chen` Style): `Allison` (`--font-engraving`, paired across Ready-Made `Box Lid` and Gift Studio `Your Gift Box` 3D Lid)
  - Interface Copy, Filters & Prices: `Plus Jakarta Sans` (Clean Geometric Sans)
- **Signature Box Presentation:** Fixed Warm Ivory matte rigid box lined with Blush-Pink shredded crinkle paper, tied with Deep Burgundy satin ribbon and Champagne Gold Foil calligraphy engraving.

---

## 4. Global Navigation, Header & Authentication Flow

### 4.1 Sticky Header Layout
- **Left:** `CHERIÉ BOX` wax-seal emblem + wordmark (links to `index.html`).
- **Center Navigation Bar:**
  - `Home` (`index.html`)
  - `Shop` (`shop.html`) — Dropdown shortcuts for `All Gifts`, `Birthday`, `Graduation`, `Holidays`, `Events`
  - `The Gift Studio` (`gift-studio.html`)
  - `Cherié Moment` (`cherie-moment.html`)
  - `About` (`about.html`)
- **Right Action Cluster:**
  1. **Search Trigger / Input:** Instant search across Ready-Made Boxes and Studio items.
  2. **Notification Bell (`🔔`):** Unread badge counter; opens Notification Popover listing GHN tracking alerts and Delivered Order notifications (with inline **`Rating`** and **`Return`** action buttons).
  3. **Shopping Cart (`🛍️`):** Live item badge + target anchor for the **fly-to-cart animation**; opens slide-over Cart Drawer.
  4. **Authentication Control (Strict State Transition per `specific.docx`):**
     - **Logged-Out State:** Displays a crisp **`Sign In`** button (NOT a person icon). Clicking routes cleanly to the dedicated full-screen Auth Portal (`auth.html?mode=login&returnTo=...`) offering **Log in / Sign up with Google**, **Log in / Sign up with Facebook**, and **Log in / Sign up with Email** powered by dual-mode Firebase Authentication (`js/core/auth-service.js` + `js/core/auth-config.js`) with a safe built-in Demo Account Chooser fallback.
     - **Logged-In State:** Only **after successful sign-in** does the button transition into a **User Avatar / Silhouette Icon**. Clicking opens the clean Account Menu (*My Orders & Tracking*, *Saved Moments*, *Sign Out*).

### 4.2 Floating AI Gift Assistant
- Compact, unobtrusive chat bubble anchored at the bottom-right corner across all pages, strictly governed by `chatbotguidelines.md` (recommends only catalog products, guides users to *Shop* or *The Gift Studio*, answers shipping/COD/return questions).

---

## 5. Complete Product Catalog & Pricing Database (Single Source of Truth)

### 5.1 Customizable Box Sizes (Fixed Signature Colors)

| Box Size | Description | Capacity | Base Box Price |
| :--- | :--- | :---: | ---: |
| **Petite** | Compact signature gift box for a sweet, thoughtful gesture. | `1–4 items` | **45,000 VND** |
| **Grand** | Generous signature gift box for a complete, elevated gifting experience. | `5–8 items` | **65,000 VND** |

- **Customization Fees (Launch Policy):** Personalized Greeting Card = **Complimentary (`0 VND`)**; Optional Lid Name Engraving = **Complimentary (`0 VND`)**.
- **Pricing Rule:**
  - *Ready-Made Gift Box:* Fixed listed price (already includes box + curated items; never double-charge Base Box Price).
  - *Customizable Gift Box (The Gift Studio):* `Total = Base Box Price + Σ(Item Price × Item Quantity) + Customization Fees`.

### 5.2 Ready-Made Gift Boxes (24 Official SKUs across 4 Main Occasions & 5 Holidays)

> Ready-Made Gift Boxes are pre-arranged; customers choose `Petite` (`1–4 items`) or `Grand` (`5–8 items`) size and may optionally add live lid name engraving on a color-matched blank box lid (`+70,000 VND`) and a free greeting card message, but cannot swap individual items inside.

| Occasion | Box Name | Size | Included Items | Price (VND) | Christmas Promo Tag |
| :--- | :--- | :---: | :--- | ---: | :---: |
| **Birthday** | Birthday Bliss | Petite | Scented Candle, Hand Cream, Chocolate Box | 379,000đ | — |
| **Birthday** | Birthday Bliss | Grand | Scented Candle, Hand Cream, Ceramic Mug, Chocolate Box, Mini Plushie | 649,000đ | — |
| **Birthday** | Sweet Celebration | Petite | Mini Plushie, Chocolate Box, Mini Candy Jar | 339,000đ | — |
| **Birthday** | Sweet Celebration | Grand | Scented Candle, Ceramic Mug, Chocolate Box, Mini Plushie, Hair Claw Clip | 629,000đ | — |
| **Graduation** | The Next Chapter | Petite | Ceramic Mug, Mini Notebook, Butter Cookies | 359,000đ | — |
| **Graduation** | The Next Chapter | Grand | Ceramic Mug, Mini Notebook, Scented Candle, Hand Cream, Butter Cookies | 599,000đ | — |
| **Graduation** | Bright Beginnings | Petite | Tumbler, Mini Notebook, Butter Cookies | 409,000đ | — |
| **Graduation** | Bright Beginnings | Grand | Tumbler, Mini Notebook, Scented Candle, Hand Cream, Butter Cookies, Decorative Keychain | 709,000đ | — |
| **Holidays** *(Christmas)* | Merry Moments | Petite | Christmas Scented Candle, Christmas Chocolate Tin, Christmas Tree Ornament Set | 399,000đ | Eligible (up to 20% off selected) |
| **Holidays** *(Christmas)* | Merry Moments | Grand | Christmas Scented Candle, Christmas Chocolate Tin, Mini Snowman Plushie, Christmas Tree Ornament Set, Christmas Ceramic Mug | 679,000đ | Eligible (up to 20% off selected) |
| **Holidays** *(Christmas)* | Cozy Christmas | Petite | Hot Cocoa Kit, Candy Cane, Gingerbread Man Cookies | 319,000đ | Eligible (up to 20% off selected) |
| **Holidays** *(Christmas)* | Cozy Christmas | Grand | Hot Cocoa Kit, Candy Cane, Gingerbread Man Cookies, Christmas Scented Candle, Mini Snow Globe, Christmas Stocking | 719,000đ | Eligible (up to 20% off selected) |
| **Holidays** *(New Year)* | New Beginnings | Petite | Butter Cookies, Mini Candy Jar, Chocolate Box | 329,000đ | — |
| **Holidays** *(New Year)* | New Beginnings | Grand | Butter Cookies, Mini Candy Jar, Chocolate Box, Reed Diffuser, Ceramic Mug | 649,000đ | — |
| **Holidays** *(Valentine)* | Sweet Moments | Petite | Scented Candle, Chocolate Box, Mini Plushie | 399,000đ | — |
| **Holidays** *(Valentine)* | Sweet Moments | Grand | Scented Candle, Chocolate Box, Mini Plushie, Reed Diffuser, Butter Cookies | 699,000đ | — |
| **Holidays** *(Women's Day)* | Her Moment | Petite | Hand Cream, Scented Candle, Hair Claw Clip | 359,000đ | — |
| **Holidays** *(Women's Day)* | Her Moment | Grand | Hand Cream, Scented Candle, Hair Claw Clip, Chocolate Box, Ceramic Mug | 629,000đ | — |
| **Holidays** *(Men's Day)* | For Him | Petite | Tumbler, Mini Notebook, Butter Cookies | 399,000đ | — |
| **Holidays** *(Men's Day)* | For Him | Grand | Tumbler, Reed Diffuser, Ceramic Mug, Chocolate Box, Decorative Keychain | 699,000đ | — |
| **Events** | Little Celebration | Petite | Mini Room Spray, Butter Cookies, Decorative Keychain | 299,000đ | — |
| **Events** | Little Celebration | Grand | Mini Room Spray, Ceramic Mug, Butter Cookies, Chocolate Box, Decorative Keychain | 579,000đ | — |
| **Events** | Thank You | Petite | Hand Cream, Chocolate Box, Decorative Keychain | 309,000đ | — |
| **Events** | Thank You | Grand | Reed Diffuser, Hand Cream, Ceramic Mug, Chocolate Box, Butter Cookies, Decorative Keychain | 729,000đ | — |

### 5.3 Everyday Picks — 15 Items Divided Into 5 Subcategories (For The Gift Studio)

| Subcategory | Product Name | Short Description | Price (VND) |
| :--- | :--- | :--- | ---: |
| **Candles & Fragrance** | Scented Candle | A scented candle for a relaxing atmosphere. | 129,000đ |
| **Candles & Fragrance** | Mini Room Spray | A compact room spray with a refreshing fragrance. | 99,000đ |
| **Candles & Fragrance** | Reed Diffuser | A decorative diffuser for a pleasant room fragrance. | 159,000đ |
| **Beauty & Self-care** | Hand Cream | A moisturizing hand cream for everyday care. | 89,000đ |
| **Beauty & Self-care** | Lip Balm | A nourishing lip balm for soft lips. | 69,000đ |
| **Beauty & Self-care** | Sheet Mask Set | A set of facial masks for skincare routines. | 79,000đ |
| **Lifestyle** | Ceramic Mug | A minimalist ceramic mug for daily use. | 139,000đ |
| **Lifestyle** | Mini Notebook | A compact notebook for notes and daily thoughts. | 79,000đ |
| **Lifestyle** | Tumbler | A reusable tumbler for everyday drinks. | 189,000đ |
| **Sweets & Treats** | Chocolate Box | A small box of assorted chocolates. | 119,000đ |
| **Sweets & Treats** | Butter Cookies | A box of classic buttery cookies. | 99,000đ |
| **Sweets & Treats** | Mini Candy Jar | A small jar filled with assorted candies. | 69,000đ |
| **Little Extras** | Mini Plushie | A cute plush accessory for a thoughtful gift. | 109,000đ |
| **Little Extras** | Decorative Keychain | A small decorative keychain for everyday use. | 59,000đ |
| **Little Extras** | Hair Claw Clip | A stylish hair accessory for everyday use. | 69,000đ |

### 5.4 Seasonal Picks — Christmas Collection (12 Items, Flat Uncategorized Grid)

| Product Name | Short Description | Price (VND) |
| :--- | :--- | ---: |
| Candy Cane | Traditional red-and-white peppermint candy canes. | 39,000đ |
| Gingerbread Man Cookies | Festive gingerbread cookies shaped like little people. | 109,000đ |
| Christmas Chocolate Tin | Assorted chocolates packaged in a festive Christmas tin. | 139,000đ |
| Hot Cocoa Kit | A cozy hot chocolate set with cocoa powder and marshmallows. | 129,000đ |
| Christmas Scented Candle | A festive candle with a warm, cozy Christmas fragrance. | 149,000đ |
| Christmas Ceramic Mug | A ceramic mug featuring a festive Christmas design. | 159,000đ |
| Mini Santa Plushie | A soft miniature Santa Claus plush toy. | 119,000đ |
| Mini Snowman Plushie | A cute miniature snowman plush toy. | 119,000đ |
| Mini Snow Globe | A decorative snow globe featuring a winter scene. | 149,000đ |
| Christmas Stocking | A decorative Christmas stocking for small gifts and treats. | 79,000đ |
| Christmas Tree Ornament Set | A small set of festive Christmas tree ornaments. | 89,000đ |
| Reindeer Keychain | A festive keychain featuring a reindeer design. | 79,000đ |

---

## 6. Page-by-Page Functional & UX Specifications

### 6.1 Home Page (`index.html`)
1. **Full-Bleed Editorial Hero Banner:**
   - Full-width rectangular showcase where `hero-showcase.jpg` spans the entire frame, overlaid on the left with the official calligraphic **`Cherié BOX`** ribbon logo, 2-line tagline (*"A moment to cherish / A memory to keep"*), and bold red **`CUSTOMIZE NOW`** button (`→ gift-studio.html`).
2. **OUR BEST-SELLERS Carousel:**
   - Prominent uppercase heading (`OUR BEST-SELLERS`) displaying top-performing Ready-Made Gift Boxes with dedicated **`Previous (‹)`** and **`Next (›)`** arrow buttons and Fly-to-Cart animation.
3. **NEW FOR CHRISTMAS Promotional Split Section:**
   - **Left Column:** Prominent uppercase headline (`NEW FOR CHRISTMAS`), seasonal copy mentioning up to 20% off selected holiday items, and bold red **`SHOP NOW`** button routing directly to **`shop.html?occasion=holidays&sub=christmas`**.
   - **Right Column:** Fast (`1.8s`), scroll-activated horizontal back-and-forth image carousel smoothly gliding across the Christmas Ready-Made Boxes (*Merry Moments Petite/Grand* & *Cozy Christmas Petite/Grand*) as soon as the user scrolls into view, complete with `‹ / ›` arrows and indicator dots.
4. **CREATE YOUR “MOMENT” Bespoke Gifting Strip:**
   - Prominent uppercase heading (`CREATE YOUR “MOMENT”`) with bold red **`CREATE NOW →`** button routing directly to **`gift-studio.html`**.
5. **SHOP BY OCCASION Grid (4 Cards):**
   - Prominent uppercase heading (`SHOP BY OCCASION`) with 4 cards (**HOLIDAY**, **BIRTHDAY**, **GRADUATION**, **EVENTS**), each featuring a bold red **`SHOP NOW`** button routing directly to `shop.html?occasion=...`.

---

### 6.2 Shop Page (`shop.html`) & Product Detail (`product.html`)

#### A. Shop Catalog Controls
1. **Occasion Category Tabs:** `All`, `Birthday`, `Graduation`, `Holidays`, `Events` — clicking filters immediately and syncs URL query params (`?occasion=...`).
2. **Simultaneous `Filter by` + `Sort by` Bar:**
   - **`Filter by` (Collapsible Dropdown Triggers per `specific.docx`):**
     - **`Price ▾` dropdown button:** Toggles checkbox/radio options (`All Prices`, `Under 300,000đ`, `300,000đ – 500,000đ`, `500,000đ – 900,000đ`).
     - **`Box ▾` dropdown button:** Toggles box size options (`All Sizes`, `Petite (1–4 items)`, `Grand (5–8 items)`).
     - Active filter pills display clearly with a 1-click `Clear all` link when filters are applied.
   - **`Sort by` dropdown:** `Featured`, `Best Selling`, `Price: Low to High`, `Price: High to Low`, `Newest`.
   - **Cumulative Engine:** All active states (`occasion` + `price` + `boxSize` + `search` + `sort`) evaluate together cleanly in a single pure pipeline without resetting each other.
3. **Product Cards & Micro-Interactions:**
   - Displays clean square studio photo, Occasion badge, Box Size pill (`Petite` / `Grand`), Title, Included item count summary, and Price.
   - Two action buttons on every card:
     - **`Buy Now`** $\rightarrow$ Adds item to cart and immediately navigates to `checkout.html`.
     - **`Add to Cart`** $\rightarrow$ Triggers the **Shopee-style Fly-to-Cart animation**: clones a `44×44px` circular thumbnail at the clicked card's coordinates, animates it smoothly along a curved arc (`cubic-bezier` + scale down + fade) straight into the header `#header-cart-btn`, increments the cart counter, and triggers a subtle cart bounce.

#### B. Product Detail View (`product.html?id=<sku>`)
- **Dual Visual Preview Area (Per `specific.docx`):**
  1. **`Gift Box` Block:** Interactive product gallery with **`Previous (‹)`** and **`Next (›)`** arrows to slide through the outer box shot, open interior arrangement, and close-ups of individual included gifts.
  2. **`Box Lid` Block:** Dedicated visual rendering of the fixed signature CHERIÉ BOX lid showing live **Gold Foil Name Engraving** as the customer types an optional recipient name.
- **Details & Actions Column:**
  - Switch seamlessly between **`Petite`** and **`Grand`** variants of the same design (price & included items list update instantaneously).
  - Full bulleted list of included items.
  - Optional inputs: *Recipient Name for Box Lid Engraving* (live synced to the `Box Lid` block) and *Personal Greeting Card Message*.
  - **`Buy Now`** (→ `checkout.html`) and **`Add to Cart`** (Shopee-style fly-to-cart animation).
  - Verified Customer Ratings section (star average + text reviews submitted from delivered orders).

---

### 6.3 The Gift Studio (`gift-studio.html`) — 3-Step Visual Box Builder

```mermaid
flowchart LR
    S1["Step 1: Pick It\nChoose Petite (45k, 1–4 items)\nor Grand (65k, 5–8 items)"]
    S2["Step 2: Make It\nAdd Everyday Picks (5 groups)\n& Seasonal Picks (flat)\n+ Engrave Lid + Card Message"]
    S3["Step 3: Give It\nVerify Live Box Preview,\nItem Quantities & Total Price\n→ Add to Cart / Buy Now"]
    S1 --> S2 --> S3
```

1. **Left Column — Guided Selection Workspace:**
   - **Step 1 — Pick Your Box (`Pick It`):** Choose between **Petite (`45,000đ`, `1–4 items`)** and **Grand (`65,000đ`, `5–8 items`)**. *(Optimal UX Safeguard: If a user on `Petite` adds a 5th item, show a subtle 1-click inline toast/prompt: "Petite holds up to 4 items — Upgrade to Grand (+20,000đ) to fit up to 8 items?".)*
   - **Step 2 — Add Individual Products (`Make It`):**
     - Main switcher tabs: **`Everyday Picks`** vs **`Seasonal Picks (Christmas)`**.
     - Inside **`Everyday Picks`**: Categorized pill tabs / sections matching the 5 exact groups (`Candles & Fragrance`, `Beauty & Self-care`, `Lifestyle`, `Sweets & Treats`, `Little Extras`).
     - Inside **`Seasonal Picks`**: Flat, uncategorized grid of all 12 Christmas items (zero extra sub-tabs per `specific.docx`).
     - Each item tile has a 1-click **`+ Add to Box`** button (and inline `− qty +` stepper once added) that animates/drops the item directly onto the right-hand preview!
   - **Personalization Inputs:**
     - *Name Engraved on Box Lid (Optional)* — max 30 chars, updates the Box Lid preview on every keystroke.
     - *Personal Card Message (Optional)* — max 180 chars, updates handwritten card preview.
2. **Right Column — Sticky Live Gift Preview & Running Total (`Give It`):**
   - **Interactive Open Gift Box Preview:** Visually arranges thumbnails of **every added item inside the signature box interior**, each displaying a crisp **quantity badge** (`×1`, `×2`, etc.) and quick `− / + / ✕` controls directly on the preview list.
   - **Capacity Meter:** Visual slot indicator (e.g., `3 / 4 items selected` for Petite, `5 / 8 items selected` for Grand).
   - **Dedicated `Box Lid` Preview Tile:** Always visible right beside or toggled directly underneath the open box so the customer sees their **live engraved name** on the fixed signature burgundy/ivory lid.
   - **Live Running Price Breakdown:** Updates instantaneously on every add/remove:
     - `Base Box (Petite / Grand)` + `Selected Items Subtotal` + `Personalization (Complimentary)` = **`Estimated Total (VND)`**.
   - **CTAs:** **`Add to Cart`** (fly-to-cart animation; enabled once ≥1 item is inside the box) and **`Buy Now`** (→ `checkout.html`).

---

### 6.4 Cherié Moment (`cherie-moment.html`) — Community Feed

1. **Scrollable Hashtag Sidebar / Rail:**
   - Dedicated hashtag container with a **vertical scrollbar** (`max-height` + `overflow-y: auto` with refined custom thin scrollbar) listing curated and user-generated hashtags (`#AllMoments`, `#BirthdayBliss`, `#Graduation2026`, `#CozyChristmas`, `#GiftStudioDIY`, `#ThankYouGift`, `#UnboxingJoy`, `#ThoughtfulGestures`, `#AnniversaryBox`, `#EverydayTreats`, etc.).
   - Clicking any hashtag filters the moments feed instantaneously.
2. **Share a Moment Composer:**
   - Caption/story textarea, photo upload (with curated sample photos for effortless testing), and a **required Hashtag Selector** (checkbox chips allowing users to assign 1–3 hashtags to categorize their post).
   - Submitting publishes immediately to the top of the feed (persisted in `localStorage`) and updates hashtag counts.
3. **Social Engagement Controls on Every Post Card:**
   - **Like (`♥` Heart button):** Toggles active burgundy fill + increments/decrements live like count.
   - **Save (`🔖` Bookmark button):** Saves post into the user's Saved Moments tab/filter.
   - **Comments & Nested Replies:** Expandable comment thread allowing users to post new comments AND click **`Reply`** on any existing comment to append threaded replies (`@AuthorName ...`).

---

### 6.5 Streamlined COD Checkout, GHN Delivery & Post-Delivery Notifications

1. **Minimalist COD-Only Checkout (`checkout.html`):**
   - Clean 2-column layout:
     - **Left:** Delivery Details form (`Full Name`, `Phone Number`, `City/Province` selector for GHN zone estimation, `Full Street Address`, optional `Delivery Note`) + Locked Payment Method badge (**Cash on Delivery (COD) — Pay upon receiving your gift**; zero bank/card/e-wallet fields).
     - **Right:** Order Summary displaying items, box sizes, engraving/card details, Item Subtotal, **GHN Delivery Fee** (calculated by region: HCMC `~25,000đ`, Inter-regional `~35,000đ`, Inter-provincial `~45,000đ`), Estimated GHN transit window (`~1 day` HCMC / `1–2 days` inter-regional / `2–3 days` inter-provincial), and **Final COD Total**.
   - Confirming order generates an **Order ID** (`CB-XXXXXX`) and **GHN Tracking Code** (`GHNXXXXXX`), clears the cart, redirects to `order-success.html`, and pushes a shipping notification into the Notification Bell.
2. **Order Tracking (`tracking.html`):**
   - Preserves GHN tracking lookup by Order ID or Tracking Code, showing the 5-step milestone tracker (*Order Confirmed → Crafted & Engraved → Handed to GHN → Out for Delivery → Delivered*) and carrier info.
3. **Delivered Notification — Inline `Rating` & `Return` Actions (Exact `specific.docx` Flow):**
   - Once an order transitions to **`Delivered`**, a new notification appears inside the Notification Bell:
     - Message: *"Your order #CB-XXXXXX has been delivered! Thank you for gifting with CHERIÉ BOX."*
     - **Two buttons rendered directly below the notification text:**
       1. **`Rating`** $\rightarrow$ Opens a lightweight **Rate Your Gift** modal containing ONLY:
          - **1–5 Star Picker**
          - **Written Review Comment** textarea
          - **`Submit Review`** button *(strictly NO image or video upload field)*.
          - Submitted review immediately appears on the purchased product's detail page.
       2. **`Return`** $\rightarrow$ Opens a lightweight **Return Request** modal containing ONLY:
          - **Order ID** (pre-filled & locked)
          - **Reason Selector — Strictly 2 Options:**
            - `Damaged / Defective Item`
            - `Wrong Item Received`
          - **Photo / Video Evidence Upload** (required file input)
          - **`Submit Request`** button *(done — immediately confirms submission and notifies the CHERIÉ BOX support team for verification)*.

---

### 6.6 Footer, About Us, Brand Values & Utility Pages
- **About Us & Brand Values (`about.html`):** Preserves the clean boutique editorial layout structure from our existing design (Brand Story, Mission statement, 4 Core Values cards, and Crafting Process).
- **Social Links:** Clickable **Instagram**, **Facebook**, and **TikTok** icons opening their respective platform apps/pages directly.
- **Secondary Footer Links** (*Shipping & Delivery*, *Return & Refund Policy*, *FAQs*, *Track Order*, *Contact Us*, *Terms & Privacy*): All routed cleanly to structured English pages (with core policies already populated from `chatbot.docx` and clearly structured sections ready for any future team copy edits).

---

## 7. Optimal Technical Architecture & Recommended Implementation Plan

To maximize reliability, speed, and grading impact on Vercel / GitHub Pages with zero build complexity:

```text
cherie-box/
├── index.html                  # Home (Hero, Best-Sellers Carousel, Christmas Promo Split, Shop by Occasion)
├── shop.html                   # Shop (Occasion Tabs + Combined Collapsible Filter & Sort + Fly-to-Cart)
├── product.html                # Product Detail (Dual Gift Box Slider + Box Lid Engraving Preview)
├── gift-studio.html            # The Gift Studio (3-Step Builder + Live Box & Lid Preview + Running Price)
├── cherie-moment.html          # Cherié Moment (Scrollable Hashtags, Post Composer, Like/Save/Reply)
├── checkout.html               # Streamlined COD-Only Checkout + GHN Zone Fee Estimator
├── order-success.html          # Order Confirmed + Order ID & GHN Tracking Shortcut
├── tracking.html               # GHN Delivery Tracking Portal
├── about.html                  # About Us & Brand Values
├── info.html                   # Utility Policy Pages (Shipping, Returns, FAQ, Contact, Privacy)
├── product.specifics.md        # This specification document
├── chatbotguidelines.md        # Complete AI Gift Assistant knowledge base & behavioral spec
├── css/
│   ├── variables.css           # Editorial Boutique Design Tokens
│   ├── main.css                # Header, Auth, Cart Drawer, Fly-to-Cart, Notifications, Chatbot Widget, Footer
│   └── pages.css               # Home, Shop, Dual Preview PDP, Gift Studio Builder, Cherié Moment, Checkout
└── js/
    ├── data/catalog.js         # Single Source of Truth (16 Ready-Made SKUs, 15 Everyday, 12 Christmas, Moments)
    ├── core/store.js           # Persistent LocalStorage Engine (Auth, Cart, Orders, Notifications, Moments, Ratings, Returns)
    ├── components/
    │   ├── layout.js           # Shared Header (Sign In -> Avatar), Noti Bell (Rating/Return buttons), Cart, Footer
    │   ├── fly-to-cart.js      # Reusable parabolic Shopee-style fly-to-cart animation helper
    │   └── chatbot-widget.js   # Embedded CHERIÉ BOX Gift Assistant strictly following chatbotguidelines.md
    └── pages/
        ├── home.js
        ├── shop.js
        ├── product-detail.js
        ├── gift-studio.js
        ├── cherie-moment.js
        ├── checkout.js
        ├── tracking.js
        └── info.js
```

### Recommended High-Impact Polish Optimizations for v2
1. **Smart Capacity Assist in The Gift Studio:** If a customer selects `Petite` (`1–4 items`) and tries to add a 5th item, automatically present a gentle 1-click prompt to upgrade to `Grand` (`5–8 items`, `+20,000đ`) without losing any selected items.
2. **Shared Catalog Schema Between UI & Chatbot:** Both `shop.html`/`gift-studio.html` and `chatbot-widget.js` import the exact same `js/data/catalog.js` module so it is architecturally impossible for the chatbot to hallucinate a price or recommend an unavailable box.
3. **Discreet Presentation Quick-Trigger (Hidden by Default or Compact Toggle):** Keep a subtle `?demo=1` or unobtrusive quick-action control to simulate `"Mark Latest Order as Delivered"` during live classroom demos so the team can immediately showcase the Delivered Notification's inline **`Rating`** and **`Return`** buttons in under 10 seconds.
4. **Zero-Friction Guest vs Signed-In Continuity:** Allow browsing, building in *The Gift Studio*, and adding to cart before signing in, while displaying the clean **`Sign In`** button until authentication succeeds (then switching smoothly to the User Silhouette / Avatar icon).
