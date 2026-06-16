# TEST PLAN - NGŨ SƠN RESORT & SPA

Tài liệu này xác định kế hoạch và phạm vi kiểm thử cho hệ thống quản lý Resort & Spa Ngũ Sơn.

## 1. Mục Tiêu Kiểm Thử
Đảm bảo tất cả các chức năng hoạt động đúng nghiệp vụ đặc tả trong tài liệu Requirements, không phát sinh lỗi bảo mật, không lệch múi giờ hay rò rỉ dữ liệu nhạy cảm của khách hàng.

## 2. Các Mức Độ Kiểm Thử (Testing Levels)
* **Unit Tests (Kiểm thử đơn vị):**
  - Viết và chạy bằng JUnit 5 đối với Backend Java.
  - Sử dụng Jest hoặc Vitest (nếu có) đối với Frontend.
  - Tập trung kiểm thử các nghiệp vụ tính toán tài chính, logic cập nhật trạng thái trong Service.
* **Integration Tests (Kiểm thử tích hợp):**
  - Tích hợp giữa các API Controller và CSDL sử dụng H2 DB hoặc Testcontainers SQL Server.
  - Kiểm thử thanh toán VNPay callback, luồng gửi mail tự động qua SendGrid.
* **Security Tests (Kiểm thử bảo mật):**
  - Kiểm tra các endpoint yêu cầu xác thực JWT.
  - Đảm bảo dữ liệu nhạy cảm được băm hoặc mã hóa AES-256 đúng cách trước khi ghi DB.
* **UAT (User Acceptance Testing):**
  - Kịch bản UAT mô phỏng thực tế cho các vai trò như Lễ tân (Receptionist), Khách hàng (Guest), Chuyên gia trị liệu (Specialist) và Quản trị viên (Admin).

## 3. Quy Trình Thực Hiện
1. Thiết kế và viết tài liệu các Test Case dưới thư mục `06-Testing/TEST_CASES/`.
2. Lập trình tính năng kèm theo viết unit test tự động.
3. Chạy toàn bộ các bài test ở local trước khi đẩy PR.
4. Ghi nhận kết quả kiểm thử vào báo cáo test lưu tại `06-Testing/TEST_REPORTS/`.
