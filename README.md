# CHERIÉ BOX — Bespoke Gift E-Commerce Platform

Website thương mại điện tử chuyên về **Hộp quà tặng cá nhân hóa & Quà tặng sự kiện/tổ chức** được tự lập trình hoàn toàn (**100% Pure HTML5, Vanilla CSS3 & ES6 Modular JavaScript**) cho đồ án giữa kỳ môn Thương mại Điện tử.

## Tính năng nổi bật (Bao phủ 100% Wireframe I → VII)

- **Trang chủ & Nhận diện**: Top bar dẫn tới Fanpage ở chính giữa phía trên; băng chuyền *Best-seller components* chạy đầu trang; khu vực *Hình ảnh thành phẩm sau cùng (Lookbook)*, *Feedback khách hàng* và *Đối tác & Liên hệ*.
- **Tài khoản & Hạng thành viên VIP**: Đăng nhập (Google, Facebook, Email) & Đăng ký (Gmail hoặc SĐT); hiển thị Avatar, biểu tượng Hạng thành viên cạnh tài khoản và menu trải xuống đủ 5 mục (*Thông tin tài khoản, Cài đặt, Đổi tên tài khoản, Đổi mật khẩu, Đăng xuất*).
- **Danh mục sản phẩm thông minh**: Tự động xếp *Sản phẩm mới nhất* lên đầu và *Sản phẩm bán chạy* ở phía dưới; lọc theo 4 danh mục (*What's New, Quà tốt nghiệp, Quà sự kiện & tổ chức, Quà dịp lễ*), lọc mức giá và sắp xếp.
- **Chi tiết sản phẩm, Giá sỉ B2B & Live Customizer**: Xem trước trực tiếp tên in trên nắp Box & nội dung thiệp chúc mừng theo từng phím gõ; chọn 4 loại vỏ Box; tự động áp dụng 4 bậc *Giá sỉ* (giảm tới 25% khi đặt từ 10/30/100+ hộp); xem sản phẩm liên quan và đánh giá kèm ảnh/video.
- **Đặt hàng & Vận đơn thời gian thực**: Chọn địa chỉ mặc định hoặc sửa sang địa chỉ khác, áp dụng Voucher, chọn PTTT (COD, VietQR, MoMo, ZaloPay); tự động bắn thông báo *Mã vận đơn GHN* lên chuông `Noti` dẫn thẳng tới cổng theo dõi lộ trình giao hàng.
- **Chăm sóc Sau mua hàng khép kín**:
  1. Đánh giá đơn hàng (sao, bình luận, ảnh/video) $\rightarrow$ Tự động phát hành mã **Voucher giảm 5%** cho 1 đơn hàng tiếp theo.
  2. Gửi khiếu nại đơn hàng kèm minh chứng.
  3. Yêu cầu trả hàng kiểm tra chặt 3 lý do hợp lệ (*Thiếu hàng, Hư hỏng, Sai hàng*) và nhập **Số tài khoản ngân hàng (STK)** nhận hoàn tiền.

## Cách thêm Tagline cho nhóm sau khi chốt câu có vần

Mở file [`js/data/seed-data.js`](./js/data/seed-data.js) và điền câu tagline vào biến `tagline` ở dòng đầu tiên:

```javascript
export const BRAND_CONFIG = {
  name: 'CHERIÉ BOX',
  tagline: 'Điền câu tagline có vần của nhóm vào đây',
  // ...
};
```

## Chạy thử tại máy (Local Server)

```bash
python3 -m http.server 8080
```

Sau đó mở trình duyệt tại địa chỉ cổng `8080`.

## Kiểm thử tự động

```bash
node ./tests/store.test.mjs
python3 ./tests/audit_site.py
```

## Tài liệu Báo cáo & Worksheet đi kèm

Xem chi tiết phân tích Mô hình kinh doanh, bảng ánh xạ **SDLC**, mô hình **7Cs** và kịch bản thuyết trình 7–8 phút tại [`docs/SDLC_AND_WORKSHEET_GUIDE.md`](./docs/SDLC_AND_WORKSHEET_GUIDE.md).
