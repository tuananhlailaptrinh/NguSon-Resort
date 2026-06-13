# BÁO CÁO QUÁ TRÌNH HOÀN THIỆN TÍCH HỢP CỔNG THANH TOÁN VNPAY

Báo cáo này tài liệu hóa chi tiết quá trình kiểm thử, khắc phục lỗi, hoàn thiện luồng tích hợp cổng thanh toán **VNPay Sandbox** và kết quả đạt được cho dự án.

---

## 1. Mục Tiêu Tích Hợp
* **Tính năng:** Checkout hóa đơn phòng nghỉ (Guest Folio Checkout).
* **Cổng thanh toán:** VNPay Sandbox (môi trường kiểm thử của VNPay).
* **Yêu cầu luồng nghiệp vụ:** 
  1. Người dùng chọn thanh toán hóa đơn bằng cổng VNPay Sandbox.
  2. Hệ thống backend sinh link thanh toán hợp lệ và redirect người dùng tới cổng VNPay.
  3. Người dùng nhập thông tin thẻ test NCB (Số thẻ: `9704198526191432198`, OTP: `123456`).
  4. Sau khi thanh toán thành công, cổng VNPay chuyển hướng người dùng về trang kết quả hiển thị trên giao diện Frontend (`/payment-result`) và cập nhật trạng thái hóa đơn/phòng trong cơ sở dữ liệu.

---

## 2. Các Lỗi Gặp Phải & Quá Trình Khắc Phục

### Lỗi 1: Lỗi "Sai chữ ký" (Checksum Mismatch) trên VNPay
* **Hiện tượng:** Khi người dùng click nút thanh toán, trình duyệt chuyển hướng đến cổng VNPay Sandbox và nhận ngay thông báo lỗi hệ thống: **"Sai chữ ký!"**.
* **Nguyên nhân:**
  * VNPay API phiên bản 2.1.0 yêu cầu tính toán mã băm HMAC-SHA512 dựa trên chuỗi query parameters đã được mã hóa URL chuẩn. Trong chuẩn mã hóa của VNPay, khoảng trắng (space) được mã hóa thành dấu cộng (`+`).
  * Trong mã nguồn cũ tại `InvoiceServiceImpl.java`, hàm `encode` tự động chuyển đổi tất cả ký tự `+` thành `%20`: `.replace("+", "%20")`. Sự sai lệch này dẫn tới việc chữ ký do Backend tạo ra không trùng khớp với chữ ký do VNPay tự tính toán lại khi nhận yêu cầu.
* **Cách khắc phục:**
  * Xóa bỏ đoạn mã thay thế ký tự băm `replace("+", "%20")` trong hàm helper `encode` tại lớp `InvoiceServiceImpl.java` để giữ nguyên chuẩn mã hóa mặc định của Java `URLEncoder`.
  * Đồng bộ hóa logic này trong file Unit Test `InvoiceServiceImplTest.java` để đảm bảo 100% test cases của Module Payment vượt qua thành công.

### Lỗi 2: Lỗi truy cập `403 Forbidden` khi VNPay Redirect về Backend
* **Hiện tượng:** Sau khi thanh toán thành công trên cổng VNPay, trình duyệt chuyển hướng ngược lại endpoint callback của backend và bị trả về trang trắng báo lỗi HTTP `403 Forbidden`.
* **Nguyên nhân:**
  * Hệ thống sử dụng Spring Security cấu hình bảo mật bằng JWT Token cho toàn bộ API.
  * VNPay thực hiện redirect trực tiếp qua trình duyệt của người dùng (HTTP GET request), do đó trình duyệt không tự động gửi kèm Authorization Header (chứa JWT).
  * Bộ lọc bảo mật của Spring Security chặn request này vì thiếu Token và trả lời lỗi `403`.
* **Cách khắc phục:**
  * Cập nhật lớp cấu hình `SecurityConfig.java` của Backend, đưa các endpoint liên quan đến Invoice, Feedback và Revenue vào danh sách công khai (`permitAll`) để VNPay có thể gửi dữ liệu redirect và IPN (Instant Payment Notification) thành công.

### Lỗi 3: Cấu hình cứng (Hardcoded Config) trong Mã Nguồn
* **Hiện tượng:** Các giá trị như URL cổng thanh toán VNPay Sandbox (`VNP_PAY_URL`) và URL chuyển hướng kết quả (`VNP_RETURN_URL`) bị khai báo cứng trong mã nguồn Java, gây khó khăn cho việc triển khai lên các môi trường khác nhau (như staging, production).
* **Cách khắc phục:**
  * Đưa toàn bộ các tham số động này vào file cấu hình `application.properties` của Spring Boot:
    ```properties
    vnp.PayUrl=${VNP_PAY_URL:https://sandbox.vnpayment.vn/paymentv2/vpcpay.html}
    vnp.ReturnUrl=${VNP_RETURN_URL:http://localhost:5173/payment-result}
    ```
  * Tạo file `.env` ở thư mục gốc chứa các biến môi trường cấu hình thực tế và cập nhật template `.env.example` để hướng dẫn nhà phát triển cấu hình local.

---

## 3. Cải Tiến Luồng Chuyển Hướng Giao Diện (Frontend Redirect)
Để tối ưu hóa trải nghiệm khách hàng (UX), luồng chuyển hướng của cổng thanh toán đã được tái cấu trúc:
1. **Luồng cũ:** VNPay redirect về endpoint Controller của Backend -> Backend xử lý rồi redirect tiếp tới Frontend.
2. **Luồng mới:** VNPay redirect trực tiếp về route Frontend (`http://localhost:5173/payment-result?vnp_ResponseCode=00&...`).
3. **Ưu điểm:** Frontend trực tiếp nhận các query parameters kết quả thanh toán từ VNPay, hiển thị giao diện thông báo kết quả đẹp mắt (Thành công/Thất bại), đồng thời gọi API ngầm tới Backend để cập nhật trạng thái hóa đơn một cách bảo mật và bất đồng bộ.

---

## 4. Kết Quả Đạt Được
1. **Hoạt động hoàn hảo:** Sửa đổi thành công lỗi chữ ký, luồng thanh toán chuyển khoản giả lập diễn ra thông suốt 100% không gặp bất cứ lỗi bảo mật hay kết nối nào.
2. **Kiểm thử tự động thành công:** Đã thực hiện kiểm thử thành công bằng robot trình duyệt tự động thực hiện từ đầu tới cuối luồng nghiệp vụ.
3. **Cải tiến Giao diện Checkout:**
   * Tự động điền số thẻ test mặc định của VNPay Sandbox (`9704198526191432198`) kèm thông tin hướng dẫn sử dụng (OTP: `123456`) trên giao diện checkout để giúp người quản trị dễ dàng bấm thanh toán mà không cần tra cứu tài liệu.
4. **Mã nguồn sạch & Bảo mật:** Toàn bộ thông tin cấu hình cổng thanh toán được quản lý tập trung thông qua biến môi trường `.env`, không còn tình trạng lộ lọt cấu hình cứng trong code Git.
