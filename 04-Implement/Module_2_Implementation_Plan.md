# Kế hoạch Triển khai - Module 2: Đặt Gói Trị Liệu & Quản Lý Đặt Phòng, Biệt Thự

Kế hoạch này phác thảo các công việc cần thiết để triển khai đầy đủ và tích hợp các tính năng của **Module 2: Đặt Gói Trị Liệu & Đặt Phòng** (UC06, UC07, UC08, UC09, UC10) giữa backend Spring Boot và frontend React Vite, đảm bảo tuân thủ **Luật Cư trú Việt Nam 2020** và **Tiêu chuẩn GWI**.

---

## Các Thay đổi Đề xuất (Proposed Changes)

### 1. Nâng cấp Cơ sở dữ liệu (Database Migrations)
* **[NEW] Script [residence_declaration_update.sql](file:///c:/Users/adona/Videos/su26-swp391-se2023-g3/05-Development/database/migrations/residence_declaration_update.sql)**:
  * Thêm các trường pháp lý bắt buộc theo Luật Cư trú 2020 vào bảng `dbo.room_guest_declaration`:
    * `nationality NVARCHAR(100) NULL` - Quốc tịch.
    * `visa_number VARCHAR(100) NULL` - Số thị thực nhập cảnh (cho người nước ngoài).
    * `entry_date DATETIME2 NULL` - Ngày nhập cảnh gần nhất.
  * Thêm index hiệu năng: `CREATE INDEX IX_guest_decl_detail ON dbo.room_guest_declaration(booking_detail_id)`.

### 2. Backend Entity & DTO Mappings
* **[MODIFY] Entity [RoomGuestDeclaration.java](file:///c:/Users/adona/Videos/su26-swp391-se2023-g3/05-Development/backend/src/main/java/fu/se/smms/entity/RoomGuestDeclaration.java)**:
  * Khai báo thêm các trường `nationality`, `visaNumber`, và `entryDate` tương ứng với các cột mới trong DB.
  * Cấu hình mã hóa AES-256 cho `guestIdPassportEncrypted` (đã có converter `AesEncryptor` ở Module 1).
* **[MODIFY] DTO [GuestDeclarationDTO.java](file:///c:/Users/adona/Videos/su26-swp391-se2023-g3/05-Development/backend/src/main/java/fu/se/smms/dto/GuestDeclarationDTO.java)**:
  * Bổ sung các trường `nationality`, `visaNumber`, `entryDate` phục vụ nhận payload từ frontend.

### 3. Nghiệp vụ Check-In & Arrivals (UC08, UC09)
* **[MODIFY] Service [RoomBookingServiceImpl.java](file:///c:/Users/adona/Videos/su26-swp391-se2023-g3/05-Development/backend/src/main/java/fu/se/smms/service/impl/RoomBookingServiceImpl.java)**:
  * Cập nhật hàm `performCheckIn`:
    * Kiểm tra trạng thái đơn đặt phòng bắt buộc phải là `CONFIRMED` (đã cọc thành công - BR-12). Nếu chưa cọc, chặn lại và trả về `BOOK-004`.
    * Áp dụng khóa bi quan (`Pessimistic Lock`) khi truy vấn biệt thự vật lý trống để ngăn chặn double-booking chéo.
    * Gán biệt thự trống và đổi trạng thái phòng sang `OCCUPIED` (BR-13).
    * Lưu thông tin khai báo tạm trú đầy đủ gồm Quốc tịch, số Visa, ngày nhập cảnh của từng khách vào `RoomGuestDeclaration`, mã hóa trường Passport/CCCD thô.
* **[MODIFY] Service [RoomServiceImpl.java](file:///c:/Users/adona/Videos/su26-swp391-se2023-g3/05-Development/backend/src/main/java/fu/se/smms/service/impl/RoomServiceImpl.java)**:
  * Kiểm tra quyền và cập nhật trạng thái phòng vật lý cho Lễ tân / Buồng phòng:
    * Chỉ cho phép chuyển từ `DIRTY` hoặc `CLEANING` về lại `AVAILABLE` sau khi dọn dẹp xong.

### 4. Ràng buộc Lịch trình & Itinerary Timeline (UC10)
* **[NEW] Helper [BookingTimelineValidator.java](file:///c:/Users/adona/Videos/su26-swp391-se2023-g3/05-Development/backend/src/main/java/fu/se/smms/util/BookingTimelineValidator.java)**:
  * Cung cấp logic xác thực: mọi hoạt động trị liệu Spa, dọn phòng và ăn uống đặt thêm của khách hàng bắt buộc phải nằm hoàn toàn trong khoảng lưu trú `[Check-in, Check-out]` (BR-30). Trả về lỗi `BOOK-005` nếu vi phạm.

### 5. Cải thiện Giao diện Frontend (React Vite)
* **[MODIFY] Component [ManageBookings.jsx](file:///c:/Users/adona/Videos/su26-swp391-se2023-g3/05-Development/frontend/src/components/staff/ManageBookings.jsx)**:
  * Bổ sung Modal "Khai báo tạm trú khách hàng" (Guest Declaration Form) khi ấn nút Check-in:
    * Cho phép lễ tân nhập đầy đủ: Họ tên, Quốc tịch, Số hộ chiếu/CCCD, Số thị thực (Visa), Ngày nhập cảnh.
    * Gọi API `POST /api/bookings/{id}/check-in` gửi kèm danh sách phòng gán và thông tin khai báo.
* **[MODIFY] Component [ManageRooms.jsx](file:///c:/Users/adona/Videos/su26-swp391-se2023-g3/05-Development/frontend/src/components/staff/ManageRooms.jsx)**:
  * Tích hợp chức năng đổi trạng thái phòng dọn dẹp trực tiếp trên sơ đồ phòng. Gọi API `PUT /api/rooms/{id}/status` về backend.

---

## Kế hoạch Xác minh (Verification Plan)

### Kiểm thử Tự động
* Chạy unit tests bằng Maven:
  ```powershell
  mvn test -Dtest=*Room*Test,*Booking*Test
  ```

### Xác minh Thủ công
1. Đăng nhập với tài khoản lễ tân (`reception@nguson.vn` / `123456`). Điều hướng tới "Quản lý Đặt phòng".
2. Chọn đơn CONFIRMED (đã cọc), click "Check-in". Giao diện modal khai báo tạm trú phải hiển thị đầy đủ các trường: Quốc tịch, Visa, Ngày nhập cảnh.
3. Nhập dữ liệu và submit. Đảm bảo trạng thái đơn chuyển sang "Checked In", biệt thự tương ứng chuyển sang "Occupied".
4. Kiểm tra dữ liệu trong DB bảng `dbo.room_guest_declaration` để đảm bảo hộ chiếu được mã hóa an toàn bằng AES-256.
5. Kiểm tra tính năng cập nhật phòng dọn dẹp: Đổi phòng `DIRTY` sang `AVAILABLE` và kiểm tra xem sơ đồ phòng có phản ánh thời gian thực hay không.
