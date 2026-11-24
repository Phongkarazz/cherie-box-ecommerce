# Cẩm Nang Hướng Dẫn Sử Dụng Website & Triển Khai Vercel — **CHERIÉ BOX**

Tài liệu này giúp tất cả thành viên trong nhóm nắm vững cách **đưa/cập nhật website lên Vercel** và **sử dụng thành thạo mọi luồng chức năng** để tự trải nghiệm, kiểm tra chéo và tự tin thuyết trình trước lớp.

---

## Phần A: Hướng Dẫn Đưa & Tự Động Cập Nhật Link Trên Vercel (2 Phút)

Toàn bộ mã nguồn và file cấu hình `vercel.json` đã được đẩy sẵn lên kho GitHub của bạn tại: `https://github.com/Phongkarazz/cherie-box-ecommerce`.

### 1. Lần đầu tạo link Vercel (Chỉ cần làm 1 lần duy nhất)
1. Truy cập **https://vercel.com** và bấm **Continue with GitHub** (đăng nhập bằng tài khoản GitHub `Phongkarazz`).
2. Tại màn hình Dashboard của Vercel, bấm nút **Add New...** $\rightarrow$ chọn **Project**.
3. Trong danh sách *Import Git Repository*, tìm kho **`cherie-box-ecommerce`** và bấm nút **Import**.
4. Tại màn hình cấu hình dự án (*Configure Project*):
   - **Project Name**: Đặt tên dễ nhớ cho link (ví dụ: `cherie-box` để nhận được tên miền đẹp `https://cherie-box.vercel.app`).
   - **Framework Preset**: Giữ nguyên **Other** (vì đây là website tĩnh thuần không cần lệnh build trung gian).
   - **Root Directory**: Giữ nguyên `./`.
5. Bấm nút **Deploy**. Sau khoảng **15–20 giây**, Vercel sẽ chúc mừng kèm đường link chính thức (ví dụ `https://cherie-box.vercel.app`) để bạn gửi ngay vào nhóm chat cho mọi người bấm vào dùng thử trên cả điện thoại và laptop!

### 2. Cách cập nhật nội dung mới lên link Vercel sau này
Vì Vercel kết nối trực tiếp với nhánh `main` trên GitHub nên **bất cứ khi nào có thay đổi trên GitHub, link Vercel sẽ tự động cập nhật sau 10 giây** mà không cần bấm Deploy lại:
- **Cách 1 (Sửa nhanh trực tiếp trên web GitHub — không cần cài phần mềm)**:
  1. Mở `https://github.com/Phongkarazz/cherie-box-ecommerce/blob/main/js/data/seed-data.js`.
  2. Bấm biểu tượng **Cây bút (Edit this file)** ở góc phải.
  3. Chỉnh sửa câu **Tagline** (dòng `tagline: ''`), giá bán, tên sản phẩm hoặc địa chỉ liên hệ.
  4. Bấm nút xanh **Commit changes...** $\rightarrow$ Chờ 10 giây rồi tải lại link Vercel là giao diện mới xuất hiện ngay!
- **Cách 2 (Nhờ AI cập nhật hoặc sửa trên máy tính)**:
  - Chỉ cần nhắn yêu cầu chỉnh sửa tại đây (mình sẽ sửa code và `git push origin main`), hoặc chạy trên máy:
    ```bash
    git add .
    git commit -m "update content"
    git push origin main
    ```

---

## Phần B: Hướng Dẫn Sử Dụng Toàn Bộ Chức Năng Website (Theo Đúng Hành Trình Khách Hàng)

### 1. Thanh Đầu Trang, Đăng Nhập / Đăng Ký & Tài Khoản VIP
- **Liên kết Fanpage**: Nằm chính giữa thanh trên cùng của màn hình.
- **Tìm kiếm thông minh**: Gõ từ khóa (ví dụ: `tốt nghiệp`, `nến thơm`, `cacao`, `doanh nghiệp`) vào ô tìm kiếm góc phải — danh sách gợi ý kèm ảnh và giá sẽ hiện ngay tức thì; nhấn `Enter` để lọc trên trang danh mục.
- **Đăng nhập / Đăng ký**:
  - Khi chưa đăng nhập, bấm nút **`Sign In`** ở góc trên phải sẽ mở 2 lựa chọn: **Đăng nhập (Sign In)** và **Đăng ký mới (Sign Up)**.
  - **Đăng nhập nhanh**: Bấm nút **Google** hoặc **Facebook**, hoặc dùng tài khoản mẫu có sẵn (`minhkhue.ftu@gmail.com` / mật khẩu `Password123`).
  - **Đăng ký mới**: Chuyển qua lại giữa **Đăng ký bằng Gmail** hoặc **Đăng ký bằng SĐT** (nhập SĐT 10 số bắt đầu bằng `0`).
- **Sau khi đăng nhập**:
  - Góc phải hiển thị **Huy hiệu Hạng thành viên** (ví dụ `👑 VIP Gold` — bấm vào xem tiến trình tích điểm & kho Voucher) nằm ngay cạnh nút **Tài khoản khách hàng**.
  - Bấm vào tên/avatar tài khoản sẽ xổ xuống đầy đủ **5 mục**: *Thông tin tài khoản*, *Cài đặt*, *Đổi tên tài khoản*, *Đổi mật khẩu* và *Đăng xuất*.

### 2. Khám Phá Trang Chủ, Danh Mục, Bài Viết & Thông Tin
- **Trang chủ**:
  - Đầu trang là băng chuyền **Những thành phần bán chạy nhất** (có thể bấm mũi tên trái/phải hoặc bấm thẳng vào từng thành phần để mở hộp quà chứa món đó).
  - Kéo xuống dưới gồm: *Các set quà tiêu biểu*, *Hình ảnh thành phẩm sau cùng* (có nút lọc theo dịp Tốt nghiệp / Sự kiện / Dịp lễ), *Feedback khách hàng* và *Đối tác & Form liên hệ tư vấn*.
- **Trang Sản phẩm**:
  - Bấm thẳng vào chữ **`Sản phẩm`** trên thanh công cụ: các mẫu **Sản phẩm mới nhất (What's New)** luôn được ưu tiên xếp ở trên đầu, phía dưới là nhóm **Sản phẩm bán chạy**.
  - Dùng bộ lọc **Danh mục** (*What's New, Quà tốt nghiệp, Quà sự kiện & tổ chức, Quà dịp lễ*), **Mức giá** và **Sắp xếp** để lọc tức thì.
- **Bài viết & Thông tin**: Rê chuột vào menu **`Bài viết`** (*Tin tức, Sự kiện*) hoặc **`Thông tin`** (*Hướng dẫn đặt hàng, Giao hàng & đổi hàng, Khách hàng VIP, Về chúng tôi, Chính sách bảo mật*) để xem chi tiết từng trang.

### 3. Mua Hàng, Bảng Giá Sỉ Tự Động & Cá Nhân Hóa Trực Tiếp (Điểm Nhấn Lớn Nhất)
Khi bấm vào bất kỳ một hộp quà nào:
1. **Thử tính Giá sỉ tự động**: Bấm trực tiếp vào các ô trong **Bảng Giá Sỉ Tự Động** (`10–29 hộp: -10%`, `30–99 hộp: -18%`, `100+ hộp: -25%`) hoặc tăng ô **Số lượng** — đơn giá và tổng tiền tiết kiệm sẽ tự động tính lại ngay lập tức.
2. **Chọn Box Quà**: Bấm chọn 1 trong 4 chất liệu vỏ hộp (*Kem ngà nơ lụa, Nam châm đỏ rượu vang đóng sáp đồng, Nắp kính kèm đèn đom đóm, Gỗ thông khắc laser*) — màu sắc nắp hộp ở khung xem trước bên trái sẽ đổi theo ngay.
3. **Customize Tên trên Box & Thiệp**:
   - Gõ tên người nhận vào ô **Tên in/khắc trên nắp Box**.
   - Chọn mẫu thiệp, kiểu chữ (*Chữ viết tay mềm mại* hoặc *Chữ in trang trọng*) và gõ lời chúc vào ô **Lời nhắn viết lên Thiệp**.
   - Quan sát khung **Xem trước Nắp Box & Thiệp trực tiếp** ở cột trái hiển thị trực quan từng chữ bạn vừa gõ.
4. Bấm **Thêm vào giỏ hàng** (mở ngăn kéo giỏ hàng bên phải) hoặc **Đặt mua ngay** để sang thẳng màn hình thanh toán.

### 4. Đặt Hàng, Áp Voucher & Nhận Thông Báo Mã Vận Đơn
1. Tại trang **Đặt hàng**:
   - Kiểm tra thông tin người nhận; mặc định hệ thống chọn **Địa chỉ mặc định** của tài khoản, hoặc bấm nút **`✎ Sửa / Giao tới địa chỉ khác`** để nhập địa chỉ mới.
   - Bấm **Chọn mã** trong danh sách Voucher khả dụng (hoặc gõ mã vào ô Voucher).
   - Chọn **Phương thức thanh toán** (*COD, VietQR, MoMo, ZaloPay*) rồi bấm **`Đặt Hàng Ngay →`**.
2. Ngay khi màn hình báo **Bạn Đã Đặt Hàng Thành Công!**:
   - Nhìn lên góc trên phải, biểu tượng chuông **`🔔` (Noti)** sẽ nảy số đỏ thông báo mới.
   - Bấm vào chuông `🔔` $\rightarrow$ bấm vào thông báo **Mã vận đơn `GHN...`** để chuyển thẳng tới **Cổng Theo Dõi Hành Trình Đơn Quà** (xem tiến trình 5 bước và ảnh kiểm định hộp quà trước khi đóng gói).

### 5. Trải Nghiệm Sau Mua Hàng: Đánh Giá Nhận Giảm 5%, Khiếu Nại & Trả Hàng
1. Tại trang **Theo dõi vận đơn**, bấm nút xanh **`✓ Đã nhận được hàng`** (hoặc dùng nút `⚡ Trải nghiệm nhanh` ở góc dưới phải màn hình).
2. Mở lại chuông **`🔔` (Noti)** $\rightarrow$ bấm vào thông báo mời đánh giá đơn hàng:
   - **Tab 1 — Review & Đánh giá**: Chọn số sao, nhập nhận xét, tải ảnh/video từ máy (hoặc bấm nút *+ Đính kèm ảnh mẫu hộp quà*) rồi bấm **Gửi Đánh Giá & Nhận Mã Giảm 5%**. Hệ thống sẽ cấp ngay một mã `THANKYOU5-XXXX` lưu vào **Ví Voucher** để dùng giảm 5% cho 1 đơn hàng kế tiếp (đồng thời bài đánh giá của bạn cũng xuất hiện thật ở trang sản phẩm vừa mua!).
   - **Tab 2 — Khiếu nại đơn hàng**: Nhập mã đơn, mô tả tình trạng và đính kèm ảnh/video minh chứng để nhận mã hồ sơ hỗ trợ `#KN-...`.
   - **Tab 3 — Trả hàng & Nhập STK hoàn tiền**: Nhập mã đơn và chọn lý do trả hàng.
     - *Lưu ý nghiệp vụ*: Nếu chọn thử lý do *"Đổi ý / Không còn nhu cầu"*, hệ thống sẽ tự động chặn và giải thích chính sách. Khi chọn 1 trong **3 lý do hợp lệ** (*Thiếu hàng, Hư hỏng, Sai hàng*), hệ thống mở khu vực nhập **Ngân hàng, Số tài khoản (STK) và Tên chủ tài khoản** để xác nhận hoàn tiền.

---

## Phần C: Mẹo Nhỏ Với Nút `⚡ Trải nghiệm nhanh` (Góc Dưới Bên Phải)
Ở góc dưới bên phải màn hình có một nút nhỏ **`⚡ Trải nghiệm nhanh`** hỗ trợ nhóm khi tập dượt hoặc thuyết trình trên lớp:
- **Đăng nhập nhanh tài khoản VIP Vàng**: Vào ngay tài khoản có sẵn hạng VIP để không tốn thời gian gõ mật khẩu trên bục giảng.
- **Xác nhận đã giao đơn mới nhất**: Đẩy nhanh trạng thái giao hàng để test thông báo đánh giá tặng Voucher 5%.
- **Hiển thị Mã QR chia sẻ Website**: Bật mã QR lớn giữa màn hình để giảng viên và cả lớp quét vào dùng thử.
- **Khôi phục dữ liệu mặc định**: Xóa toàn bộ đơn thử nghiệm trong trình duyệt của bạn để đưa website về trạng thái sạch ban đầu trước giờ lên thuyết trình!
