# CHERIÉ BOX V2 — Boutique Personalized Gifting E-Commerce Platform

> *"A moment to cherish — A memory to keep."*

**CHERIÉ BOX V2** is a 100% English boutique e-commerce platform built from scratch using **Pure HTML5, Vanilla CSS3, and Modular ES6 JavaScript** (zero external UI frameworks). Both the interactive storefront and the consultative **AI Gift Assistant Chatbot** share a single centralized product source of truth ([`js/data/catalog.js`](./js/data/catalog.js)).

---

## Key Features (Covering All 8 Wireframe Views)

1. **Home (`index.html`)** — Top promotional bar (`CHRISTMAS SALE UP TO 20%`), global header (`CheriéBox`, live search, Notification Bell, `Sign In` → User Icon, Cart Drawer), 4-tab navigation (`HOME | SHOP | GIFT STUDIO | CHERIÉ MOMENT`), Hero showcase, *The Gift Studio* split banner, *Create Your "Moment"* strip, and *Shop By Occasion* cards.
2. **Shop (`shop.html`)** — Simultaneous multi-criteria filtering across Occasion (`All`, `Christmas`, `Birthday`, `Graduation`, `Special Event` + Holiday sub-tags), collapsible `Price` buckets (`Under 300,000đ`, `300,000đ – 500,000đ`, `500,000đ – 900,000đ`, `Above 900,000đ`), `Box` sizes (`Petite`, `Grand`), 6-mode Sort dropdown, and parabolic **Fly-to-Cart** micro-interaction.
3. **Ready-Made Product Detail (`product.html`)** — Square stage with `[Box | Box Lid]` toggle and `‹/›` image slider, Petite/Grand variant switcher, optional **Name on Gift Box (`+70,000đ`)** with live gold-foil lid preview, **Free** Greeting Card note, and real-time `FEEDBACK & RATING` feed.
4. **The Gift Studio — Views 4 & 5 (`gift-studio.html`)** — Guided 4-step builder (`Choose Box` → `Choose Items` → `Personalize` → `Review & Order`), `Petite` (`45,000đ`, `1–4 items`) & `Grand` (`65,000đ`, `5–8 items`) capacities, `Everyday Picks` (5 sub-category pills) & flat `Seasonal Picks` grid, sticky `Your Gift Box` live interior tray + `Box Lid` preview, and **Free** lid/card personalization.
5. **Cherié Moment — Views 6 & 7 (`cherie-moment.html`)** — Scrollable `#Hashtag` filter bar, categorized Story Upload modal (`Photo` + `Caption` + `Select Hashtags`), and split-screen Post Detail modal with `Previous`/`Next` navigation, Like/Save counters, and nested comment replies.
6. **COD Checkout & GHN Tracking — View 8 (`checkout.html`, `order-success.html`, `tracking.html`)** — Cascading Vietnam Province/District/Ward selector, **Cash on Delivery (COD) only** payment, GHN shipping calculation (`30,000đ`, **Free Shipping** from `699,000đ`), and Notification Bell drawer with inline **Rating** (stars + comment) and **2-option Return** (*Damaged/Defective* or *Wrong Item* + photo/video evidence).
7. **Consultative AI Gift Assistant (`js/core/chatbot-engine.js`, `js/components/chatbot-widget.js`)** — Floating bottom-right widget powered directly by [`js/data/catalog.js`](./js/data/catalog.js) and [`chatbotguidelines.md`](./chatbotguidelines.md), supporting bilingual English/Vietnamese consultation, strict budget-cap filtering, `>900,000đ` *Grand Gift Studio* guidance, and quick-reply chips.

---

## Project Specifications & Documentation

- Product & UX Specification: [`product.specifics.md`](./product.specifics.md)
- AI Gift Assistant Guidelines: [`chatbotguidelines.md`](./chatbotguidelines.md)
- V2 Implementation Plan (PDF): [`docs/CHERIE_BOX_V2_Implementation_Plan.pdf`](./docs/CHERIE_BOX_V2_Implementation_Plan.pdf)
- V1 Snapshot Backup: Git branch `v1-backup` / tag `v1.0-snapshot`

---

## Running Locally & Automated Verification

```bash
# Start local HTTP server
python3 -m http.server 8080

# Syntax check + V2 unit tests + HTML/SEO/asset audit
find ./js -name "*.js" -exec node --check {} +
node ./tests/store.test.mjs
python3 ./tests/audit_site.py
```
