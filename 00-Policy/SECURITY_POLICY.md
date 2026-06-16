# SECURITY & DATA PROTECTION POLICY (CHÍNH SÁCH BẢO MẬT & BẢO VỆ DỮ LIỆU)

Tài liệu này quy định các quy tắc bảo mật bắt buộc đối với mã nguồn, dữ liệu người dùng và các thông tin nhạy cảm khác trong dự án.

---

## 1. Không Lưu Trữ Thông Tin Nhạy Cảm Trực Tiếp (No Hardcoded Secrets)

* **Nguyên tắc:** Tuyệt đối không viết trực tiếp mật khẩu, khóa API, token, hay database credentials vào mã nguồn hoặc tài liệu markdown công khai.
* **Giải pháp:** Sử dụng các biến môi trường trong file `.env` cục bộ. File `.env` thực tế phải được thêm vào `.gitignore` để tránh đẩy lên Git. Hãy sử dụng file `.env.example` để hướng dẫn cấu hình.

---

## 2. Mã Hóa Dữ Liệu Nhạy Cảm (Sensitive Data Encryption)

Các thông tin nhạy cảm của khách hàng phải được mã hóa trước khi lưu trữ xuống cơ sở dữ liệu SQL Server:
* **Hồ sơ sức khỏe & Trị liệu:** Cột `physical_condition_encrypted` (hoặc tương đương) phải được mã hóa AES-256 ở lớp nghiệp vụ (Service) trước khi lưu.
* **Giấy tờ tùy thân:** CCCD/Hộ chiếu trong cột `id_passport_encrypted` phải được mã hóa tương tự.
* **Thông tin mật khẩu:** Tuyệt đối không lưu mật khẩu ở dạng văn bản thuần (plaintext). Bắt buộc sử dụng thuật toán mã hóa một chiều an toàn như BCrypt để băm mật khẩu trước khi lưu.

---

## 3. Xác Thực & Phân Quyền API (API Authentication & Authorization)

* **Xác thực:** Các API thao tác dữ liệu phải yêu cầu JWT Token hợp lệ (trừ các API công khai đã được phê duyệt).
* **Phân quyền tại Backend:** Việc phân quyền phải được thực hiện triệt để tại backend sử dụng các annotation như `@PreAuthorize` hoặc cấu hình trong Spring Security. Không được chỉ ẩn nút hiển thị ở frontend.
* **Quyền hạn tối thiểu:** Người dùng chỉ có quyền truy cập các thông tin cần thiết phục vụ cho vị trí của họ (ví dụ: Đầu bếp chỉ được xem dị ứng, không được xem hồ sơ bệnh án chi tiết của khách hàng).
