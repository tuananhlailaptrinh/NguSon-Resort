# REPOSITORY RESTRUCTURE REPORT

## 1. What was changed
Tái cấu trúc lại toàn bộ thư mục gốc của dự án để tuân thủ mô hình AI-Driven Development.

## 2. Why it was changed
Cấu trúc cũ phân bổ lộn xộn các tài liệu yêu cầu, thiết kế và mã nguồn ở nhiều cấp độ khác nhau. Việc tái cấu trúc giúp chuẩn hóa quy trình phát triển, phân chia rõ rệt các vai trò và nâng cao khả năng cộng tác với AI.

## 3. Files moved
* **Mã nguồn Backend:** Từ `/Backend` sang `/05-Development/backend`.
* **Mã nguồn Frontend:** Từ root (`/src`, `/public`, `/package.json`, `/vite.config.js`,...) sang `/05-Development/frontend`.
* **Database SQL Scripts:** Từ `/SQL_DB_RESORT_SPA` sang `/05-Development/database`.
* **Tài liệu đặc tả (SRS):** Từ `/SRS` và `/DE_BAI_MODULE` sang `/02-Requirement`.
* **Tài liệu thiết kế (SDS):** Từ `/SDS` sang `/03-Design`.
* **Quy tắc & Hướng dẫn kiểm thử:** Từ `/Quy_tac_AI_Test` sang `/00-Policy` và `/06-Testing`.
* **Tài liệu mẫu & Tham khảo:** Từ `/TaiLieu` và `/Docs` sang `/08-Document-References`.

## 4. Risks & Mitigations
* **Rủi ro:** Sai lệch đường dẫn tương đối khi build/deploy hoặc cấu hình IDE.
* **Giải pháp:** Cập nhật lại cấu hình `.env` cho frontend và backend, đồng thời hướng dẫn các thành viên cập nhật lại thư mục làm việc trong IDE.

## 5. Recommended next steps
* Cấu hình lại các IDE (như IntelliJ hoặc VSCode) trỏ đúng thư mục backend và frontend mới để không bị lỗi import dự án.
