# GIT WORKFLOW & COMMIT GUIDELINES (QUY TRÌNH GIT VÀ PHÊ DUYỆT)

Tài liệu này quy định quy trình sử dụng Git, đặt tên nhánh và định dạng commit message trong dự án.

---

## 1. Quy Tắc Đặt Tên Nhánh (Branch Naming)

Mỗi nhánh mới được tạo ra từ `develop` để thực hiện một Use Case (UC) hoặc sửa lỗi phải tuân theo cú pháp:
* **Feature branch:** `feature/[UC-ID]-[tên-chức-năng-ngắn-gọn]`
  - *Ví dụ:* `feature/UC03-payment-invoice`, `feature/module3`
* **Bugfix branch:** `fix/[UC-ID]-[lỗi-cần-sửa]`
  - *Ví dụ:* `fix/UC02-booking-status`
* **Chore branch:** `chore/[nhiệm-vụ-khác]`
  - *Ví dụ:* `chore/update-readme`

---

## 2. Định Dạng Commit Message (Commit Message Convention)

Commit message cần viết ngắn gọn bằng tiếng Anh hoặc tiếng Việt rõ nghĩa và tuân thủ quy tắc sau:
```text
[type]([scope]): [mô tả ngắn bằng chữ thường]
```

**Các kiểu commit (`type`):**
* `feat`: Thêm chức năng mới.
* `fix`: Sửa lỗi.
* `docs`: Cập nhật tài liệu (markdown, java doc...).
* `style`: Chỉnh sửa định dạng code (khoảng trắng, format, không đổi logic).
* `refactor`: Cơ cấu lại mã nguồn (không thêm tính năng hay sửa lỗi).
* `test`: Thêm hoặc chỉnh sửa các test cases.
* `chore`: Các công việc bảo trì, cập nhật thư viện, đổi cấu hình build.

**Ví dụ:**
```text
feat(payment): implement cash payment settlement
fix(booking): prevent duplicate confirmed booking
test(pay): add VNPay invalid hash case
docs(test): add UC03 payment testcase
```

---

## 3. Quy Trình Tạo Pull Request (PR Pipeline)

Trước khi merge mã nguồn vào nhánh `develop`, PR phải vượt qua các bước kiểm duyệt sau:
1. **Mô tả đầy đủ:** Mô tả rõ chức năng đã làm, danh sách các file thay đổi, API hoặc Database thay đổi (nếu có).
2. **Bằng chứng Kiểm thử (Test Evidence):** Ghi rõ lệnh test đã chạy và kết quả test. Đính kèm screenshot nếu có sửa đổi giao diện (UI).
3. **Phê duyệt (Approval):** Phải có ít nhất 1 thành viên hoặc AI trợ lý phê duyệt chéo.
