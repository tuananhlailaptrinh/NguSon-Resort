# IMPLEMENTATION GUIDE (HƯỚNG DẪN THỰC THI & LẬP TRÌNH)

Tài liệu này hướng dẫn cách thức triển khai mã nguồn, cập nhật cơ sở dữ liệu và lưu trữ các báo cáo sau khi hoàn thành task.

---

## 1. Lưu Trữ Báo Cáo Triển Khai (Implementation Reports)

Sau khi hoàn thành bất kỳ Use Case nào hoặc thực hiện các chỉnh sửa lớn, AI hoặc Dev phải tạo một báo cáo định dạng Markdown trong thư mục tương ứng:
* **Tính năng mới / Sửa đổi mã nguồn:** Lưu tại `04-Implement/IMPLEMENTATION_REPORTS/`.
* **Thay đổi cơ sở dữ liệu:** Lưu tại `04-Implement/DATABASE_MIGRATION_REPORTS/`.
* **Tái cấu trúc / Refactor:** Lưu tại `04-Implement/REFACTOR_REPORTS/`.

Mỗi báo cáo phải có các phần:
- Mô tả thay đổi (What was changed)
- Lý do thay đổi (Why it was changed)
- Danh sách file thêm/sửa/xóa (Files moved/removed/added)
- Rủi ro và giải pháp (Risks & Mitigations)
- Đề xuất tiếp theo (Recommended next steps)

---

## 2. Nhật Ký Thay Đổi (Changelog)

Cập nhật tệp tin nhật ký thay đổi trong thư mục `04-Implement/CHANGE_LOGS/` để theo dõi lịch sử phát triển của dự án theo từng Sprint hoặc phiên bản.

---

## 3. Mẫu Quy Trình (AI Workflow)

Mỗi khi nhận task mới, AI Agent cần:
1. Đọc kỹ các tài liệu Quy định (`00-Policy/`), Yêu cầu (`02-Requirement/`), Thiết kế (`03-Design/`).
2. Viết mã nguồn vào `05-Development/`.
3. Cập nhật các Test Case trong `06-Testing/`.
4. Chạy kiểm thử tự động ở local để xác minh.
5. Viết báo cáo lưu tại `04-Implement/` và cập nhật Changelog.
