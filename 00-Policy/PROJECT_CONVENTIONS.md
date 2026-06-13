# Project Conventions

Tài liệu này quy định các quy ước chung trong dự án liên quan đến cấu trúc thư mục, đặt tên biến, tích hợp API và quản lý cấu hình.

---

## 1. Cấu Trúc Dự Án (Project Structure Conventions)

Dự án được tổ chức theo mô hình AI-Driven Development nhằm phân tách rõ ràng trách nhiệm của từng thư mục:

* `00-Policy/`: Chứa tất cả tài liệu quy định và chính sách hoạt động của AI và dự án.
* `01-Planning/`: Chứa các kế hoạch dự án, sprint backlog, phân chia công việc.
* `02-Requirement/`: Chứa các tài liệu đặc tả yêu cầu người dùng (SRS) và các tài liệu liên quan.
* `03-Design/`: Chứa thiết kế hệ thống (SDS), sơ đồ thực thể (ERD), API contracts, và mockup UI.
* `04-Implement/`: Chứa lịch sử thực thi, bao gồm change logs và các báo cáo triển khai của AI.
* `05-Development/`: Thư mục chính chứa mã nguồn thực tế của backend, frontend, database, và script.
* `06-Testing/`: Tổ chức các tài liệu kiểm thử, kịch bản test case, và báo cáo kiểm thử.
* `07-Reports/`: Lưu trữ các báo cáo định kỳ tuần/sprint và tổng kết.
* `08-Document-References/`: Lưu tài liệu tham khảo, tài liệu tích hợp (ví dụ: VNPay, Spring Security).

---

## 2. Quản Lý Cấu Hình & Môi Trường (Environment Management)

* **Không được phép** hardcode thông tin nhạy cảm (như mật khẩu DB, API Key, Token Secret) vào trong code.
* Mọi cấu hình phải thông qua tệp biến môi trường `.env`.
* Cần duy trì tệp mẫu `.env.example` chứa các cấu hình không nhạy cảm làm mẫu cho các lập trình viên khác.
* Backend sử dụng biến môi trường thông qua tệp `application.properties` với cú pháp `${ENV_VAR_NAME:default_value}`.
* Frontend sử dụng Vite nạp biến môi trường qua `import.meta.env.VITE_VARIABLE_NAME`.

---

## 3. Quy Ước API (API Integration Conventions)

* Tất cả các API do Backend cung cấp phải bắt đầu bằng tiền tố `/api`.
* Sử dụng chuẩn RESTful API:
  - `GET /api/resource` - Lấy danh sách
  - `GET /api/resource/{id}` - Lấy chi tiết
  - `POST /api/resource` - Tạo mới
  - `PUT /api/resource/{id}` - Cập nhật toàn bộ hoặc thay thế
  - `PATCH /api/resource/{id}` - Cập nhật một phần
  - `DELETE /api/resource/{id}` - Xóa tài nguyên
* Trạng thái phản hồi (HTTP Status Codes):
  - `200 OK` cho các truy vấn thành công.
  - `210 Created` hoặc `201 Created` cho tạo mới thành công.
  - `400 Bad Request` cho dữ liệu đầu vào không hợp lệ.
  - `401 Unauthorized` cho thiếu hoặc sai JWT Token.
  - `403 Forbidden` cho trường hợp không đủ quyền (Role).
  - `404 Not Found` cho tài nguyên không tồn tại.
  - `500 Internal Server Error` cho lỗi logic hệ thống phía server.
