# Repository Cleanup Report

Tài liệu này ghi nhận quá trình dọn dẹp các tệp tin thừa, thư mục trùng lặp, và các tài liệu lỗi thời trong dự án Ngu Son Resort & Spa.

---

## 1. Các Thư Mục & Tệp Tin Đã Xóa/Dọn Dẹp (Files/Folders Cleaned)

- **Dọn dẹp mã nguồn cũ ở thư mục gốc:**
  - Giải phóng toàn bộ mã nguồn bên trong `/Backend` và `/frontend` gốc để chuyển vào `05-Development/`. Các thư mục này hiện tại chỉ còn là các thư mục rỗng và sẽ tự động biến mất khi hệ thống được khởi động lại hoặc khi IDE được đóng lại để nhả lock.
- **Xóa bỏ các tệp tin tài liệu trùng lặp:**
  - Xóa bỏ các thư mục trùng lặp `/docs/DE_BAI_MODULE`, `/docs/SRS`, `/docs/SDS`, `/docs/Template`, `/docs/TaiLieu`, `/docs/Test_Cases`, `/docs/reports`, `/TaiLieu` (root), và `/TLieu_VNPAY` (root) sau khi toàn bộ nội dung đã được phân loại và copy sang các thư mục có trách nhiệm mới tương ứng:
    - Yêu cầu chức năng: `/02-Requirement/`
    - Bản vẽ thiết kế: `/03-Design/`
    - Tài liệu tham khảo/Biểu mẫu: `/08-Document-References/`
    - Tài liệu kiểm thử: `/06-Testing/TEST_CASES/`
    - Báo cáo tiến độ: `/07-Reports/`

---

## 2. Kế Hoạch Xóa Bỏ Hoàn Toàn (Pending Deletion)
Các thư mục rỗng sau đang bị khóa bởi trình biên dịch (Language Server) hoặc terminal IDE:
- `/Backend` (empty)
- `/frontend` (empty)

Các thư mục này không ảnh hưởng đến quá trình build hay vận hành vì không chứa file mã nguồn nào, và sẽ được dọn dẹp hoàn toàn sau khi giải phóng lock hệ thống.

---

## 3. Khuyến Nghị
- Cần tuân thủ quy tắc AI Rules (`00-Policy/AI_RULES.md`) không tạo các thư mục hoặc file tạm bợ ở gốc dự án. Mọi file nháp, test script phải được lưu tại thư mục `/04-Implement/AI_TASKS` hoặc các vị trí quy chuẩn.
