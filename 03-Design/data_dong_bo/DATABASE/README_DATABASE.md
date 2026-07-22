# HƯỚNG DẪN ĐỒNG BỘ DATABASE DỰ ÁN RESORT & SPA (ResortSpaDB)

Tất cả các bản tạo bảng (Schema), dữ liệu mẫu (Seed Data) và các bản cập nhật Module (Voucher, Ca trực, Kho hàng, Dịch vụ phát sinh, Khách đi cùng,...) đã được **TỔNG HỢP VÀ HỢP NHẤT HOÀN CHỈNH** vào một file SQL duy nhất:

📌 **Đường dẫn file Master SQL chuẩn**:
`03-Design/database/ResortSpaDB_Master.sql`

---

## 🛠️ Hướng dẫn các thành viên nhóm chạy đồng bộ:

### Bước 1: Mở SQL Server Management Studio (SSMS)
- Kết nối tới SQL Server Server Name trên máy cá nhân.

### Bước 2: Mở và chạy file Master SQL
- File -> Open -> File: Mở file `03-Design/database/ResortSpaDB_Master.sql`.
- Nhấn **Execute (F5)**.

File SQL đã được thiết kế **tự động và khép kín** (Idempotent):
1. Tự động kiểm tra và khởi tạo Database `ResortSpaDB`.
2. Tự động dọn dẹp các bảng cũ và tạo mới toàn bộ 31+ bảng đầy đủ quan hệ Foreign Key.
3. Tự động chèn dữ liệu mẫu tiếng Việt chuẩn UTF-8 (`N'...'`):
   - Danh sách tài khoản mẫu (Admin, Manager, Receptionist, Therapist, Chef, Staff, Customer). Mật khẩu mặc định tất cả tài khoản: `123456`.
   - Danh sách Hạng phòng / Villa (`#S101`, `#V101`, `#P101`, `#F101`, `#NS101`).
   - Danh sách Gói dưỡng sinh / Spa / Thực đơn nhà hàng / Mã giảm giá Voucher / Kho hàng / Ca trực.
