# DATABASE MIGRATION REPORT – SHIFT ROSTER SCHEDULING SYSTEM

## 1. Tổng quan Migration
Tài liệu này ghi nhận các thay đổi cấu trúc Database (DDL & DML) cần thiết để triển khai tính năng **Phân ca trực tự động kết hợp Nguyện vọng nhân sự (Hybrid Intelligent Roster)**.

*   **Mã số Migration:** DB-MIG-ROSTER-001
*   **Ngày thực hiện:** 2026-07-18
*   **Người thực hiện:** Anh Tuan
*   **Database Target:** `ResortSpaDB` (SQL Server)

---

## 2. Chi tiết các thay đổi cấu trúc (DDL)

### A. Cập nhật bảng `shifts`
Thêm cột ngày trực `work_date` để lưu ngày làm việc thực tế cho từng ca trực của nhân viên.
```sql
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('dbo.shifts') AND name = 'work_date')
BEGIN
    ALTER TABLE dbo.shifts ADD work_date NVARCHAR(50) NULL;
END
```

### B. Tạo mới bảng `shift_preferences`
Bảng lưu trữ các nguyện vọng ca làm việc và ngày bận nghỉ của từng nhân viên.
```sql
IF OBJECT_ID('dbo.shift_preferences', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.shift_preferences (
        id INT IDENTITY(1,1) PRIMARY KEY,
        employee_name NVARCHAR(100) NOT NULL,
        preferred_shifts NVARCHAR(255) NULL,
        unavailable_dates NVARCHAR(255) NULL
    );
END
```

---

## 3. Bản ghi dữ liệu Seed bổ sung (DML)
Để đảm bảo khả năng tương thích ngược và dữ liệu mẫu chạy thử, các bản ghi cũ của bảng `shifts` được cập nhật ngày mặc định là `2026-05-26`:
```sql
UPDATE dbo.shifts SET work_date = N'2026-05-26' WHERE work_date IS NULL;
```

---

## 4. Xác minh Migration
Tác vụ chạy migration này được cấu hình tự động thông qua `DatabaseSeeder.java` ở dự án Spring Boot, đảm bảo chạy thành công trên mọi môi trường thử nghiệm khi start backend.
*   **Trạng thái:** Thành công 100%
