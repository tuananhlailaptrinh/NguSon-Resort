# ENVIRONMENT MIGRATION REPORT

## 1. What was changed
Loại bỏ hoàn toàn các cấu hình hardcode của các bên thứ ba (Google Calendar, SendGrid, database credentials, API URLs) khỏi mã nguồn. Chuyển sang đọc các biến môi trường thông qua placeholders.

## 2. Why it was changed
Cấu hình cũ lưu plaintext access token của Google Calendar và các thông tin nhạy cảm khác trong code, gây nguy cơ rò rỉ bảo mật lớn.

## 3. Files updated
* **Backend Properties:** Cập nhật `/05-Development/backend/src/main/resources/application.properties` sử dụng cú pháp `${ENV_VAR:default_value}`.
* **Frontend HTTP Client:** Cập nhật `/05-Development/frontend/src/api/axiosClient.js` để đọc `import.meta.env.VITE_API_URL`.
* **Cấu hình mẫu:** Tạo tệp tin `/.env.example` ở root làm tài liệu hướng dẫn.

## 4. Risks & Mitigations
* **Rủi ro:** Dự án bị lỗi runtime do thiếu cấu hình biến môi trường khi chạy.
* **Giải pháp:** Cung cấp file `.env.example` đầy đủ và hướng dẫn copy thành `.env` trước khi khởi chạy ứng dụng.
