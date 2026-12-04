# CHERIÉ BOX — Hướng Dẫn Bật Đăng Nhập Thật Google, Facebook & Email (5 Phút, 100% Miễn Phí)

Website CHERIÉ BOX đã tích hợp sẵn **Firebase Authentication SDK v10** trong [`js/core/auth-service.js`](../js/core/auth-service.js). Khi để trống cấu hình trong [`js/core/auth-config.js`](../js/core/auth-config.js), trang [`auth.html`](../auth.html) sẽ tự chạy ở **Chế độ Demo Preview an toàn** để nhóm kiểm thử ngay lập tức.

Để khi người dùng bấm **Log in with Google** sẽ mở đúng trang chọn tài khoản Google thật (`accounts.google.com` — *"Choose an account to continue to Cherié BOX"*), **Log in with Facebook** mở đăng nhập Facebook thật, và **Email** lưu tài khoản thật trên đám mây, hãy làm đúng 4 bước sau (gói **Firebase Spark miễn phí**, không cần thẻ tín dụng):

---

## Bước 1: Tạo Project Firebase Miễn Phí
1. Truy cập [https://console.firebase.google.com](https://console.firebase.google.com) và đăng nhập bằng Gmail.
2. Nhấn **Add project** → đặt tên `cherie-box` → nhấn **Create project**.

## Bước 2: Bật Google, Facebook & Email/Password
1. Ở menu bên trái chọn **Build → Authentication → Get started**.
2. Vào tab **Sign-in method** và bật từng nhà cung cấp:
   - **Google:** Nhấn **Google** → bật **Enable** → chọn email hỗ trợ nhóm → nhấn **Save**. *(Chỉ 1 click, không cần tạo thêm gì!)*
   - **Email/Password:** Nhấn **Email/Password** → bật **Enable** → nhấn **Save**.
   - **Facebook** *(tùy chọn)*: Tạo App miễn phí tại [developers.facebook.com](https://developers.facebook.com) (loại *Consumer / Authenticate users with Facebook Login*), dán **App ID**, **App Secret**, và copy **OAuth redirect URI** từ Firebase sang Facebook Login Settings → nhấn **Save**.

## Bước 3: Thêm Tên Miền Website (Authorized Domains)
1. Vẫn trong **Authentication → Settings → Authorized domains**.
2. Nhấn **Add domain** và thêm các đường dẫn website nhóm bạn đang dùng:
   - `phongkarazz.github.io`
   - Tên miền Vercel của nhóm bạn (ví dụ: `cherie-box-ecommerce.vercel.app`)
   - *(Lưu ý: `localhost` đã được Firebase cho phép mặc định.)*

## Bước 4: Dán 4 Dòng Cấu Hình Vào `js/core/auth-config.js`
1. Nhấn biểu tượng bánh răng **Project settings** (góc trên bên trái) → kéo xuống **Your apps** → nhấn biểu tượng **`</>` (Web)** → đặt tên `cherie-box-web` → nhấn **Register app**.
2. Copy 4 trường từ đoạn `firebaseConfig` và dán vào file [`js/core/auth-config.js`](../js/core/auth-config.js):

```javascript
export const FIREBASE_CONFIG = {
  apiKey: 'AIzaSy...',
  authDomain: 'cherie-box.firebaseapp.com',
  projectId: 'cherie-box',
  appId: '1:1234567890:web:abcdef123456'
};
```

3. Commit & push lên GitHub — Vercel và GitHub Pages sẽ tự động kích hoạt **Live Google / Facebook / Email OAuth** ngay lập tức!
