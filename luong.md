# Luồng Đi Của Dữ Liệu Khi Đặt Lịch (Booking Flow)

Tài liệu này mô tả chi tiết luồng xử lý dữ liệu từ Giao diện người dùng (Frontend - React) đến Hệ thống xử lý trung tâm (Backend - Spring Boot) và Cơ sở dữ liệu khi khách hàng thực hiện **đặt lịch nghỉ dưỡng & trị liệu**.

---

## 1. Sơ Đồ Tổng Quan (Mermaid Diagram)

```mermaid
sequenceDiagram
    autonumber
    actor Guest as Khách hàng
    participant FE as Frontend (React - BookingPage.jsx)
    participant RB_Ctrl as RoomBookingController (Spring Boot)
    participant RB_Svc as RoomBookingServiceImpl (Service)
    participant Inv_Ctrl as InvoiceController (Spring Boot)
    participant Inv_Svc as InvoiceServiceImpl (Service)
    participant DB as Cơ sở dữ liệu (SQL Server)

    Guest->>FE: Điền thông tin + chọn dịch vụ + click "Xác nhận & Thanh toán"
    Note over FE: Tạo bookingPayload từ Form State
    FE->>RB_Ctrl: POST /bookings (bookingPayload)
    RB_Ctrl->>RB_Svc: createBooking(BookingRequestDTO)
    
    rect rgb(240, 248, 255)
        Note over RB_Svc: 1. Tìm hoặc tạo mới User (User Entity)<br/>2. Lấy đơn giá biệt thự/gói trị liệu từ DB<br/>3. Tính số đêm, VAT và Tiền cọc (30%)<br/>4. Lưu RoomBooking Entity vào bảng room_booking<br/>5. Chèn dịch vụ đi kèm vào bảng spa_booking / food_order
        RB_Svc->>DB: INSERT / UPDATE User, RoomBooking, SpaBooking/FoodOrder
    end

    RB_Svc-->>RB_Ctrl: Trả về BookingResponseDTO
    RB_Ctrl-->>FE: Trả về HTTP 200 OK (BookingResponseDTO)

    Note over FE: Nhận bookingId từ response, tiếp tục tạo hóa đơn
    FE->>Inv_Ctrl: POST /invoices/create?bookingId={id}
    Inv_Ctrl->>Inv_Svc: createInvoice(bookingId)

    rect rgb(255, 240, 245)
        Note over Inv_Svc: 1. Tạo mới hóa đơn UNPAID (Invoice Entity)<br/>2. Tính tổng tiền từ phòng, spa, đồ ăn<br/>3. Tính thuế 10%, số tiền cọc đã khấu trừ<br/>4. Tính số tiền còn lại cần thanh toán
        Inv_Svc->>DB: INSERT Invoice vào bảng invoice
    end

    Inv_Svc-->>Inv_Ctrl: Trả về InvoiceDTO
    Inv_Ctrl-->>FE: Trả về HTTP 200 OK (InvoiceDTO)

    Note over FE: Hiển thị QR thanh toán cọc (30%)
    Guest->>FE: Bấm Xác minh thanh toán sau khi chuyển khoản cọc
    FE->>Inv_Ctrl: POST /invoices/{invoiceId}/cash-payment
    Inv_Ctrl->>Inv_Svc: markCashPayment(invoiceId)
    
    rect rgb(240, 255, 240)
        Note over Inv_Svc: Cập nhật hóa đơn -> PAID<br/>Cập nhật RoomBooking -> CONFIRMED
        Inv_Svc->>DB: UPDATE invoice & room_booking
    end
    
    Inv_Svc-->>FE: Trả về InvoiceDTO đã cập nhật
    FE->>FE: Hiển thị màn hình Đặt phòng thành công (CONFIRMED) & tải Lịch trình dự kiến
```

---

## 2. Chi Tiết Các Bước Đi Của Dữ Liệu & Mã Nguồn

### Bước 1: Kích hoạt tại Frontend (React)
- **Tập tin**: [BookingPage.jsx](file:///d:/ResortProject/su26-swp391-se2023-g3/src/pages/BookingPage.jsx)
- **Hành động**: Khi người dùng click nút "Xác nhận & Thanh toán", hàm [handleConfirmBooking](file:///d:/ResortProject/su26-swp391-se2023-g3/src/pages/BookingPage.jsx#L304-L340) sẽ được gọi.
- **Biến đổi dữ liệu (Payload gửi đi)**:
  Dữ liệu từ state của Form được gộp lại thành đối tượng JSON `bookingPayload` có cấu trúc:
  ```json
  {
    "fullName": "Nguyễn Văn A",
    "phone": "0901234567",
    "email": "khachhang@gmail.com",
    "packageId": null,                  // Nếu đặt lẻ theo phòng, hoặc ID gói nếu đặt trọn gói
    "roomTypeId": 1,                     // Được map qua hàm getRoomTypeId từ villa được chọn
    "checkInDate": "2026-06-14T14:00:00",
    "checkOutDate": "2026-06-15T12:00:00",
    "services": [                        // Các dịch vụ trị liệu đi kèm được chọn
      {
        "serviceId": "srv-spa",
        "quantity": 1
      }
    ]
  }
  ```
- **Hành động mạng**: Gọi `axiosClient.post("/bookings", bookingPayload)` ([Dòng 322](file:///d:/ResortProject/su26-swp391-se2023-g3/src/pages/BookingPage.jsx#L322)).

---

### Bước 2: Tiếp nhận tại Controller Backend (Spring Boot)
- **Tập tin**: [RoomBookingController.java](file:///d:/ResortProject/su26-swp391-se2023-g3/Backend/src/main/java/fu/se/smms/controller/RoomBookingController.java)
- **Phương thức xử lý**: `createBooking` ([Dòng 25-28](file:///d:/ResortProject/su26-swp391-se2023-g3/Backend/src/main/java/fu/se/smms/controller/RoomBookingController.java#L25-L28)):
  ```java
  @PostMapping
  public ResponseEntity<BookingResponseDTO> createBooking(@RequestBody BookingRequestDTO dto) {
      return ResponseEntity.ok(roomBookingService.createBooking(dto));
  }
  ```
- **Ánh xạ kiểu dữ liệu (DTO)**:
  Spring Boot sử dụng thư viện Jackson để tự động ánh xạ JSON gửi từ Frontend thành đối tượng Java [BookingRequestDTO](file:///d:/ResortProject/su26-swp391-se2023-g3/Backend/src/main/java/fu/se/smms/dto/BookingRequestDTO.java).

---

### Bước 3: Nghiệp vụ Lưu thông tin Booking (Service & Repository)
- **Tập tin**: [RoomBookingServiceImpl.java](file:///d:/ResortProject/su26-swp391-se2023-g3/Backend/src/main/java/fu/se/smms/service/impl/RoomBookingServiceImpl.java)
- **Phương thức xử lý**: `createBooking` ([Dòng 56-213](file:///d:/ResortProject/su26-swp391-se2023-g3/Backend/src/main/java/fu/se/smms/service/impl/RoomBookingServiceImpl.java#L56-L213)).
- **Luồng xử lý nội bộ**:
  1. **Kiểm tra ngày hợp lệ** (Dòng 57-59): Nếu ngày trả phòng nhỏ hơn ngày nhận phòng, hệ thống ném ra ngoại lệ `BusinessException`.
  2. **Tìm kiếm / Tạo mới người dùng** (Dòng 61-97):
     - Hệ thống gọi `userRepository.findByPhone(phone)` để tìm khách hàng trong DB.
     - Nếu không thấy, hệ thống tiếp tục tìm qua `userRepository.findByEmail(email)`.
     - Nếu vẫn không tồn tại, một đối tượng `User` mới được khởi tạo với vai trò `CUSTOMER`, trạng thái `ACTIVE`, mật khẩu mặc định là `"GUEST_NO_PASSWORD"`, và lưu lại qua `userRepository.save(newUser)`.
  3. **Lấy đơn giá và tính toán số đêm nghỉ** (Dòng 99-116):
     - Lấy thông tin `RetreatPackage` hoặc `RoomType` từ DB để lấy đơn giá gốc.
     - Tính số đêm nghỉ bằng `ChronoUnit.DAYS.between(checkInDate, checkOutDate)`.
     - Tính đơn giá phòng cơ bản: `basePrice = roomPrice * nightsCount` (đối với đặt lẻ phòng).
  4. **Tính toán chi phí dịch vụ đi kèm** (Dòng 118-136):
     - Duyệt qua mảng dịch vụ gửi lên từ DTO.
     - Định giá tĩnh cho từng mã dịch vụ: `srv-spa` (800,000 VND), `srv-yoga` (500,000 VND), `srv-physio` (1,200,000 VND), `srv-pickup` (600,000 VND), `srv-meals` (1,000,000 VND * số khách * số đêm).
  5. **Tính thuế VAT và Số tiền đặt cọc cần trả** (Dòng 138-140):
     - `totalBeforeVat` = `basePrice` + `servicesPrice`.
     - `totalWithVat` = `totalBeforeVat * 1.10` (Thuế VAT 10%).
     - `deposit` = `totalWithVat * 0.30` (Yêu cầu đặt cọc 30%, làm tròn 2 chữ số thập phân).
  6. **Lưu RoomBooking vào Database** (Dòng 142-152):
     - Khởi tạo Entity `RoomBooking`, gán trạng thái là `"PENDING"`, gán số tiền cọc cần trả `totalDeposit = deposit`, gán liên kết người dùng `User`.
     - Gọi `roomBookingRepository.save(booking)` để thực hiện câu lệnh `INSERT INTO dbo.room_booking`.
  7. **Lưu các dịch vụ đã chọn vào bảng nghiệp vụ** (Dòng 155-210):
     - Thực hiện câu lệnh SQL thuần (`entityManager.createNativeQuery(...)`) để chèn dữ liệu trực tiếp vào các bảng cơ sở dữ liệu:
       - Các dịch vụ spa/yoga/vật lý trị liệu/đón tiễn sân bay được lưu vào bảng `dbo.spa_booking`.
       - Gói ăn uống được lưu vào bảng `dbo.food_order` và `dbo.food_order_detail`.
  8. **Chuyển đổi thành DTO kết quả** (Dòng 212):
     - Gọi hàm [convertToResponseDTO](file:///d:/ResortProject/su26-swp391-se2023-g3/Backend/src/main/java/fu/se/smms/service/impl/RoomBookingServiceImpl.java#L343-L362) để ánh xạ Entity `RoomBooking` thành [BookingResponseDTO](file:///d:/ResortProject/su26-swp391-se2023-g3/Backend/src/main/java/fu/se/smms/dto/BookingResponseDTO.java) trả về phía client.

---

### Bước 4: Tự động khởi tạo Hóa đơn (Invoice)
- **Tập tin**: [InvoiceController.java](file:///d:/ResortProject/su26-swp391-se2023-g3/Backend/src/main/java/fu/se/smms/controller/InvoiceController.java) & [InvoiceServiceImpl.java](file:///d:/ResortProject/su26-swp391-se2023-g3/Backend/src/main/java/fu/se/smms/service/impl/InvoiceServiceImpl.java)
- **Hành động tại Frontend**: Ngay sau khi nhận được thông tin booking thành công từ API đầu tiên, hàm `handleConfirmBooking` gọi tiếp:
  `axiosClient.post("/invoices/create?bookingId=" + savedBooking.bookingId)` ([Dòng 325](file:///d:/ResortProject/su26-swp391-se2023-g3/src/pages/BookingPage.jsx#L325)).
- **Xử lý tại Backend**:
  1. `InvoiceController.createInvoice` ([Dòng 31-34](file:///d:/ResortProject/su26-swp391-se2023-g3/Backend/src/main/java/fu/se/smms/controller/InvoiceController.java#L31-L34)) chuyển tiếp tham số `bookingId` sang Service.
  2. `InvoiceServiceImpl.createInvoice(bookingId)` ([Dòng 69-79](file:///d:/ResortProject/su26-swp391-se2023-g3/Backend/src/main/java/fu/se/smms/service/impl/InvoiceServiceImpl.java#L69-L79)):
     - Nếu chưa tồn tại hóa đơn cho booking này, phương thức `buildInvoiceForBooking(bookingId)` ([Dòng 234-243](file:///d:/ResortProject/su26-swp391-se2023-g3/Backend/src/main/java/fu/se/smms/service/impl/InvoiceServiceImpl.java#L234-L243)) sẽ được gọi để khởi tạo đối tượng `Invoice` mới với trạng thái ban đầu `"UNPAID"`.
     - Phương thức `recalculate(invoice, bookingId)` ([Dòng 245-268](file:///d:/ResortProject/su26-swp391-se2023-g3/Backend/src/main/java/fu/se/smms/service/impl/InvoiceServiceImpl.java#L245-L268)) thực hiện truy vấn tổng tiền từng mảng phụ từ cơ sở dữ liệu:
       - `sumRoomSubtotal(bookingId)` (tiền phòng).
       - `sumSpaSubtotal(bookingId)` (tiền dịch vụ spa/yoga).
       - `sumFoodSubtotal(bookingId)` (tiền đồ ăn dinh dưỡng).
       - Tính toán tiền thuế `taxAndFees = taxableBase * 10%`.
       - Tính toán số tiền còn lại phải trả sau khi đã khấu trừ tiền cọc: `amountDue = finalAmount - depositAmount`.
     - Lưu hóa đơn vào cơ sở dữ liệu (`invoiceRepository.save(invoice)`) và trả về `InvoiceDTO`.

---

### Bước 5: Đặt cọc thành công & Xác nhận đặt phòng (CONFIRMED)
- **Hành động tại Frontend**: 
  - Khách hàng quét mã QR để thanh toán 30% giá trị đặt phòng.
  - Sau khi chuyển khoản thành công, người dùng hoặc nhân viên bấm nút xác nhận thanh toán, kích hoạt hàm `handleVerifyPayment` gọi API:
    `axiosClient.post("/invoices/" + createdInvoiceId + "/cash-payment")` ([Dòng 346](file:///d:/ResortProject/su26-swp391-se2023-g3/src/pages/BookingPage.jsx#L346)).
- **Xử lý tại Backend**:
  1. `InvoiceController.markCashPayment` ([Dòng 41-44](file:///d:/ResortProject/su26-swp391-se2023-g3/Backend/src/main/java/fu/se/smms/controller/InvoiceController.java#L41-L44)) tiếp nhận yêu cầu.
  2. `InvoiceServiceImpl.markCashPayment(invoiceId)` ([Dòng 134-153](file:///d:/ResortProject/su26-swp391-se2023-g3/Backend/src/main/java/fu/se/smms/service/impl/InvoiceServiceImpl.java#L134-L153)):
     - Cập nhật trạng thái hóa đơn thành `"PAID"` và ghi nhận thời gian thanh toán `paymentTime = LocalDateTime.now()`.
     - Tìm đối tượng `RoomBooking` tương ứng của hóa đơn và cập nhật trạng thái đặt phòng từ `"PENDING"` thành `"CONFIRMED"`.
     - Lưu cả 2 thực thể xuống Database.
- **Kết quả hiển thị**: Frontend chuyển sang trạng thái hiển thị màn hình chúc mừng đặt phòng thành công, mã đặt phòng ở trạng thái **CONFIRMED** và tải sơ đồ lịch trình nghỉ dưỡng được dự kiến sẵn thông qua endpoint `/bookings/{createdBookingId}/itinerary`.

---

## 3. Bản Đồ Ánh Xạ Biến Đổi Dữ Liệu

Dưới đây là bảng chi tiết cách mà các thuộc tính dữ liệu thay đổi từ biểu mẫu phía giao diện cho đến khi được lưu trữ trong cơ sở dữ liệu:

| Tên dữ liệu (Frontend Form) | Tên thuộc tính trong DTO (API Request) | Tên thuộc tính Entity (Java Class) | Bảng dữ liệu tương ứng trong DB | Kiểu dữ liệu trong CSDL | Ghi chú |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Họ và tên** | `fullName` | `fullName` | `dbo.user` | `nvarchar` | Dùng để tạo mới khách hàng nếu chưa tồn tại |
| **Số điện thoại** | `phone` | `phone` | `dbo.user` | `varchar` | Khóa tìm kiếm người dùng chính |
| **Email** | `email` | `email` | `dbo.user` | `varchar` | Lưu email liên lạc gửi thông tin xác nhận |
| **Ngày nhận phòng** | `checkInDate` | `checkInDate` | `dbo.room_booking` | `datetime2` | Frontend tự động đính kèm giờ `"T14:00:00"` |
| **Ngày trả phòng** | `checkOutDate` | `checkOutDate` | `dbo.room_booking` | `datetime2` | Frontend tự động đính kèm giờ `"T12:00:00"` |
| **Gói dịch vụ trị liệu** | `packageId` | `packageId` | `dbo.room_booking` | `int` | Chứa ID của gói nghỉ dưỡng (ví dụ: `1`, `2`) |
| **Loại biệt thự** | `roomTypeId` | `roomTypeId` | `dbo.room_booking` | `int` | Được suy luận ra từ Villa được chọn trên UI |
| **Các dịch vụ phụ trợ** | `services` | `spa_booking` / `food_order` | `dbo.spa_booking` & `dbo.food_order` | Nhiều bảng | Các bản ghi liên kết khóa ngoại với `bookingId` |
| **Số tiền đặt cọc (30%)** | Tính toán trên UI | `totalDeposit` | `dbo.room_booking` (Cọc) & `dbo.invoice` | `decimal` | Tính toán tự động tại Service Backend để tránh sai lệch dữ liệu |
