# Environment Migration Report

Tài liệu này báo cáo chi tiết về việc chuẩn hóa cấu hình biến môi trường của dự án Ngu Son Resort & Spa.

---

## 1. Các Thay Đổi Thực Hiện (What was changed)
- Di chuyển các giá trị cấu hình cứng (hardcoded configurations) liên quan đến VNPay Sandbox trong tệp `application.properties` của Backend sang sử dụng biến môi trường:
  - `payment.vnpay.pay-url` -> `${VNP_PAY_URL:https://sandbox.vnpayment.vn/paymentv2/vpcpay.html}`
  - `payment.vnpay.return-url` -> `${VNP_RETURN_URL:http://localhost:5173/payment-result}`
  - `payment.vnpay.tmn-code` -> `${VNP_TMN_CODE:12YK9LVK}`
  - `payment.vnpay.hash-secret` -> `${VNP_HASH_SECRET:3ZAHQSNZONCKAGFBCH7B1UX1LAVIWXH9}`
- Đồng bộ hóa các biến cấu hình này vào tệp `.env.example` ở thư mục gốc để đảm bảo môi trường phát triển cục bộ và môi trường production đều có thể cấu hình động một cách an toàn.

---

## 2. Danh Sách Biến Môi Trường Được Chuẩn Hóa
Các biến môi trường hiện tại được quản lý tập trung gồm:

| Tên Biến | Mô tả | Giá trị Mẫu / Mặc định |
|---|---|---|
| `DB_URL` | Đường dẫn kết nối SQL Server | `jdbc:sqlserver://localhost:1433;databaseName=ResortSpaDB;...` |
| `DB_USERNAME` | Tài khoản cơ sở dữ liệu | `sa` |
| `DB_PASSWORD` | Mật khẩu cơ sở dữ liệu | `your_password_here` |
| `JWT_SECRET` | Mã bí mật dùng để mã hóa/giải mã JWT token | `your_jwt_secret_key...` |
| `AES_SECRET_KEY` | Khóa mã hóa thông tin sức khỏe nhạy cảm | `your_aes_secret_key_32_chars` |
| `MAIL_USERNAME` | Gmail gửi OTP | `your_gmail_here` |
| `MAIL_PASSWORD` | Mật khẩu ứng dụng Gmail | `your_gmail_app_password_here` |
| `VNP_PAY_URL` | Cổng thanh toán VNPay Sandbox | `https://sandbox.vnpayment.vn/paymentv2/vpcpay.html` |
| `VNP_RETURN_URL` | URL Frontend nhận kết quả giao dịch VNPay | `http://localhost:5173/payment-result` |
| `VNP_TMN_CODE` | Mã website của merchant đăng ký với VNPay | `12YK9LVK` |
| `VNP_HASH_SECRET` | Chuỗi bí mật tạo mã băm kiểm định signature | `3ZAHQSNZONCKAGFBCH7B1UX1LAVIWXH9` |

---

## 3. Khuyến Nghị Tiếp Theo
- Tất cả các lập trình viên khi bắt đầu phát triển cần copy tệp `.env.example` thành `.env` ở thư mục gốc và cấu hình các giá trị thực tế của cơ sở dữ liệu cục bộ.
- Tuyệt đối không được commit tệp `.env` lên Git để tránh rò rỉ thông tin bảo mật.
