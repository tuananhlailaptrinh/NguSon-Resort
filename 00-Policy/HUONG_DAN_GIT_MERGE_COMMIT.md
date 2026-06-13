# HƯỚNG DẪN QUY TRÌNH COMMIT, PUSH VÀ MERGE CODE TRÊN GITLAB

Tài liệu này hướng dẫn chi tiết các bước chuẩn hóa để thực hiện việc Commit, Push mã nguồn từ máy cá nhân (Local) lên GitLab, cách gộp nhánh (Merge) cục bộ và cách tạo/duyệt Merge Request trực tiếp trên giao diện GitLab Web.

---

## PHẦN 1: QUY TRÌNH COMMIT & PUSH CODE LÊN GITLAB (TỪ LOCAL)

Khi bạn hoàn thành một tính năng hoặc sửa xong một lỗi, hãy tuân theo quy trình 4 bước tiêu chuẩn dưới đây:

### Bước 1: Kiểm tra trạng thái các file thay đổi
Trước khi add bất kỳ file nào, bạn cần kiểm tra danh sách các file đã chỉnh sửa hoặc tạo mới để tránh add nhầm các file rác (như file log, file cấu hình `.env`, thư mục `node_modules` hay thư mục build `target/`).
```bash
git status
```
> [!IMPORTANT]
> Nếu thấy có các file bí mật (như `.env` chứa mật khẩu/API key) xuất hiện trong mục "Untracked files", hãy thêm chúng vào file `.gitignore` ngay lập tức trước khi tiếp tục.

### Bước 2: Đưa các file muốn commit vào khu vực chờ (Staging Area)
* **Để add toàn bộ thay đổi hợp lệ:**
  ```bash
  git add .
  ```
* **Để add từng file cụ thể (Khuyên dùng để kiểm soát tốt hơn):**
  ```bash
  git add đường_dẫn_đến_file
  # Ví dụ:
  git add frontend/src/pages/Payment.jsx
  ```

### Bước 3: Ghi nhận thay đổi bằng lệnh Commit
Tạo một commit chứa thông điệp (commit message) mô tả ngắn gọn nhưng rõ ràng về nội dung bạn đã thay đổi. Sử dụng tiếng Anh hoặc tiếng Việt không dấu theo quy ước của team.
```bash
git commit -m "Mô tả ngắn gọn về thay đổi của bạn"
# Ví dụ:
git commit -m "Fix vnpay signature and update security config for return URL"
```

### Bước 4: Push commit lên nhánh tương ứng trên GitLab
Đẩy mã nguồn từ máy cá nhân lên nhánh từ xa (Remote Branch) trên GitLab.
```bash
git push origin <tên_nhánh>
# Ví dụ đẩy lên nhánh feature/module5:
git push origin feature/module5
```

---

## PHẦN 2: QUY TRÌNH MERGE CODE CỤ CỤC BỘ (LOCAL MERGE) KHI CÓ XUNG ĐỘT (CONFLICT)

Khi muốn gộp code từ nhánh này sang nhánh khác (ví dụ: gộp các sửa lỗi từ `feature/module1` vào nhánh làm việc chính `feature/module5`), hãy làm theo các bước sau:

### Bước 1: Di chuyển về nhánh đích và cập nhật code mới nhất
```bash
git checkout feature/module5
git pull origin feature/module5
```

### Bước 2: Thực hiện lệnh Merge nhánh nguồn vào nhánh đích
```bash
git merge feature/module1
```

### Bước 3: Giải quyết xung đột (Conflict) - Nếu có
Nếu Git báo có xung đột (Conflict) giữa hai nhánh, quá trình merge sẽ tạm dừng. Bạn cần mở các file bị báo đỏ conflict lên để xử lý:
1. Tìm các vùng chứa dấu hiệu conflict dạng:
   ```text
   <<<<<<< HEAD
   Mã nguồn hiện tại trên nhánh đích (feature/module5)
   =======
   Mã nguồn mới của nhánh nguồn (feature/module1)
   >>>>>>> feature/module1
   ```
2. Thảo luận với thành viên trong team để chọn giữ lại đoạn mã nào đúng nhất (hoặc kết hợp cả hai), sau đó xóa các dòng ký tự đánh dấu `<<<<<<<`, `=======`, và `>>>>>>>`.
3. Lưu các file đã sửa lại.

### Bước 4: Hoàn tất quá trình Merge
Sau khi giải quyết xong conflict của toàn bộ các file:
```bash
# 1. Đưa các file đã sửa conflict vào Staging area
git add .

# 2. Tạo commit kết thúc merge (Git sẽ tự động sinh nội dung commit merge nếu bạn không truyền -m)
git commit -m "Merge branch 'feature/module1' into feature/module5 và giải quyết conflict"

# 3. Đẩy code đã gộp lên GitLab
git push origin feature/module5
```

---

## PHẦN 3: QUY TRÌNH TẠO VÀ MERGE CODE TRỰC TUYẾN TRÊN WEB GITLAB (MERGE REQUEST)

Để gộp code vào các nhánh quan trọng (như `main`, `master`, hoặc `develop`) mà không làm hỏng code chung của dự án, team cần sử dụng tính năng **Merge Request (MR)** trên GitLab Web.

### Bước 1: Tạo Merge Request (MR)
1. Truy cập vào trang dự án trên GitLab: [https://gitlab.com/manhnc2/su26-swp391-se2023-g3](https://gitlab.com/manhnc2/su26-swp391-se2023-g3).
2. Khi bạn vừa push một nhánh mới lên, GitLab sẽ hiển thị nút bấm nổi bật **"Create merge request"** ở đầu trang. Hãy click vào đó.
3. Nếu không thấy nút trên, vào thanh menu bên trái -> chọn **Merge requests** -> click nút **"New merge request"**.
4. Chọn **Source branch** (nhánh chứa code mới của bạn, ví dụ `feature/module5`) và **Target branch** (nhánh muốn gộp vào, ví dụ `develop` hoặc `main`). Click **Compare branches and continue**.

### Bước 2: Cấu hình thông tin Merge Request
Điền đầy đủ các thông tin để người duyệt code (Reviewer) nắm bắt được tình hình:
* **Title:** Tiêu đề ngắn gọn mô tả thay đổi (ví dụ: `Draft: Tích hợp cổng thanh toán VNPay`).
* **Description:** Mô tả chi tiết những gì đã làm, các file ảnh hưởng và hướng dẫn test.
* **Assignee:** Chọn chính bạn (người chịu trách nhiệm code nhánh này).
* **Reviewers:** Chỉ định Tech Lead hoặc các thành viên khác trong team vào duyệt code.
* **Merge options:** 
  * Nên tích chọn **"Squash commits when merge request is accepted"** để gộp tất cả các commit vụn vặt của bạn thành 1 commit duy nhất khi vào nhánh chính, giúp lịch sử Git gọn gàng hơn.
  * Nên tích chọn **"Delete source branch when merge request is accepted"** để tự động xóa nhánh tính năng sau khi đã merge thành công, tránh rác repository.

Click **Create merge request**.

### Bước 3: Code Review & Thảo luận
* Người được chỉ định làm **Reviewer** sẽ vào tab **Changes** để xem sự khác biệt của code mới so với code cũ.
* Reviewer có thể để lại comment trực tiếp tại từng dòng code để yêu cầu chỉnh sửa hoặc giải trình.
* Tác giả code sẽ thực hiện chỉnh sửa trực tiếp dưới máy local, commit và push lên lại nhánh cũ. GitLab sẽ tự động cập nhật các thay đổi mới vào Merge Request hiện tại mà không cần tạo MR mới.

### Bước 4: Phê duyệt (Approve) và Gộp code (Merge)
1. Khi Reviewer đồng ý với code mới, họ sẽ bấm nút **Approve**.
2. Người có quyền Merge (thường là Project Owner hoặc Tech Lead) sẽ bấm nút **Merge**.
3. Code chính thức được gộp vào nhánh đích. Nhánh nguồn sẽ tự động được xóa đi nếu bạn đã chọn cấu hình xóa nhánh ở Bước 2.
