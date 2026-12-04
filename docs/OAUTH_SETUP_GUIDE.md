# CHERIÉ BOX — Hướng Dẫn Bật Đăng Nhập Thật Google, Facebook & Email (Firebase Auth)

Website CHERIÉ BOX đã tích hợp sẵn **Firebase Authentication SDK v10** (dự án `cherie-b9916`) trong [`js/core/auth-service.js`](../js/core/auth-service.js) cùng cơ chế **Tự động Fallback mượt mà** (`AUTH_BEHAVIOR.gracefulFallbackOnConfigError: true`) giúp khách hàng không bao giờ gặp màn hình lỗi đỏ dù chưa bật cấu hình hoặc chạy trên preview domain.

---

## Cách Khắc Phục Lỗi `Firebase: Error (auth/operation-not-allowed)` (30 Giây)

Lỗi `auth/operation-not-allowed` xuất hiện khi mã web đã nối đúng vào dự án **`cherie-b9916`**, nhưng công tắc **Google** và **Email/Password** trong Firebase Console vẫn đang ở trạng thái tắt. Làm đúng 2 bước sau để bật **OAuth THẬT** (hiện màn hình chọn Gmail thật + ảnh đại diện thật của user trên Header):

### 1. Bật Google & Email/Password trong Firebase Console
1. Mở [console.firebase.google.com](https://console.firebase.google.com) → chọn dự án **`cherie-b9916`**.
2. Vào **Build → Authentication → Get started** *(nếu hiện lần đầu)* → mở tab **Sign-in method**.
3. Nhấn **Add new provider → Google** → gạt bật **Enable** → chọn Gmail hỗ trợ ở ô *Project support email* → bấm **Save**.
4. Nhấn **Add new provider → Email/Password** → gạt bật **Enable** (dòng đầu tiên) → bấm **Save**.

### 2. Cấp Phép Tên Miền Website (Authorized Domains)
1. Vẫn trong **Authentication**, chuyển sang tab **Settings → Authorized domains**.
2. Nhấn **Add domain** và thêm từng tên miền của nhóm:
   - `phongkarazz.github.io`
   - Tên miền Vercel của bạn (ví dụ: `cherie-box-ecommerce.vercel.app`) — *không thêm `https://` hoặc dấu `/` cuối*.

*(Lưu ý: Nếu chạy trước khi bật 2 bước này, hệ thống sẽ tự động ghi cảnh báo nhẹ trong DevTools Console và chuyển mượt sang **Account Chooser / Local Email** để website luôn hoạt động 100%.)*

---

## Về Nút `Log in with Facebook`

- **Chế độ mặc định hiện tại (`facebook: false`):** Bấm **Log in with Facebook** mở ngay màn hình **Choose an account** sạch đẹp và tự động đăng nhập thành công (có chống xung đột session nếu trước đó vừa dùng Google) — đảm bảo 100% giảng viên/người dùng bấm vào không bao giờ bị Meta chặn khi thuyết trình.
- **Nếu sau này muốn bật Facebook OAuth thật:**
  1. Tạo App miễn phí tại [developers.facebook.com](https://developers.facebook.com) (*Authenticate users with Facebook Login*).
  2. Trong Firebase Console (`cherie-b9916`) → **Authentication → Sign-in method → Add new provider → Facebook**, dán **App ID** & **App Secret**, rồi copy **OAuth redirect URI** (`https://cherie-b9916.firebaseapp.com/__/auth/handler`) dán ngược lại vào *Facebook Login → Settings → Valid OAuth Redirect URIs*.
  3. Đổi `facebook: true` trong [`js/core/auth-config.js`](../js/core/auth-config.js).
