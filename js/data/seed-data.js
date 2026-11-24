/* ==========================================================================
   CHERIÉ BOX — Master Seed Data (Catalog, Components, Blog, Info Policies)
   ========================================================================== */

export const BRAND_CONFIG = {
  name: 'CHERIÉ BOX',
  // Nhóm để trống tagline theo thống nhất; khi nghĩ xong câu có vần chỉ cần điền vào chuỗi dưới đây:
  tagline: '',
  fanpageLabel: 'Fanpage Chính Thức: facebook.com/cheriebox.official',
  fanpageUrl: 'https://www.facebook.com/',
  instagramUrl: 'https://www.instagram.com/',
  tiktokUrl: 'https://www.tiktok.com/',
  hotline: '1900 6886',
  zaloBusiness: '0909 386 886',
  email: 'cskh@cheriebox.vn',
  address: '98 Nguyễn Văn Thương, Phường 25, Quận Bình Thạnh, TP. Hồ Chí Minh'
};

export const CATEGORIES = [
  {
    id: 'whats-new',
    name: "What's New",
    shortDesc: 'Bộ sưu tập hộp quà thiết kế mới nhất vừa ra mắt trong mùa này.',
    heroBanner: './assets/images/new-aroma-box.jpg'
  },
  {
    id: 'graduation',
    name: 'Quà tốt nghiệp',
    shortDesc: 'Ghi dấu cột mốc Tân Cử nhân rạng rỡ bằng hộp quà khắc tên & gấu học vị thủ công.',
    heroBanner: './assets/images/grad-gift-box.jpg'
  },
  {
    id: 'corporate',
    name: 'Quà tặng sự kiện và tổ chức',
    shortDesc: 'Giải pháp quà tặng đồng bộ cho doanh nghiệp, hội thảo & CLB kèm bảng Giá sỉ tự động.',
    heroBanner: './assets/images/corp-vip-box.jpg'
  },
  {
    id: 'holiday',
    name: 'Quà tặng dịp lễ',
    shortDesc: 'Trao gửi tâm ý ấm áp trong dịp 8/3, 20/10, Valentine, Giáng Sinh và Lễ Tết.',
    heroBanner: './assets/images/holiday-rose-box.jpg'
  }
];

/* Mục I Wireframe: "best sellers chạy phía trên: những thành phần bán chạy nhất" */
export const BEST_SELLER_COMPONENTS = [
  {
    id: 'comp-1',
    rank: 'Top #1 Thành phần',
    name: 'Gấu Bông Tân Cử Nhân Nơ Lụa',
    soldLabel: 'Đã phối trong 1.420+ hộp quà',
    image: './assets/images/comp-grad-bear.jpg',
    linkedProductId: 'grad-radiant-01'
  },
  {
    id: 'comp-2',
    rank: 'Top #2 Thành phần',
    name: 'Nến Thơm Sáp Đậu Nành Hổ Phách',
    soldLabel: 'Đã phối trong 1.180+ hộp quà',
    image: './assets/images/comp-soy-candle.jpg',
    linkedProductId: 'new-symphony-01'
  },
  {
    id: 'comp-3',
    rank: 'Top #3 Thành phần',
    name: 'Bình Giữ Nhiệt Nắp Tre Khắc Tên',
    soldLabel: 'Đã phối trong 960+ hộp quà',
    image: './assets/images/comp-engraved-tumbler.jpg',
    linkedProductId: 'grad-journey-02'
  },
  {
    id: 'comp-4',
    rank: 'Top #4 Thành phần',
    name: 'Bó Hoa Khô & Hoa Lụa Nghệ Thuật',
    soldLabel: 'Đã phối trong 890+ hộp quà',
    image: './assets/images/comp-silk-bouquet.jpg',
    linkedProductId: 'hol-velvet-01'
  },
  {
    id: 'comp-5',
    rank: 'Top #5 Thành phần',
    name: 'Trà Hoa Hữu Cơ & Mật Ong Rừng',
    soldLabel: 'Đã phối trong 740+ hộp quà',
    image: './assets/images/festive-tea-box.jpg',
    linkedProductId: 'hol-reunion-02'
  },
  {
    id: 'comp-6',
    rank: 'Top #6 Thành phần',
    name: 'Tinh Dầu Khuếch Tán Hoa Oải Hương',
    soldLabel: 'Đã phối trong 680+ hộp quà',
    image: './assets/images/new-aroma-box.jpg',
    linkedProductId: 'corp-prestige-01'
  }
];

/* Mục IV Wireframe: "Chọn box quà" */
export const BOX_OPTIONS = [
  {
    id: 'box-ivory',
    name: 'Hộp Cứng Kem Ngà Nơ Lụa Tiêu Chuẩn',
    fee: 0,
    theme: 'ivory',
    desc: 'Giấy mỹ thuật định lượng cao cấp, lót giấy rối chống sốc & ruy-băng lụa đỏ rượu vang.'
  },
  {
    id: 'box-burgundy',
    name: 'Hộp Nam Châm Đỏ Rượu Vang Đóng Sáp Đồng',
    fee: 45000,
    theme: 'burgundy',
    desc: 'Hộp nắp gập nam châm sang trọng, niêm phong sáp đồng thủ công & ép nhũ vàng tên người nhận.'
  },
  {
    id: 'box-acrylic',
    name: 'Hộp Nắp Kính Trong Suốt Kèm Đèn Đom Đóm',
    fee: 65000,
    theme: 'acrylic',
    desc: 'Nắp mica trong suốt khoe trọn thành phẩm bên trong kèm dây đèn LED vàng ấm lung linh.'
  },
  {
    id: 'box-wood',
    name: 'Hộp Gỗ Thông Tự Nhiên Khắc Laser Chìm',
    fee: 95000,
    theme: 'wood',
    desc: 'Hộp gỗ thông nguyên bản có khóa cài đồng cổ điển, lưu giữ làm hộp kỷ vật bền lâu.'
  }
];

/* Mục IV Wireframe: "Customize: thiệp, tên trên box" */
export const CARD_TEMPLATES = [
  { id: 'card-grad', name: 'Thiệp Vinh Danh Tân Cử Nhân', motif: '✦ Congratulations Graduate ✦' },
  { id: 'card-corp', name: 'Thiệp Tri Ân Đối Tác & Sự Kiện', motif: '✦ With Sincere Appreciation ✦' },
  { id: 'card-love', name: 'Thiệp Dịp Lễ Đính Hoa Khô', motif: '✦ Warmest Wishes For You ✦' },
  { id: 'card-minimal', name: 'Thiệp Mỹ Thuật Tối Giản', motif: '✦ Especially For You ✦' }
];

/* Danh mục sản phẩm đầy đủ 4 nhóm */
export const PRODUCTS = [
  {
    id: 'new-symphony-01',
    sku: 'CB-NEW-01',
    name: 'Set Quà "Bản Giao Hưởng Hương Thơm" — Phiên Bản Mùa Mới',
    category: 'whats-new',
    isNew: true,
    isBestSeller: true,
    basePrice: 540000,
    stock: 46,
    soldCount: 215,
    images: [
      './assets/images/new-aroma-box.jpg',
      './assets/images/comp-soy-candle.jpg',
      './assets/images/finished-box-closed.jpg'
    ],
    summary: 'Sự kết hợp thư giãn tuyệt đối giữa tinh dầu khuếch tán tự nhiên, bịt mắt lụa tơ tằm champagne và bó oải hương khô Pháp.',
    itemsInside: [
      '01 Lọ tinh dầu khuếch tán gỗ tuyết tùng & oải hương (100ml) kèm que mây',
      '01 Bịt mắt ngủ lụa tơ tằm màu Champagne êm dịu',
      '01 Hũ diêm thơm cổ điển nút bần trang trí',
      '01 Bó hoa Lavender khô nhập khẩu thắt nơ xanh sage'
    ],
    dimensions: '25 x 25 x 10 cm',
    reviews: [
      {
        id: 'rv-101',
        author: 'Nguyễn Minh Khuê',
        vipBadge: 'Hạng Vàng',
        rating: 5,
        date: '15/11/2026',
        boxChosen: 'Hộp Cứng Kem Ngà Nơ Lụa',
        comment: 'Mùi tinh dầu dễ chịu cực kỳ, hộp đóng gói chỉnh chu từng góc nhỏ, chữ in tên trên hộp nét và sang lắm ạ!',
        media: ['./assets/images/new-aroma-box.jpg'],
        mediaType: 'image'
      },
      {
        id: 'rv-102',
        author: 'Trần Hoàng Nam',
        vipBadge: 'Hạng Bạc',
        rating: 5,
        date: '09/11/2026',
        boxChosen: 'Hộp Nắp Kính Kèm Đèn Đom Đóm',
        comment: 'Đặt tặng sinh nhật bạn gái mà mở ra đèn sáng lung linh, thiệp viết tay đúng nội dung mình dặn.',
        media: ['./assets/images/finished-box-closed.jpg'],
        mediaType: 'video'
      }
    ]
  },
  {
    id: 'new-artisan-02',
    sku: 'CB-NEW-02',
    name: 'Set Quà "Dấu Ấn Cacao Thủ Công & Hổ Phách"',
    category: 'whats-new',
    isNew: true,
    isBestSeller: false,
    basePrice: 620000,
    stock: 32,
    soldCount: 94,
    images: [
      './assets/images/hero-showcase.jpg',
      './assets/images/comp-soy-candle.jpg',
      './assets/images/finished-box-closed.jpg'
    ],
    summary: 'Hộp quà nghệ thuật kết hợp socola đen thủ công Việt Nam 72%, viên truffle cacao, nến thơm Amber & hoa hồng kem bảo quản.',
    itemsInside: [
      '01 Thanh Socola đen thủ công Single-Origin 72% bọc giấy mỹ thuật',
      '06 Viên Socola Truffle phủ bột cacao nguyên chất',
      '01 Hũ nến thơm gốm mộc hương Amber & Sandalwood (200g)',
      '01 Cụm hoa hồng trắng kem bảo quản tươi 12 tháng'
    ],
    dimensions: '28 x 22 x 11 cm',
    reviews: [
      {
        id: 'rv-103',
        author: 'Lê Thảo Vy',
        vipBadge: 'VIP Kim Cương',
        rating: 5,
        date: '18/11/2026',
        boxChosen: 'Hộp Nam Châm Đỏ Rượu Vang',
        comment: 'Con dấu sáp đồng trên nắp hộp nhìn mê thực sự, socola ít ngọt chuẩn vị cao cấp.',
        media: ['./assets/images/hero-showcase.jpg'],
        mediaType: 'image'
      }
    ]
  },
  {
    id: 'grad-radiant-01',
    sku: 'CB-GRAD-01',
    name: 'Set Quà Tốt Nghiệp "Tân Cử Nhân Rạng Rỡ"',
    category: 'graduation',
    isNew: true,
    isBestSeller: true,
    basePrice: 450000,
    stock: 85,
    soldCount: 540,
    images: [
      './assets/images/grad-gift-box.jpg',
      './assets/images/comp-grad-bear.jpg',
      './assets/images/finished-box-closed.jpg'
    ],
    summary: 'Món quà tốt nghiệp bán chạy số 1 mùa lễ ra trường: Gấu bông cử nhân đội mũ học vị, bút ký đồng thau, nến thơm và hoa bi khô.',
    itemsInside: [
      '01 Gấu bông kem đội mũ cử nhân tua rua vàng đáng yêu',
      '01 Bút máy vỏ đồng thau khắc tên theo yêu cầu',
      '01 Nến thơm hũ thủy tinh mờ nắp gỗ hương trà trắng',
      '01 Bó hoa baby khô trắng tinh khôi lưu niệm'
    ],
    dimensions: '24 x 24 x 10 cm',
    reviews: [
      {
        id: 'rv-201',
        author: 'Phạm Quốc Khánh',
        vipBadge: 'Hạng Vàng',
        rating: 5,
        date: '12/11/2026',
        boxChosen: 'Hộp Nam Châm Đỏ Rượu Vang',
        comment: 'CLB mình đặt chung 25 hộp mừng anh chị khóa trên tốt nghiệp FTU, được tính giá sỉ giảm hẳn 10% mà hộp nào cũng khắc riêng từng tên anh chị chuẩn xác 100%!',
        media: ['./assets/images/grad-gift-box.jpg', './assets/images/comp-grad-bear.jpg'],
        mediaType: 'image'
      }
    ]
  },
  {
    id: 'grad-journey-02',
    sku: 'CB-GRAD-02',
    name: 'Set Kỷ Vật Tốt Nghiệp "Hành Trình Vươn Xa"',
    category: 'graduation',
    isNew: false,
    isBestSeller: true,
    basePrice: 590000,
    stock: 52,
    soldCount: 380,
    images: [
      './assets/images/grad-keepsake-set.jpg',
      './assets/images/comp-engraved-tumbler.jpg',
      './assets/images/finished-box-closed.jpg'
    ],
    summary: 'Thiết kế thực tế dành tặng tân cử nhân chuẩn bị bước vào môi trường công sở: bình giữ nhiệt nắp tre, sổ da khâu tay & hoa hướng dương.',
    itemsInside: [
      '01 Bình giữ nhiệt inox 304 phủ sơn kem nhám nắp tre (500ml)',
      '01 Sổ tay bìa da bò sáp dây quấn cổ điển (180 trang giấy kem)',
      '01 Bút bi thân gỗ óc chó trơn mượt',
      '01 Thanh socola thủ công & bó hoa hướng dương khô rực rỡ'
    ],
    dimensions: '26 x 22 x 10.5 cm',
    reviews: [
      {
        id: 'rv-202',
        author: 'Đặng Quỳnh Anh',
        vipBadge: 'Thành viên Thân thiết',
        rating: 5,
        date: '03/11/2026',
        boxChosen: 'Hộp Gỗ Thông Khắc Laser',
        comment: 'Chọn hộp gỗ thông cho set này hợp vô cùng, bạn mình nhận xong mang cả bình lẫn sổ đi làm ngày đầu tiên luôn.',
        media: ['./assets/images/grad-keepsake-set.jpg'],
        mediaType: 'image'
      }
    ]
  },
  {
    id: 'grad-bloom-03',
    sku: 'CB-GRAD-03',
    name: 'Set Mini Tốt Nghiệp "Khởi Đầu Ngọt Ngào"',
    category: 'graduation',
    isNew: false,
    isBestSeller: false,
    basePrice: 295000,
    stock: 110,
    soldCount: 265,
    images: [
      './assets/images/comp-grad-bear.jpg',
      './assets/images/comp-silk-bouquet.jpg',
      './assets/images/grad-gift-box.jpg'
    ],
    summary: 'Phiên bản nhỏ gọn, tối ưu ngân sách sinh viên nhưng vẫn đầy đủ gấu cử nhân, bó hoa khô mini và thiệp chúc mừng viết tay.',
    itemsInside: [
      '01 Gấu bông cử nhân thắt nơ đỏ rượu vang (18cm)',
      '01 Bó hoa khô mini giấy kraft cao cấp',
      '01 Hộp kẹo bơ hạnh nhân giòn tan (80g)',
      '01 Thiệp chúc mừng tốt nghiệp tùy chọn nội dung'
    ],
    dimensions: '20 x 18 x 9 cm',
    reviews: []
  },
  {
    id: 'corp-prestige-01',
    sku: 'CB-CORP-01',
    name: 'Set Quà Doanh Nghiệp VIP "Tri Ân Thịnh Vượng"',
    category: 'corporate',
    isNew: false,
    isBestSeller: true,
    basePrice: 780000,
    stock: 150,
    soldCount: 620,
    images: [
      './assets/images/corp-vip-box.jpg',
      './assets/images/finished-box-closed.jpg',
      './assets/images/hero-showcase.jpg'
    ],
    summary: 'Lựa chọn hàng đầu cho hội nghị khách hàng, tri ân đối tác chiến lược và ban giám khảo sự kiện lớn.',
    itemsInside: [
      '02 Hộp thiếc mạ vàng Trà Ô Long Thượng Hạng Bảo Lộc (2 x 80g)',
      '01 Ly gốm Bát Tràng tráng men hai tầng thủ công',
      '01 Lọ tinh dầu khuếch tán bàn làm việc hương Bạch Trà',
      'Hỗ trợ in/ép kim logo tổ chức & khắc tên riêng từng khách mời'
    ],
    dimensions: '32 x 22 x 11 cm',
    reviews: [
      {
        id: 'rv-301',
        author: 'Ban Tổ Chức Hội Thảo Kinh Tế Trẻ',
        vipBadge: 'VIP Kim Cương',
        rating: 5,
        date: '28/10/2026',
        boxChosen: 'Hộp Nam Châm Đỏ Rượu Vang',
        comment: 'Đặt 40 set tặng diễn giả khách mời, Cherié Box xuất hóa đơn nhanh, giao đúng hẹn trước giờ khai mạc và chiết khấu giá sỉ 18% rất hợp lý.',
        media: ['./assets/images/corp-vip-box.jpg'],
        mediaType: 'image'
      }
    ]
  },
  {
    id: 'corp-onboarding-02',
    sku: 'CB-CORP-02',
    name: 'Set Quà Sự Kiện & Onboarding "Đồng Hành Bền Vững"',
    category: 'corporate',
    isNew: true,
    isBestSeller: false,
    basePrice: 420000,
    stock: 200,
    soldCount: 310,
    images: [
      './assets/images/corp-event-box.jpg',
      './assets/images/comp-engraved-tumbler.jpg',
      './assets/images/finished-box-closed.jpg'
    ],
    summary: 'Thiết kế phong cách Eco-Minimalist xanh lá sage thanh lịch dành cho sự kiện ra mắt, chào đón thành viên mới của tổ chức/doanh nghiệp.',
    itemsInside: [
      '01 Bình giữ nhiệt inox phủ nhám màu xanh Sage (500ml)',
      '01 Sổ tay bìa vải linen chống thấm (160 trang)',
      '01 Bút ký thân gỗ tự nhiên',
      '03 Gói cà phê phin giấy Arabica Cầu Đất nguyên chất'
    ],
    dimensions: '26 x 24 x 9.5 cm',
    reviews: []
  },
  {
    id: 'corp-delegate-03',
    sku: 'CB-CORP-03',
    name: 'Set Quà Đại Biểu Hội Nghị "Tinh Hoa Gắn Kết"',
    category: 'corporate',
    isNew: false,
    isBestSeller: false,
    basePrice: 340000,
    stock: 240,
    soldCount: 195,
    images: [
      './assets/images/comp-engraved-tumbler.jpg',
      './assets/images/corp-event-box.jpg',
      './assets/images/comp-soy-candle.jpg'
    ],
    summary: 'Giải pháp quà tặng đại biểu tối ưu chi phí khi đặt số lượng từ 30–100+ hộp nhưng vẫn giữ trọn vẻ trang nhã.',
    itemsInside: [
      '01 Cốc giữ nhiệt văn phòng nắp gỗ tre khắc tên/logo',
      '01 Nến thơm thư giãn hương Sả Chanh & Bạc Hà (120g)',
      '01 Thiệp cảm ơn in thông điệp riêng của Ban Tổ Chức'
    ],
    dimensions: '22 x 18 x 10 cm',
    reviews: []
  },
  {
    id: 'hol-velvet-01',
    sku: 'CB-HOL-01',
    name: 'Set Quà Dịp Lễ "Mùa Yêu Thương" (Hoa Hồng & Đèn Đom Đóm)',
    category: 'holiday',
    isNew: false,
    isBestSeller: true,
    basePrice: 560000,
    stock: 64,
    soldCount: 490,
    images: [
      './assets/images/holiday-rose-box.jpg',
      './assets/images/comp-silk-bouquet.jpg',
      './assets/images/finished-box-closed.jpg'
    ],
    summary: 'Tuyệt phẩm quà tặng cho 8/3, 20/10, Valentine và Sinh nhật: Hoa hồng nhung bảo quản, socola truffle và nến thơm gỗ đàn hương.',
    itemsInside: [
      'Cụm hoa hồng bảo quản nghệ thuật tông Dusty Rose & Burgundy',
      '01 Hũ nến thơm Rose & Sandalwood hũ hổ phách nắp đồng',
      '06 Viên Socola Truffle nhân hạt phỉ tan chảy',
      'Dây đèn đom đóm ánh vàng ấm tích hợp sẵn trong hộp'
    ],
    dimensions: '25 x 25 x 11 cm',
    reviews: [
      {
        id: 'rv-401',
        author: 'Vũ Minh Tuấn',
        vipBadge: 'Hạng Bạc',
        rating: 5,
        date: '20/10/2026',
        boxChosen: 'Hộp Nắp Kính Kèm Đèn Đom Đóm',
        comment: 'Mẹ và em gái mình nhận quà 20/10 đều khen hộp đẹp quá không nỡ tháo ruy-băng, hoa giữ form rất sang.',
        media: ['./assets/images/holiday-rose-box.jpg'],
        mediaType: 'image'
      }
    ]
  },
  {
    id: 'hol-reunion-02',
    sku: 'CB-HOL-02',
    name: 'Set Quà Lễ Tết "Đoàn Viên An Nhiên"',
    category: 'holiday',
    isNew: true,
    isBestSeller: true,
    basePrice: 680000,
    stock: 75,
    soldCount: 335,
    images: [
      './assets/images/festive-tea-box.jpg',
      './assets/images/finished-box-closed.jpg',
      './assets/images/hero-showcase.jpg'
    ],
    summary: 'Hộp quà sức khỏe ấm cúng dành tặng gia đình, thầy cô và đối tác dịp Giáng sinh, Tất niên & Tết cổ truyền.',
    itemsInside: [
      '01 Hũ mật ong hoa rừng nguyên chất kèm que lấy mật gỗ (250ml)',
      '02 Hũ gốm vẽ tay Trà Hoa Cúc Chi & Trà Hoa Hồng Đà Lạt',
      '01 Túi vải linen quế chi, hồi hương & cam sấy thảo mộc',
      'Hộp bọc vải nhung đỏ rượu vang sang trọng'
    ],
    dimensions: '30 x 24 x 11 cm',
    reviews: []
  },
  {
    id: 'hol-serenity-03',
    sku: 'CB-HOL-03',
    name: 'Set Quà Chăm Sóc Tinh Thần "Chiều Bình Yên"',
    category: 'holiday',
    isNew: false,
    isBestSeller: false,
    basePrice: 390000,
    stock: 58,
    soldCount: 175,
    images: [
      './assets/images/comp-soy-candle.jpg',
      './assets/images/comp-silk-bouquet.jpg',
      './assets/images/new-aroma-box.jpg'
    ],
    summary: 'Món quà tinh tế dành tặng bạn thân, cô giáo hoặc đồng nghiệp trong những dịp kỷ niệm đặc biệt.',
    itemsInside: [
      '01 Nến thơm gốm kem sáp đậu nành hương Hoa Nhài & Trà Xanh',
      '01 Bó hoa khô thảo mộc phối lá khuynh diệp',
      '01 Đế lót gỗ tự nhiên & thiệp viết tay theo yêu cầu'
    ],
    dimensions: '21 x 21 x 9.5 cm',
    reviews: []
  }
];

/* Mục I Wireframe: "hình ảnh thành phẩm sau cùng" */
export const LOOKBOOK_FINISHED = [
  {
    id: 'lb-1',
    tag: 'all',
    categoryLabel: 'Ba Phong Cách Đóng Gói Chủ Đạo',
    title: 'Bộ Ba Thành Phẩm: Nơ Lụa Sáp Đồng • Gỗ Khắc Laser • Nắp Kính Đèn LED',
    desc: 'Mỗi hộp quà xuất xưởng đều được hoàn thiện thủ công, kiểm tra chống sốc 3 lớp và chụp ảnh xác nhận trước khi gửi.',
    image: './assets/images/finished-box-closed.jpg',
    featured: true
  },
  {
    id: 'lb-2',
    tag: 'corporate',
    categoryLabel: 'Thành Phẩm Sự Kiện & Tổ Chức',
    title: ' Lô 50 Hộp Quà Diễn Giả Đóng Dấu Sáp Riêng',
    desc: 'Đồng bộ màu ruy-băng nhận diện thương hiệu và thiệp ép kim từng khách mời VIP.',
    image: './assets/images/hero-showcase.jpg',
    featured: true
  },
  {
    id: 'lb-3',
    tag: 'graduation',
    categoryLabel: 'Thành Phẩm Mùa Tốt Nghiệp',
    title: 'Hộp Quà Tân Cử Nhân Khắc Tên Riêng Trên Nắp',
    desc: 'Phối sẵn gấu học vị, bút ký đồng và hoa khô giữ trọn kỷ niệm ngày nhận bằng.',
    image: './assets/images/grad-gift-box.jpg',
    featured: false
  },
  {
    id: 'lb-4',
    tag: 'holiday',
    categoryLabel: 'Thành Phẩm Quà Tặng Dịp Lễ',
    title: 'Hộp Nắp Kính Lung Linh Ánh Đèn Vàng Ấm',
    desc: 'Hiệu ứng mở hộp đầy cảm xúc vào buổi tối cho dịp 20/10, Valentine & Sinh nhật.',
    image: './assets/images/holiday-rose-box.jpg',
    featured: false
  },
  {
    id: 'lb-5',
    tag: 'holiday',
    categoryLabel: 'Thành Phẩm Lễ Tết Đoàn Viên',
    title: 'Hộp Nhung Đỏ Rượu Vang Trà Hoa & Mật Ong',
    desc: 'Sự giao thoa giữa nét truyền thống ấm áp và thẩm mỹ tối giản hiện đại.',
    image: './assets/images/festive-tea-box.jpg',
    featured: false
  }
];

/* Mục I Wireframe: "feedback khách hàng" */
export const CUSTOMER_FEEDBACKS = [
  {
    name: 'Trần Ngọc Minh Châu',
    role: 'Sinh viên Năm 4 — ĐH Ngoại Thương',
    tier: 'Hạng Vàng',
    stars: 5,
    content: 'Mình thích nhất tính năng gõ thử tên người nhận lên nắp hộp và xem trước tấm thiệp ngay trên web. Lúc nhận hàng ngoài đời giống hệt bản xem trước, bạn mình xúc động lắm!'
  },
  {
    name: 'Nguyễn Hữu Phước',
    role: 'Trưởng Ban Đối Ngoại CLB Kinh Doanh',
    tier: 'VIP Kim Cương',
    stars: 5,
    content: 'Đặt 35 set quà sự kiện tri ân diễn giả chỉ mất 5 phút vì bảng giá sỉ tự động tính chiết khấu 18% ngay trên trang sản phẩm, có mã vận đơn theo dõi cực kỳ yên tâm.'
  },
  {
    name: 'Lê Hoàng Phương Thảo',
    role: 'Chuyên viên Nhân sự — Công ty Truyền thông',
    tier: 'Hạng Vàng',
    stars: 5,
    content: 'Sau khi nhận đơn và để lại đánh giá kèm ảnh thực tế, mình được tặng ngay voucher giảm 5% dùng luôn cho đợt đặt quà sinh nhật tháng kế tiếp của phòng ban.'
  }
];

/* Mục I Wireframe: "contact và partners" */
export const PARTNERS = [
  { name: 'CLB Sinh Viên Khởi Nghiệp', sub: 'Đối tác Quà tặng Sự kiện thường niên' },
  { name: 'Giao Hàng Nhanh (GHN)', sub: 'Đối tác Vận chuyển & Đồng kiểm toàn quốc' },
  { name: 'Dalat Botanical Studio', sub: 'Nhà cung cấp Hoa khô & Tinh dầu chuẩn sạch' },
  { name: 'Maison Cacao Vietnam', sub: 'Đối tác Socola thủ công Single-Origin' },
  { name: 'VietQR & MoMo Business', sub: 'Cổng thanh toán điện tử an toàn' }
];

/* Mục I Wireframe: "bài viết: gồm tin tức và sự kiện" */
export const BLOG_POSTS = [
  {
    id: 'post-news-1',
    type: 'news',
    typeLabel: 'Tin tức',
    date: '20/11/2026',
    title: 'Nghệ Thuật Tặng Quà Cá Nhân Hóa: Vì Sao Một Chiếc Hộp Khắc Tên Đáng Nhớ Hơn Ngàn Lời Nói?',
    excerpt: 'Khám phá xu hướng Bespoke Gifting năm 2026 — khi người nhận trân trọng sự thấu hiểu và dấu ấn cá nhân hơn những món quà sản xuất hàng loạt.',
    image: './assets/images/hero-showcase.jpg',
    content: [
      'Trong nhịp sống số bận rộn, một món quà được chuẩn bị tỉ mỉ với tên riêng của người nhận in trang trọng trên nắp hộp và tấm thiệp viết tay mang lại giá trị cảm xúc vượt trội.',
      'Tại Cherié Box, dữ liệu khách hàng cho thấy hơn 84% người nhận giữ lại vỏ hộp gỗ thông hoặc hộp cứng nam châm có khắc tên mình để đựng kỷ vật cá nhân suốt nhiều năm sau.',
      'Khi chọn quà tốt nghiệp hay quà dịp lễ, bạn nên ưu tiên sự đồng điệu giữa mùi hương (nến thơm, trà hoa), tính ứng dụng hàng ngày (bình giữ nhiệt, sổ da) và lời nhắn chân thành từ trái tim.'
    ]
  },
  {
    id: 'post-news-2',
    type: 'news',
    typeLabel: 'Tin tức',
    date: '14/11/2026',
    title: 'Bí Quyết Tối Ưu Ngân Sách Quà Tặng Sự Kiện Cho CLB Sinh Viên & Doanh Nghiệp Trẻ',
    excerpt: 'Hướng dẫn cách lập kế hoạch số lượng để tận dụng các mốc chiết khấu Giá sỉ từ 10%, 18% đến 25% mà vẫn cá nhân hóa từng đại biểu.',
    image: './assets/images/corp-vip-box.jpg',
    content: [
      'Các câu lạc bộ học thuật và doanh nghiệp thường gặp bài toán khó khi vừa muốn quà tặng diễn giả/đối tác thật sang trọng, vừa phải nằm trong hạn mức ngân sách cố định.',
      'Giải pháp hiệu quả nhất là gom đơn đặt chung theo mốc bậc thang số lượng (10+, 30+, 100+ hộp). Hệ thống Giá sỉ tự động của Cherié Box giúp Ban Tổ Chức biết chính xác chi phí trên từng đơn vị sản phẩm ngay lập tức mà không phải chờ báo giá thủ công qua nhiều email.'
    ]
  },
  {
    id: 'post-event-1',
    type: 'events',
    typeLabel: 'Sự kiện',
    date: '22/11/2026',
    title: 'Tuần Lễ Mùa Tốt Nghiệp 2026: Miễn Phí Nâng Cấp Thiệp Ép Kim & Ưu Đãi Nhóm Sinh Viên',
    excerpt: 'Đồng hành cùng mùa lễ trao bằng cử nhân tại TP.HCM & Hà Nội với góc gói quà lấy liền và ưu đãi cộng thêm cho thành viên VIP.',
    image: './assets/images/grad-gift-box.jpg',
    content: [
      'Chào đón mùa lễ tốt nghiệp cuối năm, Cherié Box triển khai tuần lễ tri ân đặc biệt dành cho các bạn sinh viên đặt quà mừng bạn bè và anh chị khóa trên.',
      'Toàn bộ đơn hàng thuộc danh mục Quà Tốt Nghiệp đều được tặng kèm túi giấy mỹ thuật đồng bộ và hỗ trợ hẹn giờ giao tận cổng trường đúng khung giờ làm lễ.'
    ]
  },
  {
    id: 'post-event-2',
    type: 'events',
    typeLabel: 'Sự kiện',
    date: '05/12/2026',
    title: 'Workshop Cuối Tuần: Tự Tay Phối Mùi Hương Nến Thơm & Đóng Dấu Sáp Cổ Điển',
    excerpt: 'Trải nghiệm không gian thủ công ấm cúng của Cherié Box và tự tay niêm phong hộp quà mùa lễ hội dành tặng người thương.',
    image: './assets/images/finished-box-closed.jpg',
    content: [
      'Sự kiện trải nghiệm giới hạn 25 khách mỗi khung giờ vào sáng Thứ Bảy hàng tuần tại phòng trưng bày Cherié Box Quận Bình Thạnh.',
      'Khách hàng Hạng Vàng và VIP Kim Cương được ưu tiên vé mời miễn phí kèm trà hoa bánh ngọt trong suốt buổi workshop.'
    ]
  }
];

/* Mục I Wireframe: "thông tin: hướng dẫn đặt hàng, giao hàng và đổi hàng, khách hàng VIP, về chúng tôi, chính sách bảo mật" */
export const INFO_PAGES = {
  'order-guide': {
    title: 'Hướng dẫn đặt hàng & Cá nhân hóa hộp quà',
    subtitle: 'Quy trình 4 bước trực quan giúp bạn tự tay hoàn thiện món quà mang dấu ấn độc bản chỉ trong 3 phút.',
    html: `
      <h3>Bước 1: Lựa chọn Set quà theo dịp hoặc danh mục</h3>
      <p>Truy cập mục <strong>Sản phẩm</strong> trên thanh công cụ để xem <em>What's New</em> (sản phẩm mới nhất ở đầu trang), <em>Sản phẩm bán chạy</em> hoặc lọc riêng theo <em>Quà tốt nghiệp, Quà tặng sự kiện & tổ chức, Quà tặng dịp lễ</em>. Bạn có thể lọc nhanh theo mức giá và cách sắp xếp mong muốn.</p>
      <h3>Bước 2: Chọn Box quà & Cá nhân hóa trực tiếp (Live Preview)</h3>
      <p>Tại trang chi tiết sản phẩm, hãy chọn loại vỏ hộp yêu thích (Hộp kem ngà nơ lụa, Hộp nam châm sáp đồng, Hộp nắp kính đèn LED hoặc Hộp gỗ thông khắc laser). Tiếp theo, nhập <strong>Tên in trên nắp Box</strong> và <strong>Lời chúc trên thiệp</strong> — khung xem trước bên trái sẽ hiển thị ngay thành phẩm tương ứng.</p>
      <h3>Bước 3: Kiểm tra bậc Giá sỉ (nếu đặt số lượng lớn)</h3>
      <p>Khi đặt từ <strong>10 hộp trở lên</strong> cho CLB/sự kiện/doanh nghiệp, hệ thống tự động giảm đơn giá từ <strong>10% đến 25%</strong> ngay trên giỏ hàng mà không cần chờ duyệt thủ công.</p>
      <h3>Bước 4: Thanh toán, áp Voucher & Theo dõi Mã vận đơn</h3>
      <p>Kiểm tra địa chỉ mặc định (hoặc đổi sang địa chỉ người nhận quà), áp dụng mã Voucher (bao gồm Voucher giảm 5% từ đánh giá đơn trước), chọn phương thức thanh toán (COD, VietQR, MoMo, ZaloPay) và nhấn <strong>Đặt hàng</strong>. Mã vận đơn sẽ được gửi ngay vào biểu tượng chuông <strong>Noti</strong> trên góc phải màn hình.</p>
    `
  },
  'shipping-return': {
    title: 'Chính sách Giao hàng và Đổi trả hàng',
    subtitle: 'Cam kết vận chuyển chống sốc an toàn tuyệt đối và quy trình hậu mãi minh bạch bảo vệ người tiêu dùng.',
    html: `
      <h3>1. Chính sách Giao hàng</h3>
      <ul>
        <li><strong>Nội thành TP.HCM:</strong> Hỗ trợ giao nhanh trong ngày (2–4 giờ) đối với các mẫu hộp có sẵn và giao tiêu chuẩn 24h đối với hộp khắc laser tên riêng.</li>
        <li><strong>Toàn quốc:</strong> Liên kết trực tiếp cùng đối tác vận chuyển GHN (2–4 ngày làm việc), đóng gói thùng carton 3 lớp kèm xốp nổ bảo vệ form hộp quà.</li>
        <li><strong>Theo dõi hành trình:</strong> Ngay khi bàn giao kiện hàng, hệ thống gửi thông báo chứa <strong>Mã vận đơn</strong> lên chuông Noti để quý khách bấm xem lộ trình thời gian thực.</li>
      </ul>
      <h3>2. Chính sách Trả hàng & Hoàn tiền (Áp dụng nghiêm ngặt)</h3>
      <p>Vì đặc thù sản phẩm quà tặng được thiết kế riêng và khắc tên cá nhân hóa, Cherié Box tiếp nhận yêu cầu <strong>Trả hàng & Hoàn tiền 100%</strong> qua cổng Hậu mãi đối với <strong>03 lý do hợp lệ</strong> sau:</p>
      <ul>
        <li><strong>(1) Giao thiếu hàng:</strong> Thiếu thành phần bên trong set quà hoặc thiếu số lượng hộp so với đơn đặt.</li>
        <li><strong>(2) Sản phẩm bị hư hỏng:</strong> Vỡ cốc/lọ nến, móp biến dạng hộp quà trong quá trình sản xuất hoặc vận chuyển.</li>
        <li><strong>(3) Giao sai hàng:</strong> Sai mẫu set quà, sai loại vỏ Box hoặc in sai nội dung tên/thiệp so với thông tin đơn hàng đã xác nhận.</li>
      </ul>
      <p>Quý khách chỉ cần nhập <strong>Mã đơn hàng</strong>, chọn đúng lý do kèm ảnh/video minh chứng và điền <strong>Số tài khoản ngân hàng (STK)</strong> nhận hoàn tiền — bộ phận CSKH sẽ xử lý hoàn khoản trong vòng 24 giờ làm việc.</p>
    `
  },
  'vip-program': {
    title: 'Chương trình Khách hàng Thân thiết & Hạng Thành Viên VIP',
    subtitle: 'Tích lũy chi tiêu tự động — Biểu tượng Hạng thành viên hiển thị trực tiếp cạnh tài khoản khách hàng sau khi đăng nhập.',
    html: `
      <p>Mỗi đơn hàng thành công tại Cherié Box đều được cộng dồn vào doanh số tích lũy của tài khoản để nâng hạng tự động và hưởng đặc quyền chiết khấu trọn đời:</p>
      <table class="vip-table">
        <thead>
          <tr>
            <th>Hạng Thành Viên</th>
            <th>Mốc Tích Lũy</th>
            <th>Ưu Đãi Trực Tiếp</th>
            <th>Đặc Quyền Đi Kèm</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>🎗️ <strong>Thành viên Thân thiết</strong></td>
            <td>Đăng ký tài khoản mới</td>
            <td>Tích điểm & Voucher chào mừng</td>
            <td>Miễn phí thiệp chúc mừng tiêu chuẩn</td>
          </tr>
          <tr>
            <td>🥈 <strong>Hạng Bạc (Silver)</strong></td>
            <td>Từ 1.500.000đ</td>
            <td>Giảm thêm 3% mọi đơn lẻ</td>
            <td>Ưu tiên khung giờ giao quà dịp lễ</td>
          </tr>
          <tr>
            <td>👑 <strong>Hạng Vàng (Gold)</strong></td>
            <td>Từ 5.000.000đ</td>
            <td>Giảm thêm 5% + Freeship tiêu chuẩn</td>
            <td>Vé mời miễn phí Workshop cuối tuần</td>
          </tr>
          <tr>
            <td>💎 <strong>VIP Kim Cương</strong></td>
            <td>Từ 15.000.000đ</td>
            <td>Giảm thêm 10% + Chuyên viên riêng</td>
            <td>Miễn phí thiết kế khuôn ép kim logo tổ chức</td>
          </tr>
        </tbody>
      </table>
      <h3>Ưu đãi Đánh giá Đơn hàng — Nhận ngay Voucher giảm 5%</h3>
      <p>Đặc biệt, sau mỗi đơn hàng giao thành công, khi quý khách bấm vào thông báo trên chuông <strong>Noti</strong> để gửi đánh giá (sao, bình luận, hình ảnh/video), hệ thống sẽ tặng ngay <strong>01 mã Voucher giảm 5%</strong> áp dụng cho đơn hàng tiếp theo.</p>
    `
  },
  'about-us': {
    title: 'Về Chúng Tôi — Câu Chuyện Của CHERIÉ BOX',
    subtitle: 'Nơi mỗi hộp quà được chế tác như một kỷ vật mang tên riêng của người nhận.',
    html: `
      <h3>Khởi nguồn từ những món quà trao tay giàu cảm xúc</h3>
      <p><strong>CHERIÉ BOX</strong> ra đời từ trăn trở quen thuộc của những người trẻ và các nhà tổ chức sự kiện: những giỏ quà đóng sẵn ngoài thị trường thường đại trà và thiếu cá nhân hóa, trong khi tự đi chọn lẻ từng món rồi tìm hộp gói lại tốn quá nhiều thời gian mà khó đạt độ tinh thẩm mỹ.</p>
      <h3>Giá trị cốt lõi tạo nên sự khác biệt</h3>
      <ul>
        <li><strong>Cá nhân hóa tức thì (Real-time Customization):</strong> Cho phép khách hàng chọn chất liệu hộp, khắc tên người nhận và soạn thiệp chúc mừng với bản xem trước trực quan ngay trên trình duyệt.</li>
        <li><strong>Phục vụ song song B2C & B2B minh bạch:</strong> Kết hợp trải nghiệm mua lẻ đầy cảm xúc với bảng giá sỉ tự động dành cho câu lạc bộ, trường đại học và doanh nghiệp.</li>
        <li><strong>Trách nhiệm hậu mãi khép kín:</strong> Đồng hành từ khâu thông báo mã vận đơn đến tiếp nhận đánh giá, khiếu nại và hoàn tiền minh bạch.</li>
      </ul>
    `
  },
  'privacy-policy': {
    title: 'Chính Sách Bảo Mật Thông Tin Khách Hàng',
    subtitle: 'Tuân thủ Luật Bảo vệ quyền lợi người tiêu dùng 2023 và Nghị định 13/2023/NĐ-CP về Bảo vệ dữ liệu cá nhân.',
    html: `
      <h3>1. Mục đích và phạm vi thu thập thông tin</h3>
      <p>Cherié Box chỉ thu thập các thông tin cần thiết phục vụ giao dịch thương mại điện tử gồm: Họ tên, Email/Số điện thoại đăng ký, Địa chỉ nhận hàng, Nội dung in trên thiệp/hộp quà và Số tài khoản ngân hàng (chỉ thu thập khi khách hàng yêu cầu hoàn tiền trả hàng hợp lệ).</p>
      <h3>2. Cam kết sử dụng và lưu trữ an toàn</h3>
      <ul>
        <li>Thông tin cá nhân và lời nhắn riêng tư trên thiệp chúc mừng của quý khách được bảo mật tuyệt đối, chỉ sử dụng nội bộ tại xưởng đóng gói và cung cấp thông tin giao nhận tối thiểu cho đối tác vận chuyển (GHN).</li>
        <li>Tuyệt đối không mua bán, chia sẻ hay trao đổi dữ liệu khách hàng cho bất kỳ bên thứ ba nào vì mục đích quảng cáo thương mại.</li>
      </ul>
      <h3>3. Quyền của chủ thể dữ liệu</h3>
      <p>Khách hàng có toàn quyền truy cập mục <strong>Tài khoản khách hàng &rarr; Thông tin tài khoản / Cài đặt / Đổi tên / Đổi mật khẩu</strong> để kiểm tra, chỉnh sửa dữ liệu cá nhân hoặc gửi yêu cầu xóa dữ liệu bất cứ lúc nào qua email <em>cskh@cheriebox.vn</em>.</p>
    `
  }
};
