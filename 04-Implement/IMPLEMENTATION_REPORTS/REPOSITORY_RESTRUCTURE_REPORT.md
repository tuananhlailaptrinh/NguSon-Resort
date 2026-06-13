# Repository Restructure Report

Tài liệu này ghi nhận quá trình tái cấu trúc toàn bộ kho lưu trữ (Repository) của dự án Ngu Son Resort & Spa theo mô hình AI-Driven Development chuyên nghiệp.

---

## 1. Các Thay Đổi Đã Thực Hiện (What was changed)
- Reorganize dự án theo cấu trúc 9 thư mục phân chia rõ ràng trách nhiệm từ `00-Policy` đến `08-Document-References`.
- Di chuyển toàn bộ mã nguồn của cả hai dự án Backend (Spring Boot) và Frontend (React Vite) vào thư mục `05-Development/backend` và `05-Development/frontend`.
- Cập nhật các tệp script chạy cục bộ (`run.bat`, `run-project.bat`, `run-vnpay-clean-test.bat`) để phản ánh đường dẫn thư mục mới, đảm bảo các server khởi chạy bình thường mà không bị gián đoạn.
- Tạo mới các tài liệu hướng dẫn và chính sách gồm `PROJECT_PLAN.md` tại `01-Planning/`, `README.md` tại `02-Requirement/`, `README.md` tại `03-Design/`, và `IMPLEMENTATION_GUIDE.md` tại `04-Implement/`.

---

## 2. Đường Dẫn Files Sau Di Chuyển (Files Moved Summary)

| Tên File/Thư mục gốc | Thư mục Đích Mới |
|---|---|
| `/Backend` | `/05-Development/backend` |
| `/frontend` | `/05-Development/frontend` |
| `/docs/DE_BAI_MODULE/*.md` | `/02-Requirement` |
| `/docs/SRS/*.md` | `/02-Requirement` |
| `/docs/SDS/*.md` | `/03-Design` |
| `/03_Implement/*.md` | `/03-Design` |
| `/docs/Test_Cases/*.md` | `/06-Testing/TEST_CASES` |
| `/docs/reports/*.md` | `/07-Reports` |
| `/BAO_CAO_CLEAN_CONFIG.md` | `/07-Reports` |
| `/PAYMENT_DATABASE_REFACTOR_REPORT.md` | `/07-Reports` |
| `/docs/Template/*` | `/08-Document-References/Templates` |
| `/docs/TaiLieu/*` | `/08-Document-References/Templates` |
| `/TaiLieu/*` | `/08-Document-References/Templates` |
| `/TLieu_VNPAY/*` | `/08-Document-References/References` |
| `/docs/DE_BAI_MODULE/*.pdf` | `/08-Document-References/References` |

---

## 3. Rủi Ro & Khuyến Nghị Tiếp Theo (Risks & Next Steps)
- **Rủi ro khóa file trên Windows:** Do các trình biên dịch (Language Server) và Editor giữ các handle đến thư mục cũ, một số thư mục trống ở gốc (`/Backend`, `/frontend`) vẫn tạm thời tồn tại ở chế độ chỉ đọc. Đã dọn dẹp sạch toàn bộ mã nguồn bên trong các thư mục này. Khuyến nghị khởi động lại máy hoặc tắt trình soạn thảo để xóa triệt để thư mục trống.
- **Khuyến nghị biên dịch:** Luôn sử dụng JDK 21 để biên dịch và chạy Backend nhằm tránh lỗi không tương thích phiên bản của thư viện Lombok trên Java 23/24.
