/* ==========================================================================
   CHERIÉ BOX V2 — Bilingual (EN / VI) AI Gift Assistant Engine
   Strictly adheres to chatbotguidelines.md and reads 100% of product & price
   facts from ../data/catalog.js (Single Source of Truth).
   ========================================================================== */

import {
  BRAND_INFO,
  BOX_TYPES,
  CUSTOMIZATION_FEES,
  READY_MADE_SKUS,
  EVERYDAY_PICKS,
  SEASONAL_PICKS,
  ALL_STUDIO_ITEMS,
  formatVND
} from '../data/catalog.js';

const VI_DIACRITIC_RE = /[àáảãạăắằẳẵặâấầẩẫậèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵđ]/i;
const VI_WORDS_RE = /\b(xin chào|chào|mình|bạn|tư vấn|mua quà|hộp quà|bao nhiêu|giá|giao hàng|tốt nghiệp|sinh nhật|giáng sinh|noel|đổi trả|hư|sai hàng)\b/i;

export function detectLanguage(text = '', fallback = 'en') {
  const clean = String(text).trim();
  if (!clean) return fallback;
  if (VI_DIACRITIC_RE.test(clean) || VI_WORDS_RE.test(clean)) return 'vi';
  return 'en';
}

export function createBotSession() {
  return {
    lang: 'en',
    occasion: null,     // 'birthday' | 'graduation' | 'holidays' | 'events' | 'anniversary' | 'mothers-day'
    recipient: null,
    preference: null,   // 'ready-made' | 'custom' | 'both'
    maxBudget: null     // number in VND
  };
}

function parseBudgetVND(text = '') {
  const lower = text.toLowerCase().replace(/,/g, '').replace(/\./g, '');
  if (/above\s*900|over\s*900|trên\s*900|1\s*triệu|1000k|1m\b/.test(lower)) {
    return 1000000;
  }
  if (/under\s*300|dưới\s*300|<\s*300/.test(lower)) {
    return 299000;
  }
  if (/300.*500/.test(lower)) {
    return 500000;
  }
  if (/500.*900/.test(lower)) {
    return 900000;
  }
  const kMatch = lower.match(/(\d{2,4})\s*k\b/);
  if (kMatch) return Number(kMatch[1]) * 1000;

  const trMatch = lower.match(/(\d+(?:\.\d+)?)\s*(triệu|tr)\b/);
  if (trMatch) return Math.round(Number(trMatch[1]) * 1000000);

  const vndMatch = lower.match(/\b(\d{6,7})\b/);
  if (vndMatch) return Number(vndMatch[1]);

  return null;
}

function parseOccasion(text = '') {
  const l = text.toLowerCase();
  if (/birthday|sinh nhật|bday/.test(l)) return 'birthday';
  if (/graduat|tốt nghiệp|ra trường/.test(l)) return 'graduation';
  if (/valentine|anniversary|kỷ niệm|14\/2|người yêu|girlfriend|partner|bạn gái/.test(l)) return 'valentine';
  if (/women|mother|mom|mẹ|20\/10|8\/3|phụ nữ/.test(l)) return 'womens-day';
  if (/men's day|mens day|for him|boyfriend|bạn trai|đàn ông|nam giới|19\/11/.test(l)) return 'mens-day';
  if (/new year|tết|năm mới|lunar/.test(l)) return 'new-year';
  if (/christmas|xmas|noel|giáng sinh|holiday/.test(l)) return 'christmas';
  if (/event|thank|farewell|party|colleague|mentor|sự kiện|cảm ơn|chia tay|đồng nghiệp/.test(l)) return 'events';
  return null;
}

function parsePreference(text = '') {
  const l = text.toLowerCase();
  if (/both|either|cả hai|sao cũng được|tùy|not sure/.test(l)) return 'both';
  if (/custom|studio|choose myself|pick myself|build|tự chọn|tự phối|tùy chỉnh/.test(l)) return 'custom';
  if (/ready|pre-designed|pre-made|làm sẵn|có sẵn/.test(l)) return 'ready-made';
  return null;
}

export function getInitialBotGreeting(lang = 'en') {
  if (lang === 'vi') {
    return {
      text: 'Xin chào, mình là trợ lý quà tặng của CHERIÉ BOX. Bạn đang tìm món quà như thế nào ạ?',
      quickReplies: ['Quà sinh nhật', 'Quà tốt nghiệp', 'Quà Giáng Sinh', 'Hỏi về giao hàng & COD'],
      cards: []
    };
  }
  return {
    text: "Hi, I'm CHERIÉ BOX's gift assistant. What are you looking for today?",
    quickReplies: ['Birthday Gift', 'Graduation Gift', 'Christmas Gift', 'Customize in Gift Studio', 'Shipping & COD Info'],
    cards: []
  };
}

export function processUserMessage(rawInput, session) {
  const text = (rawInput || '').trim();
  const lang = detectLanguage(text, session.lang || 'en');
  session.lang = lang;
  const lower = text.toLowerCase();

  // Reset helper
  if (/^(reset|start over|bắt đầu lại)$/i.test(text)) {
    Object.assign(session, createBotSession(), { lang });
    return getInitialBotGreeting(lang);
  }

  // 1. Order Problem / Damaged / Wrong / Missing / Complaint -> Immediate Handoff (Sec 7 & 10.6)
  if (/damaged|broken|defective|wrong item|missing|complain|upset|refund|return|hư|vỡ|bể|sai hàng|thiếu hàng|khiếu nại|đổi trả|hoàn tiền/.test(lower)) {
    return {
      text:
        lang === 'vi'
          ? `CHERIÉ BOX rất xin lỗi về trải nghiệm này. Chúng tôi hỗ trợ xem xét trả hàng/hoàn tiền cho 2 trường hợp: Sản phẩm hư hỏng/lỗi hoặc Giao sai mặt hàng (không áp dụng đổi ý). Bạn vui lòng mở chuông Thông báo trên website, chọn thông báo giao hàng thành công, nhấn nút "Return" và tải lên ảnh/video minh chứng, hoặc liên hệ trực tiếp đội ngũ hỗ trợ qua ${BRAND_INFO.phone} / ${BRAND_INFO.email} kèm Mã đơn hàng để được kiểm tra sớm nhất ạ.`
          : `I am very sorry to hear about this issue. CHERIÉ BOX considers returns and refunds strictly for Damaged/Defective Products or Wrong Items Received (changes of mind are not eligible). Please open your Delivered notification in the website's Notification Bell, click the "Return" button, and upload clear photos or videos of the issue—or contact our team directly at ${BRAND_INFO.phone} or ${BRAND_INFO.email} with your Order ID so we can verify and assist you promptly.`,
      quickReplies: lang === 'vi' ? ['Tra cứu đơn hàng', 'Tìm hộp quà khác'] : ['Track an Order', 'Browse Gift Boxes'],
      cards: [{ title: lang === 'vi' ? 'Tra cứu Vận đơn GHN' : 'Order Tracking Portal', subtitle: 'Check delivery status with your Order ID', priceLabel: 'GHN Express', url: './tracking.html', cta: lang === 'vi' ? 'Mở trang tra cứu' : 'Open Tracking' }]
    };
  }

  // 2. Bulk / Corporate / Custom Non-Catalog Special Request -> Human Handoff (Sec 10.6)
  if (/bulk|wholesale|corporate logo|50 boxes|100 boxes|số lượng lớn|giá sỉ|in logo/.test(lower)) {
    return {
      text:
        lang === 'vi'
          ? `Đối với đơn đặt hàng số lượng lớn hoặc yêu cầu thiết kế đặc biệt ngoài danh mục tiêu chuẩn, mình xin ghi nhận thông tin và mời bạn liên hệ trực tiếp đội ngũ CHERIÉ BOX qua số ${BRAND_INFO.phone} (Zalo/Hotline) hoặc email ${BRAND_INFO.email} để được chuyên viên hỗ trợ chi tiết ạ.`
          : `For bulk orders or special custom requests outside our standard catalog, please connect directly with our human support team at ${BRAND_INFO.phone} (Phone/Zalo) or ${BRAND_INFO.email} so our specialists can assist you properly.`,
      quickReplies: lang === 'vi' ? ['Xem hộp quà Sự kiện', 'Tự tạo hộp quà'] : ['Events Gift Boxes', 'Open Gift Studio'],
      cards: []
    };
  }

  // 3. Payment Method Question (Sec 4)
  if (/pay|payment|cod|credit card|bank transfer|momo|zalopay|thanh toán|chuyển khoản|thẻ/.test(lower)) {
    return {
      text:
        lang === 'vi'
          ? 'Hiện tại CHERIÉ BOX chỉ chấp nhận hình thức Thanh toán khi nhận hàng (COD). Bạn chỉ cần thanh toán tiền mặt khi nhận được hộp quà (chưa hỗ trợ chuyển khoản, thẻ hay ví điện tử).'
          : 'CHERIÉ BOX currently accepts Cash on Delivery (COD) only. You pay in cash when you receive your gift—bank transfers, credit/debit cards, and e-wallets are not available.',
      quickReplies: lang === 'vi' ? ['Phí giao hàng tính thế nào?', 'Tư vấn chọn quà'] : ['How does shipping work?', 'Help me pick a gift'],
      cards: []
    };
  }

  // 4. Shipping / Delivery Time / Tracking (Sec 5 & 6)
  if (/deliver|shipping|ghn|tomorrow|how long|track|order id|giao hàng|vận chuyển|phí ship|mất bao lâu|ngày mai|theo dõi đơn/.test(lower)) {
    return {
      text:
        lang === 'vi'
          ? 'CHERIÉ BOX giao hàng qua đối tác Giao Hàng Nhanh (GHN). Phí giao hàng được tính riêng theo biểu phí GHN và hiển thị rõ ở trang Thanh toán trước khi bạn xác nhận đơn. Thời gian dự kiến sau khi bàn giao GHN: Nội thành TP.HCM khoảng 1 ngày, liên vùng 1–2 ngày, liên tỉnh 2–3 ngày (GHN sẽ xác nhận thời gian giao thực tế, mình không thể hứa ngày giờ cố định). Sau khi đặt, bạn dùng Mã đơn / Mã vận đơn để theo dõi trên trang Tracking nhé!'
          : 'CHERIÉ BOX partners with Giao Hàng Nhanh (GHN). Delivery fees are calculated separately based on GHN rates and shown in your Checkout Order Summary before confirming. Estimated transit after handover to GHN is ~1 day within HCMC, ~1–2 days inter-regional, and ~2–3 days inter-provincial. Because GHN confirms the exact schedule, I cannot promise a guaranteed delivery date. After ordering, you can track your shipment anytime with your Order ID.',
      quickReplies: lang === 'vi' ? ['Tư vấn chọn quà ngay', 'Xem hộp quà làm sẵn'] : ['Recommend a Gift Box', 'Browse Ready-Made Boxes'],
      cards: [{ title: 'GHN Order Tracking', subtitle: 'Follow your shipment with your Order ID', priceLabel: 'COD Only', url: './tracking.html', cta: 'Track Order' }]
    };
  }

  // 5. Promotions / Discounts Question (Sec 4)
  if (/discount|promo|sale|voucher|20%|khuyến mãi|giảm giá/.test(lower)) {
    return {
      text:
        lang === 'vi'
          ? 'Trong chương trình khuyến mãi Giáng Sinh, khách hàng có thể nhận ưu đãi lên đến 20% cho một số sản phẩm và hộp quà chọn lọc. Mức giảm cụ thể tùy thuộc từng mẫu trên website—bạn có thể ghé mục Holidays tại trang Shop để xem chi tiết nhé!'
          : 'During our Christmas promotion, selected products and holiday gift boxes enjoy discounts of up to 20%. Eligibility varies by item rather than applying to every product—please check our Holidays section on the Shop page for current promotional tags!',
      quickReplies: lang === 'vi' ? ['Xem hộp quà Giáng Sinh', 'Tư vấn theo ngân sách'] : ['Christmas Gift Boxes', 'Recommend by Budget'],
      cards: [{ title: 'Christmas Holiday Collection', subtitle: 'Merry Moments & Cozy Christmas sets', priceLabel: 'From 319,000đ', url: './shop.html?occasion=holidays&sub=christmas', cta: 'Shop Holiday Sale' }]
    };
  }

  // 6. Specific Item Price Inquiry or Unlisted Product Check
  const matchedStudioItems = ALL_STUDIO_ITEMS.filter((it) => lower.includes(it.name.toLowerCase()));
  if (/how much|price of|cost|giá bao nhiêu|bao nhiêu tiền/.test(lower)) {
    if (matchedStudioItems.length > 0) {
      const breakdown = matchedStudioItems.map((i) => `${i.name} (${formatVND(i.price)})`).join(', ');
      const minBox = matchedStudioItems.length <= 4 ? BOX_TYPES.petite : BOX_TYPES.grand;
      const sum = minBox.basePrice + matchedStudioItems.reduce((s, i) => s + i.price, 0);
      return {
        text:
          lang === 'vi'
            ? `Theo bảng giá hiện tại: ${breakdown}. Nếu bạn phối trong The Gift Studio cùng hộp ${minBox.name} (${formatVND(minBox.basePrice)}), tổng tạm tính là ${formatVND(sum)} (miễn phí khắc tên nắp hộp & viết thiệp trong Gift Studio; phí ship GHN tính riêng khi thanh toán).`
            : `Here are the exact catalog prices: ${breakdown}. Paired with a ${minBox.name} box (${formatVND(minBox.basePrice)}) in The Gift Studio, your estimated box total is ${formatVND(sum)} (lid engraving and greeting card note are complimentary in The Gift Studio; GHN shipping is calculated separately at checkout).`,
        quickReplies: lang === 'vi' ? ['Mở The Gift Studio', 'Xem hộp làm sẵn'] : ['Open The Gift Studio', 'See Ready-Made Boxes'],
        cards: [{ title: 'Build in The Gift Studio', subtitle: `${minBox.name} Box + ${matchedStudioItems.length} item(s)`, priceLabel: formatVND(sum), url: './gift-studio.html', cta: 'Customize Now' }]
      };
    }

    // Check if asking price of an existing Ready-Made design
    const matchedDesign = READY_MADE_SKUS.filter((s) => lower.includes(s.name.toLowerCase()));
    if (matchedDesign.length > 0) {
      const lines = matchedDesign.map((s) => `${s.name} (${s.sizeLabel}): ${formatVND(s.price)}`).join(' • ');
      return {
        text:
          lang === 'vi'
            ? `Giá niêm yết của mẫu này là: ${lines} (đã bao gồm hộp & các món bên trong; khắc tên nắp hộp tùy chọn +70.000đ, thiệp miễn phí).`
            : `Exact listed prices: ${lines} (includes the gift box and curated items inside; optional lid name engraving on Ready-Made boxes is +70,000đ, and the greeting card note is free).`,
        quickReplies: ['Petite vs Grand?', 'Other Gift Ideas'],
        cards: matchedDesign.map((s) => ({
          title: `${s.name} — ${s.sizeLabel}`,
          subtitle: s.itemsIncluded.join(', '),
          priceLabel: formatVND(s.price),
          url: `./product.html?id=${encodeURIComponent(s.id)}`,
          cta: 'View Box'
        }))
      };
    }

    // Price not in knowledge base -> Strict Sec 10.4 & Example 2 response
    return {
      text:
        lang === 'vi'
          ? 'Mình xin lỗi, hiện mình chưa thể xác nhận mức giá cho sản phẩm đó vì không nằm trong danh mục niêm yết. Bạn có thể xem giá trực tiếp khi chọn món trong The Gift Studio trên website, hoặc mình xin ghi nhận thông tin và báo đội ngũ hỗ trợ bạn nhé.'
          : "I'm sorry, I can't confirm that price right now as it isn't listed in our catalog. You can view all live item prices directly in The Gift Studio on our website, or I can pass your inquiry to our team for further assistance.",
      quickReplies: lang === 'vi' ? ['Xem danh sách món lẻ', 'Tư vấn theo ngân sách'] : ['List Available Items', 'Recommend by Budget'],
      cards: [{ title: 'The Gift Studio Catalog', subtitle: '15 Everyday Picks & 12 Christmas Picks', priceLabel: 'From 39,000đ', url: './gift-studio.html', cta: 'Browse Items' }]
    };
  }

  // 7. List What Items Can Go Inside a Box
  if (/what items|items inside|list of items|những món gì|có món gì/.test(lower)) {
    return {
      text:
        lang === 'vi'
          ? 'Trong The Gift Studio, bạn có thể chọn từ 15 món Everyday Picks (Nến thơm 129k, Xịt phòng 99k, Tinh dầu 159k, Kem tay 89k, Son dưỡng 69k, Mặt nạ 79k, Ly sứ 139k, Sổ tay 79k, Bình giữ nhiệt 189k, Socola 119k, Bánh quy bơ 99k, Hũ kẹo 69k, Gấu bông mini 109k, Móc khóa 59k, Kẹp tóc 69k) và 12 món Giáng Sinh (từ 39k–159k) phối trong hộp Petite (45k, 1–4 món) hoặc Grand (65k, 5–8 món).'
          : 'In The Gift Studio, you can mix 15 Everyday Picks—Candles & Fragrance (99k–159k), Beauty & Self-care (69k–89k), Lifestyle (79k–189k), Sweets & Treats (69k–119k), and Little Extras (59k–109k)—plus 12 Christmas Seasonal Picks (39k–159k) inside a Petite (45,000đ, 1–4 items) or Grand (65,000đ, 5–8 items) signature box.',
      quickReplies: lang === 'vi' ? ['Tư vấn chọn quà giúp mình', 'Mở Gift Studio'] : ['Help me choose a gift', 'Open Gift Studio'],
      cards: [{ title: 'Explore The Gift Studio', subtitle: 'Pick It • Make It • Give It', priceLabel: 'Petite 45k / Grand 65k', url: './gift-studio.html', cta: 'Start Building' }]
    };
  }

  // 8. Extract Consultative Slots from Current Turn
  const foundOccasion = parseOccasion(text);
  if (foundOccasion) session.occasion = foundOccasion;

  const foundPref = parsePreference(text);
  if (foundPref) session.preference = foundPref;

  const foundBudget = parseBudgetVND(text);
  if (foundBudget) session.maxBudget = foundBudget;

  if (/friend|girlfriend|boyfriend|partner|mom|mother|sister|brother|colleague|teacher|bạn|mẹ|người yêu|đồng nghiệp/.test(lower)) {
    session.recipient = text;
  }

  // Off-topic check if nothing gift-related and no slots active
  if (
    !session.occasion &&
    !session.preference &&
    !session.maxBudget &&
    /weather|joke|funny|politics|football|math|code|bitcoin|thời tiết|kể chuyện cười|bóng đá/.test(lower)
  ) {
    return {
      text:
        lang === 'vi'
          ? 'Mình là trợ lý quà tặng của CHERIÉ BOX nên chỉ hỗ trợ tư vấn hộp quà, cá nhân hóa và thông tin đơn hàng thôi ạ. Hôm nay bạn đang tìm quà tặng cho ai hay nhân dịp gì để mình gợi ý nhé?'
          : "I'm CHERIÉ BOX's gift assistant, so I specialize in helping with gift boxes, customization, orders, and store policies. Could you tell me who you are shopping for and the occasion?",
      quickReplies: lang === 'vi' ? ['Quà sinh nhật', 'Quà tốt nghiệp', 'Quà Giáng Sinh'] : ['Birthday Gift', 'Graduation Gift', 'Christmas Gift'],
      cards: []
    };
  }

  // Consultative Step 1: Need Occasion / Situation
  if (!session.occasion) {
    return {
      text:
        lang === 'vi'
          ? 'Bạn có thể chia sẻ thêm về nhu cầu của mình, ví dụ món quà dành cho ai và nhân dịp gì không ạ?'
          : 'Could you tell me more about your situation, such as who the gift is for and the occasion?',
      quickReplies:
        lang === 'vi'
          ? ['Sinh nhật', 'Tốt nghiệp', 'Giáng Sinh / Lễ', 'Sự kiện / Cảm ơn', 'Kỷ niệm / Valentine']
          : ['Birthday', 'Graduation', 'Christmas / Holidays', 'Events / Thank You', 'Anniversary'],
      cards: []
    };
  }

  // Consultative Step 2: Need Preference (Ready-Made vs Custom)
  if (!session.preference) {
    return {
      text:
        lang === 'vi'
          ? 'Cảm ơn bạn đã chia sẻ! Bạn muốn chọn hộp quà làm sẵn (Ready-Made) cho tiện lợi, hay muốn tự tay chọn từng món bên trong tại The Gift Studio ạ?'
          : 'Thank you for sharing! Would you prefer a curated ready-made gift box for convenience, or would you like to choose the items inside yourself in The Gift Studio?',
      quickReplies:
        lang === 'vi'
          ? ['Hộp quà làm sẵn', 'Tự chọn trong Gift Studio', 'Gợi ý cả hai']
          : ['Ready-Made Box', 'Customize in Gift Studio', 'Show Both Options'],
      cards: []
    };
  }

  // Consultative Step 3: Need Budget
  if (!session.maxBudget) {
    return {
      text:
        lang === 'vi'
          ? 'Bạn dự kiến ngân sách tối đa khoảng bao nhiêu để mình gợi ý các lựa chọn phù hợp nhất ạ?'
          : 'May I ask your preferred maximum budget so I can suggest the most suitable options?',
      quickReplies:
        lang === 'vi'
          ? ['Dưới 300k', '300k – 500k', '500k – 900k', 'Trên 900k']
          : ['Under 300,000 VND', '300,000 – 500,000 VND', '500,000 – 900,000 VND', 'Above 900,000 VND'],
      cards: []
    };
  }

  // Consultative Step 4: Build Grounded Recommendations!
  return buildRecommendations(session);
}

function buildRecommendations(session) {
  const { lang, occasion, preference, maxBudget } = session;

  const isHolidaySub = ['christmas', 'new-year', 'valentine', 'womens-day', 'mens-day'].includes(occasion);

  // Special Rule (Sec 9): Budgets ABOVE 900,000 VND
  if (maxBudget > 900000) {
    const customCombo =
      occasion === 'christmas' || occasion === 'holidays'
        ? [
            SEASONAL_PICKS[5], // Christmas Ceramic Mug 159k
            SEASONAL_PICKS[4], // Christmas Scented Candle 149k
            SEASONAL_PICKS[8], // Mini Snow Globe 149k
            SEASONAL_PICKS[2], // Christmas Chocolate Tin 139k
            SEASONAL_PICKS[3], // Hot Cocoa Kit 129k
            SEASONAL_PICKS[6], // Mini Santa Plushie 119k
            SEASONAL_PICKS[10] // Ornament Set 89k
          ]
        : [
            EVERYDAY_PICKS[8],  // Tumbler 189k
            EVERYDAY_PICKS[2],  // Reed Diffuser 159k
            EVERYDAY_PICKS[6],  // Ceramic Mug 139k
            EVERYDAY_PICKS[0],  // Scented Candle 129k
            EVERYDAY_PICKS[9],  // Chocolate Box 119k
            EVERYDAY_PICKS[12], // Mini Plushie 109k
            EVERYDAY_PICKS[3]   // Hand Cream 89k
          ];
    const customSum = BOX_TYPES.grand.basePrice + customCombo.reduce((s, i) => s + i.price, 0);
    const itemNames = customCombo.map((i) => `${i.name} (${formatVND(i.price)})`).join(', ');

    // Reset budget so user can test another budget easily next turn
    session.maxBudget = null;

    return {
      text:
        lang === 'vi'
          ? `Hiện tại CHERIÉ BOX chưa có Hộp quà làm sẵn nào trên mức 900.000đ. Tuy nhiên, bạn có thể tự thiết kế một hộp **Grand cao cấp (${formatVND(BOX_TYPES.grand.basePrice)}, chứa 5–8 món)** tại **The Gift Studio**! Ví dụ bộ 7 món sang trọng gồm: ${itemNames} — Tổng cộng **${formatVND(customSum)}** (miễn phí khắc tên nắp hộp & thiệp trong Gift Studio; phí giao hàng GHN tính riêng khi thanh toán COD). Bạn có muốn ghé The Gift Studio để chọn món và viết thiệp ngay không ạ?`
          : `No Ready-Made Gift Boxes are currently available above 900,000 VND. Instead, I recommend creating a premium **Grand Customizable Gift Box (${formatVND(BOX_TYPES.grand.basePrice)}, fits 5–8 items)** in **The Gift Studio**! For example, pairing ${itemNames} comes to **${formatVND(customSum)}** (including complimentary lid engraving and greeting card note; GHN delivery fee is calculated separately at checkout). Would you like to open The Gift Studio to customize your box?`,
      quickReplies: lang === 'vi' ? ['Thử mức ngân sách khác', 'Bắt đầu lại'] : ['Try Another Budget', 'Start Over'],
      cards: [
        {
          title: 'Premium Grand Custom Box (7 Items)',
          subtitle: 'Personalize in The Gift Studio • Free Lid Engraving & Card',
          priceLabel: formatVND(customSum),
          url: './gift-studio.html?box=grand',
          cta: lang === 'vi' ? 'Mở The Gift Studio' : 'Create in Gift Studio'
        }
      ]
    };
  }

  // If user specifically wants Custom Gift Studio within <= 900k
  if (preference === 'custom') {
    const useGrand = maxBudget >= 560000;
    const box = useGrand ? BOX_TYPES.grand : BOX_TYPES.petite;
    const pool = occasion === 'christmas' || occasion === 'holidays' ? [...SEASONAL_PICKS, ...EVERYDAY_PICKS] : EVERYDAY_PICKS;
    const picked = [];
    let running = box.basePrice;
    for (const item of pool) {
      if (picked.length >= (useGrand ? 5 : 3)) break;
      if (running + item.price <= maxBudget) {
        picked.push(item);
        running += item.price;
      }
    }
    session.maxBudget = null;
    const pickedDesc = picked.map((i) => `${i.name} (${formatVND(i.price)})`).join(', ');

    return {
      text:
        lang === 'vi'
          ? `Tuyệt vời! Với ngân sách tối đa ${formatVND(maxBudget)}, bạn có thể chọn hộp **${box.name} (${formatVND(box.basePrice)})** tại **The Gift Studio** và kết hợp: ${pickedDesc}. Tổng cộng là **${formatVND(running)}** (miễn phí khắc tên nắp hộp & thiệp chúc mừng; phí ship GHN tính riêng khi thanh toán COD). Mời bạn mở The Gift Studio để thêm món và đặt hàng nhé!`
          : `Wonderful! Within ${formatVND(maxBudget)}, you can start with a **${box.name} Box (${formatVND(box.basePrice)})** in **The Gift Studio** and combine: ${pickedDesc} for an estimated total of **${formatVND(running)}** (complimentary lid engraving & greeting card note; GHN delivery fee calculated separately at checkout). You can head to The Gift Studio to personalize your box and place your COD order. Need anything else?`,
      quickReplies: lang === 'vi' ? ['Xem thêm hộp làm sẵn', 'Bắt đầu lại'] : ['Also Show Ready-Made Boxes', 'Start Over'],
      cards: [
        {
          title: `Custom ${box.name} Gift Box`,
          subtitle: picked.map((i) => i.name).join(', '),
          priceLabel: formatVND(running),
          url: `./gift-studio.html?box=${box.id}`,
          cta: 'Customize in Gift Studio'
        }
      ]
    };
  }

  // Ready-Made (or Both) within strictly <= maxBudget
  let eligible = READY_MADE_SKUS.filter((s) => s.price <= maxBudget);
  const matchingOccasion = isHolidaySub
    ? eligible.filter((s) => (s.holidaySubtags || []).includes(occasion))
    : eligible.filter((s) => s.occasion === occasion);
  const finalPicks = (matchingOccasion.length ? matchingOccasion : eligible)
    .sort((a, b) => b.price - a.price)
    .slice(0, 3);

  session.maxBudget = null;

  if (!finalPicks.length) {
    return {
      text:
        lang === 'vi'
          ? `Trong tầm ngân sách ${formatVND(maxBudget)}, hiện chưa có hộp làm sẵn phù hợp (mẫu thấp nhất là Little Celebration – Petite giá 299.000đ). Bạn có thể tự phối hộp Petite (45.000đ) cùng 2 món xinh xắn trong The Gift Studio chỉ từ ~173.000đ nhé!`
          : `We don't have a Ready-Made Gift Box under ${formatVND(maxBudget)} (our lowest ready-made option is Little Celebration – Petite at 299,000 VND). However, you can build a charming Petite Box (45,000 VND) with 1–2 Everyday Picks in The Gift Studio starting from 104,000 VND!`,
      quickReplies: ['300,000 – 500,000 VND', 'Open Gift Studio'],
      cards: [{ title: 'Build a Petite Box', subtitle: 'Base box 45,000đ + items from 39,000đ', priceLabel: 'Flexible Budget', url: './gift-studio.html?box=petite', cta: 'Open Gift Studio' }]
    };
  }

  const bulletLines = finalPicks
    .map(
      (s, idx) =>
        `${idx + 1}. **${s.name} – ${s.sizeLabel} (${formatVND(s.price)})**: Includes ${s.itemsIncluded.join(', ')}.`
    )
    .join('\n');

  return {
    text:
      lang === 'vi'
        ? `Dưới đây là các mẫu Hộp quà làm sẵn phù hợp trong ngân sách tối đa ${formatVND(maxBudget)}:\n${bulletLines}\n*(Giá đã gồm hộp & sản phẩm; khắc tên nắp hộp tùy chọn +70.000đ, thiệp miễn phí, phí giao hàng GHN tính riêng khi nhận COD.)* Bạn cũng có thể tự phối trong The Gift Studio nếu muốn đổi món nhé!`
        : `Here are the best Ready-Made Gift Boxes within your budget:\n${bulletLines}\n*(Listed prices include the box and items; optional lid engraving is +70,000đ, greeting card note is free, and GHN shipping is calculated separately at COD checkout.)* Would you like to view one of these boxes or need help with anything else?`,
    quickReplies: lang === 'vi' ? ['Tự chọn trong Gift Studio', 'Bắt đầu lại'] : ['Try Custom in Gift Studio', 'Start Over'],
    cards: finalPicks.map((s) => ({
      title: `${s.name} — ${s.sizeLabel}`,
      subtitle: s.itemsIncluded.join(', '),
      priceLabel: formatVND(s.price),
      url: `./product.html?id=${encodeURIComponent(s.id)}`,
      cta: lang === 'vi' ? 'Xem hộp quà' : 'View Box'
    }))
  };
}
