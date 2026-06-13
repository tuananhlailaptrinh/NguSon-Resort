# AI Implementation Guide (Hướng Dẫn Triển Khai Cho AI)

Tài liệu này hướng dẫn cách AI và các lập trình viên thực hiện công việc phát triển tính năng mới, sửa lỗi, và cấu trúc hóa báo cáo trong thư mục `04-Implement/`.

---

## 1. Quy Trình Triển Khai Chuẩn (Standard Workflow)

### Bước 1: Nghiên Cứu & Đọc Tài Liệu
* Trước khi viết bất kỳ dòng code nào, AI **phải** đọc toàn bộ tài liệu quy chuẩn tại `00-Policy/`, thiết kế tại `03-Design/`, và yêu cầu tại `02-Requirement/`.

### Bước 2: Thiết Lập Kế Hoạch (Task Checklist)
* Tạo danh sách công việc cần làm chi tiết (checklists) và theo dõi tiến độ công việc.

### Bước 3: Phát Triển & Thay Đổi Mã Nguồn
* Phát triển các thành phần trong `05-Development/` (Backend, Frontend, Database).
* Nếu có thay đổi database, bắt buộc phải viết mã migration và tài liệu báo cáo tương ứng.

### Bước 4: Kiểm Thử
* Chạy tất cả các unit tests và integration tests liên quan trong `06-Testing/` để đảm bảo không xảy ra lỗi hồi quy (regressions).

### Bước 5: Báo Cáo & Cập Nhật Lịch Sử
* Cập nhật nhật ký thay đổi tại `04-Implement/CHANGE_LOGS/`.
* Tạo báo cáo triển khai tại `04-Implement/IMPLEMENTATION_REPORTS/`.

---

## 2. Quy Định Về File Báo Cáo

Tất cả các báo cáo triển khai tương lai của AI phải được lưu đúng vị trí quy định:

* **Báo cáo tính năng/sửa lỗi chung:** Lưu vào `04-Implement/IMPLEMENTATION_REPORTS/` dưới dạng `<DATE>_<ISSUE_ID>_<SHORT_NAME>_REPORT.md`.
* **Báo cáo thay đổi cơ sở dữ liệu:** Lưu vào `04-Implement/DATABASE_MIGRATION_REPORTS/` dưới dạng `<DATE>_MIGRATION_<TABLE_NAME>_REPORT.md`.
* **Báo cáo tái cấu trúc code:** Lưu vào `04-Implement/REFACTOR_REPORTS/` dưới dạng `<DATE>_REFACTOR_<COMP_NAME>_REPORT.md`.
