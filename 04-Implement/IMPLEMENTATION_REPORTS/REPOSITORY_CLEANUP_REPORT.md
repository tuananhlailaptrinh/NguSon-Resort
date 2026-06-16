# REPOSITORY CLEANUP REPORT

## 1. What was changed
Dọn dẹp các thư mục trống, tệp tin tạm và tệp trùng lặp sau khi chuyển giao cấu trúc mới.

## 2. Why it was changed
Giữ cho repository sạch sẽ, giảm dung lượng và tránh sự nhầm lẫn giữa các phiên bản tài liệu.

## 3. Files/Folders removed
* **Thư mục cũ trống hoặc trùng lặp:** `Backend/`, `DE_BAI_MODULE/`, `Docs/`, `Quy_tac_AI_Test/`, `SDS/`, `SQL_DB_RESORT_SPA/`, `SRS/`, `TaiLieu/`.
* **Tệp tin tạm thời:** `grep.exe.stackdump`, `hello.txt` ở root.
* **Mã biên dịch dư thừa:** Loại bỏ thư mục compiled class files `Backend/target/` khỏi Git tracking.

## 4. Risks & Mitigations
* **Rủi ro:** Các file tạm có thể được sinh lại khi chạy build.
* **Giải pháp:** Cập nhật file `.gitignore` để tự động bỏ qua các thư mục như `/target/`, `node_modules/`, `dist/`.
