# 🌿 TÀI LIỆU PHÂN TÍCH, THIẾT KẾ KỸ THUẬT & KIỂM THỬ MODULE 2 (M02)
## RETREAT PACKAGE & ACCOMMODATION BOOKING (GÓI NGHỈ DƯỠNG & ĐẶT PHÒNG LƯU TRÚ)

Tài liệu này được biên soạn và chuẩn hóa dựa trên hai quy chuẩn tài liệu của dự án:
1. **Engineering Document Standard (EDS) v2.0** (Quy chuẩn Tài liệu Kỹ thuật và Đặc tả Hiện thực hóa)
2. **Test-Driven Development (TDD) Specification v1.0** (Đặc tả Kiểm thử Hướng Phát triển)

---

# PHẦN 1: ENGINEERING DOCUMENT SPECIFICATION (EDS) v2.0
## QUY CHUẨN TÀI LIỆU KỸ THUẬT & ĐẶC TẢ HIỆN THỰC HÓA

### HỒ SƠ TÀI LIỆU (METADATA)

| Field | Value |
| :--- | :--- |
| **Document ID** | NSRMS-RPB-IMP-002 |
| **Version** | 2.0 |
| **Date** | 2026-06-12 |
| **Status** | Approved |
| **Document Owner** | Antigravity AI |
| **Author** | Antigravity AI — Pair Programmer |
| **Reviewed by** | Tech Lead |
| **DPO Sign-off** | [x] Approved — 2026-06-12 — DPO |
| **Approved by** | Principal Architect |
| **Last Review** | 2026-06-12 |
| **Based on EDS** | v2.0 |

---

### CHANGELOG

> **Policy 4.4 — Immutable History**: Không bao giờ xóa lịch sử cũ. Mọi thay đổi phải ghi nhận vào bảng này.

| Ngày | Người thực hiện | Nội dung thay đổi |
| :--- | :--- | :--- |
| 2026-06-12 | Antigravity AI | Khởi tạo tài liệu phân tích kỹ thuật và kiểm thử Module 2 bao gồm trọn vẹn 5 Use Cases (UC06 - UC10) theo chuẩn EDS v2.0 và TDD v1.0 |

---

### MỤC LỤC

1. [Tổng quan Module](#1-tổng-quan-module)
2. [Ma trận Truy vết (Traceability Matrix)](#2-ma-trận-truy-vết-traceability-matrix)
3. [Architecture Decision Records (ADR)](#3-architecture-decision-records-adr)
4. [Non-Functional Requirements & SLA](#4-non-functional-requirements--sla)
5. [Static Modeling (Mô hình Tĩnh)](#5-static-modeling-mô-hình-tĩnh)
   - 5.1. Class Diagram (PlantUML)
   - 5.2. Data Structure (Database Tables in MS SQL Server)
6. [Dynamic Modeling (Mô hình Động)](#6-dynamic-modeling-mô-hình-động)
   - 6.1. Sơ đồ tuần tự các Use Case (UC06 - UC10)
   - 6.2. Sơ đồ chuyển trạng thái đặt phòng (RoomBooking State Machine)
   - 6.3. Sơ đồ chuyển trạng thái Villa vật lý (Physical Room State Machine)
7. [Domain Event Catalog](#7-domain-event-catalog)
8. [Interface Specification (Đặc tả Giao diện)](#8-interface-specification-đặc-tả-giao-diện)
9. [API Specification](#9-api-specification)
10. [Bảng mã lỗi (Error Codes)](#10-bảng-mã-lỗi-error-codes)
11. [Quy trình Triển khai (Step-by-Step)](#11-quy-trình-triển-khai-step-by-step)
12. [Rollback & Incident Runbook](#12-rollback--incident-runbook)
13. [Phương pháp Xác minh](#13-phương-pháp-xác-minh)
14. [Mẫu thử thực tế (API Verification Samples)](#14-mẫu-thử-thực-tế-api-verification-samples)
15. [Bảng tổng hợp phân quyền (Authorization Matrix)](#15-bảng-tổng-hợp-phân-quyền-authorization-matrix)
16. [Phần 2: TDD Specification (TDD)](#phần-2-test-driven-development-specification-tdd-v10)

---

## 1. Tổng quan Module

Module **Retreat Package & Accommodation Booking (Gói nghỉ dưỡng & Đặt phòng lưu trú)** chịu trách nhiệm cung cấp các dịch vụ cốt lộ dành cho Khách hàng và Lễ tân nhằm thực hiện quy trình khép kín từ việc tìm kiếm gói nghỉ dưỡng, đặt chỗ trực tuyến, phân phòng vật lý tại quầy lễ tân, quản lý buồng phòng, đến việc theo dõi lịch trình sinh hoạt cá nhân trong kì nghỉ dưỡng Thân - Tâm - Trí tại Ngũ Sơn Resort & Spa.

Module này bao gồm 5 Use Cases chính:
- **UC06**: Khách hàng tìm kiếm, xem danh sách và lọc các gói nghỉ dưỡng theo mục tiêu sức khỏe (goals như Detox, Giảm căng thẳng, Yoga & Thiền).
- **UC07**: Khách hàng chọn gói dịch vụ, thời gian lưu trú, hạng phòng biệt thự (Villa type), và tiến hành thanh toán cọc trực tuyến bảo mật (30%).
- **UC08**: Lễ tân xem danh sách khách dự kiến đến trong ngày (Expected Arrivals), tiến hành Check-in thực tế và gán mã số phòng Villa vật lý cụ thể.
- **UC09**: Lễ tân/Quản lý cập nhật và kiểm soát trạng thái phòng biệt thự thực tế (Available, Occupied, Maintenance, Dirty).
- **UC10**: Khách hàng truy cập hồ sơ cá nhân để xem chi tiết thông tin phòng, lịch trình chăm sóc spa và ẩm thực dưỡng sinh (Itinerary Timeline).

| Field | Value |
| :--- | :--- |
| **Module Name** | Retreat Package & Accommodation Booking Module |
| **Bounded Context** | Wellness Catalog & Lodging Operations |
| **Data Classification** | Confidential & PII (Hồ sơ lịch trình sức khỏe, số chứng minh/passport và thông tin đặt phòng) |
| **Compliance Scope** | Luật Cư trú 2020 (khai báo tạm trú), Nghị định 356/2025/NĐ-CP (bảo mật thông tin giao dịch điện tử) |
| **Upstream Dependencies** | MS SQL Server Database, VNPay Gateway API, Identity & Access Management Module |
| **Downstream Consumers** | Spa Scheduling Engine (Lịch trình trị liệu), Dietary & Food Ordering (Lịch ăn uống), Billing & Folio |

---

## 2. Ma trận Truy vết (Traceability Matrix)

| Requirement ID | Loại (BR/ADR/US) | Mô tả yêu cầu | Thành phần Code | Compliance Target | ADR liên quan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **US-RPB-UC06** | User Story (UC06) | Khách hàng có thể tìm kiếm và lọc danh mục gói nghỉ dưỡng theo mục tiêu Goal (Detox, Yoga, Trị liệu). | `RetreatPackageController.getPackages()`, `RetreatPackageServiceImpl.getPackagesByGoal()` | Trải nghiệm duyệt công khai | ADR-006 |
| **US-RPB-UC07** | User Story (UC07) | Khách hàng thực hiện đặt phòng kèm cọc 30% bảo mật. | `RoomBookingController.createBooking()`, `InvoiceServiceImpl.createPaymentUrl()` | Nghị định 356/2025/NĐ-CP | ADR-008 |
| **US-RPB-UC08** | User Story (UC08) | Lễ tân thực hiện Check-in thực tế và gán phòng cụ thể. | `RoomBookingController.checkIn()`, `RoomBookingServiceImpl.performCheckIn()` | Luật Cư trú 2020 | ADR-007 |
| **US-RPB-UC09** | User Story (UC09) | Lễ tân quản lý trạng thái Villa (Available, Occupied, Maintenance, Dirty). | `RoomController.updateRoomStatus()`, `RoomServiceImpl.updateStatus()` | Quản trị tài sản | ADR-007 |
| **US-RPB-UC10** | User Story (UC10) | Khách hàng xem lịch trình tổng quan (Itinerary Timeline) phòng ở, trị liệu spa, ẩm thực. | `RoomBookingController.getItinerary()`, `RoomBookingServiceImpl.getBookingTimeline()` | Trải nghiệm cá nhân hóa | — |
| **ADR-006** | Architecture | Ánh xạ Highlights/Features bằng `@ElementCollection` trong JPA để tối ưu cấu trúc dữ liệu gói. | `RetreatPackage.highlights`, `RetreatPackage.features` (ElementCollection) | Tối ưu hiệu năng nạp catalog | ADR-006 |
| **ADR-007** | Architecture | Sử dụng Pessimistic Locking hoặc Transaction Isolation level thích hợp để tránh gán trùng một phòng Villa vật lý cho nhiều booking cùng thời điểm. | `RoomRepository.findAvailableRoomsForUpdate()` | Tránh xung đột tài nguyên vật lý | ADR-007 |
| **ADR-008** | Security | Xác minh chữ ký thanh toán và ngăn ngừa lỗ hổng sửa đổi giá tiền cọc trực tuyến. | `InvoiceServiceImpl.verifyVNPaySignature()` | Phòng chống tấn công can thiệp giá | ADR-008 |

---

## 3. Architecture Decision Records (ADR)

### ADR-006 — Sử dụng @ElementCollection cho danh sách highlights và features của Gói nghỉ dưỡng

* **Status**: Accepted
* **Deciders**: Antigravity AI, Tech Lead
* **Date**: 2026-06-12

> Chi tiết cấu trúc này đã được phê duyệt nhằm tránh tạo các bảng thực thể Entity phụ độc lập (`RetreatPackageHighlight`, `RetreatPackageFeature`) không cần thiết, giúp nạp danh sách chuỗi đặc quyền cực nhanh bằng cơ chế `FetchType.EAGER` của Hibernate.

---

### ADR-007 — Cơ chế Gán Phòng Vật lý và Quản lý Trạng thái Phòng Không Xung Đột (Check-In Concurrency Control)

| Field | Value |
| :--- | :--- |
| **Status** | Accepted |
| **Deciders** | Principal Architect, Database Administrator |
| **Date** | 2026-06-12 |
| **Supersedes** | N/A |

#### Bối cảnh (Context)
Tại thời điểm Lễ tân check-in cho khách hàng (UC08), họ phải gán một số phòng Villa vật lý cụ thể (ví dụ: `Villa-101`) đang ở trạng thái `AVAILABLE`. Nếu hai lễ tân cùng check-in cho hai khách hàng khác nhau tại cùng một thời điểm và chọn cùng một phòng trống, có thể dẫn đến lỗi "Double Booking" vật lý (hai khách ở chung một phòng).

#### Các phương án đã xem xét (Options Considered)

| Phương án | Mô tả | Ưu điểm | Nhược điểm |
| :--- | :--- | :--- | :--- |
| **Phương án A** | Sử dụng khóa lạc quan `@Version` (Optimistic Locking) trên thực thể Room. | Không khóa cứng Database, hiệu năng cao trong môi trường ít tranh chấp. | Có thể ném lỗi ra ngoài màn hình cho lễ tân sau và bắt họ phải thao tác chọn lại từ đầu. |
| **Phương án B** (Được chọn) | Sử dụng khóa bi quan (Pessimistic Write Lock) trên câu truy vấn lấy danh sách phòng trống thực hiện check-in: `SELECT ... FROM room WITH (UPDLOCK, HOLDLOCK)`. | **An toàn tuyệt đối**. Đảm bảo lễ tân thứ hai phải đợi giao dịch của lễ tân thứ nhất hoàn tất rồi mới được chọn phòng đó. | Có thể làm tăng nhẹ độ trễ nếu có hàng trăm lễ tân check-in cùng một giây. |

#### Quyết định (Decision)
Chọn **Phương án B** nhằm đảm bảo tính toàn vẹn vật lý và trải nghiệm dịch vụ khách hàng cao cấp nhất, tuyệt đối không để xảy ra trường hợp trùng phòng.

---

### ADR-008 — Quy trình Xác thực Đặt cọc 30% Bảo mật
> Kế thừa cơ chế ký số mã hóa **HMAC-SHA512** và kiểm tra IPN để ghi nhận khoản tiền cọc của khách hàng khi tạo Booking mới (UC07). Hệ thống chỉ kích hoạt trạng thái booking từ `PENDING` sang `CONFIRMED` sau khi nhận được thông điệp thành công từ cổng VNPay và số tiền cọc khớp đúng 30% giá trị gói/phòng.

---

## 4. Non-Functional Requirements & SLA

### 4.1. Performance & Availability

| Category | Requirement | Target SLA | Measurement Method | Compliance Basis |
| :--- | :--- | :--- | :--- | :--- |
| Latency | Lọc danh sách gói nghỉ dưỡng (Goal) | < 150ms | k6 load test | Tốc độ hiển thị trang chủ |
| Latency | Tải trang Dashboard dự kiến đến (Arrivals) của Lễ tân | < 300ms | JMeter | Đón tiếp khách nhanh chóng |
| Latency | Thao tác Check-In và gán phòng thành công | < 500ms | SQL Execution profiling | Giảm thiểu thời gian chờ tại sảnh |

### 4.2. Security (Bảo mật thông tin cư trú)
- **Mã hóa dữ liệu PII**: Số định danh cá nhân hoặc Passport của khách khi khai báo tạm trú (UC08) phải được mã hóa bằng thuật toán **AES-256** trước khi lưu vào cơ sở dữ liệu (`guest_id_passport_encrypted`).
- **Phân quyền truy cập**: Khách hàng tuyệt đối không được truy cập API thay đổi trạng thái buồng phòng của Villa (`UC09`). API này chỉ mở cho Lễ tân và Quản lý.

---

## 5. Static Modeling (Mô hình Tĩnh)

### 5.1. Class Diagram (PlantUML)

```plantuml
@startuml
package "fu.se.smms" {
    package "entity" {
        class RetreatPackage {
            - packageId: Integer
            - packageName: String
            - description: String
            - basePrice: BigDecimal
            - duration: String
            - goal: String
            - imageUrl: String
            - highlights: List<String>
            - features: List<String>
        }

        class RoomType {
            - roomTypeId: Integer
            - typeName: String
            - basePrice: BigDecimal
            - capacity: Integer
        }

        class Room {
            - roomId: Integer
            - roomType: RoomType
            - roomNumber: String
            - status: String
        }

        class RoomBooking {
            - bookingId: Integer
            - user: User
            - packageId: Integer
            - checkInDate: LocalDateTime
            - checkOutDate: LocalDateTime
            - status: String
            - totalDeposit: BigDecimal
            - createdAt: LocalDateTime
        }

        class RoomBookingDetail {
            - detailId: Integer
            - roomBooking: RoomBooking
            - room: Room
            - priceAtBooking: BigDecimal
        }

        class RoomGuestDeclaration {
            - declarationId: Integer
            - roomBookingDetail: RoomBookingDetail
            - guestFullName: String
            - guestIdPassportEncrypted: String
            - declaredAt: LocalDateTime
        }
    }

    package "repository" {
        interface RetreatPackageRepository {
            + findByGoal(goal: String): List<RetreatPackage>
        }
        interface RoomBookingRepository {
            + findByStatusAndCheckInDate(status: String, date: LocalDate): List<RoomBooking>
        }
        interface RoomRepository {
            + findByStatus(status: String): List<Room>
            + findAvailableRoomsForUpdate(typeId: Integer): List<Room>
        }
    }

    package "service" {
        interface RoomBookingService {
            + createBooking(dto: BookingRequestDTO): BookingResponseDTO
            + getExpectedArrivals(date: LocalDate): List<BookingResponseDTO>
            + performCheckIn(bookingId: Integer, roomIdList: List<Integer>, declarations: List<GuestDeclarationDTO>): BookingResponseDTO
            + getItineraryTimeline(bookingId: Integer): ItineraryDTO
        }
        interface RoomService {
            + updateRoomStatus(roomId: Integer, status: String): RoomDTO
            + getAllRooms(): List<RoomDTO>
        }
    }
}

RoomBooking --> RetreatPackage
RoomBookingDetail --> RoomBooking
RoomBookingDetail --> Room
Room --> RoomType
RoomGuestDeclaration --> RoomBookingDetail
@endum
```

### 5.2. Data Structure (Database Tables in MS SQL Server)

```sql
-- 1. Bảng Hạng Phòng (Room Type)
CREATE TABLE dbo.room_type (
    room_type_id INT IDENTITY(1,1) PRIMARY KEY,
    type_name NVARCHAR(255) NOT NULL,
    base_price DECIMAL(15,2) NULL, 
    capacity INT NULL
);

-- 2. Bảng Phòng/Villa vật lý
CREATE TABLE dbo.room (
    room_id INT IDENTITY(1,1) PRIMARY KEY,
    room_type_id INT NOT NULL,
    room_number VARCHAR(50) NOT NULL UNIQUE,
    status VARCHAR(50) NOT NULL,
    
    CONSTRAINT CK_room_Status CHECK (status IN ('AVAILABLE', 'OCCUPIED', 'MAINTENANCE', 'DIRTY')),
    CONSTRAINT FK_room_room_type FOREIGN KEY (room_type_id) REFERENCES dbo.room_type(room_type_id)
);

-- 3. Bảng Đặt phòng (Master Reservation)
CREATE TABLE dbo.room_booking (
    booking_id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT NOT NULL,
    package_id INT NULL, 
    check_in_date DATETIME2 NOT NULL,
    check_out_date DATETIME2 NOT NULL,
    status VARCHAR(50) NOT NULL,
    total_deposit DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
    
    CONSTRAINT CK_room_booking_Dates CHECK (check_out_date > check_in_date),
    CONSTRAINT CK_room_booking_Status CHECK (status IN ('PENDING', 'CONFIRMED', 'CHECKED_IN', 'CHECKED_OUT', 'CANCELLED'))
);

-- 4. Bảng chi tiết phòng gán vào booking
CREATE TABLE dbo.room_booking_detail (
    detail_id INT IDENTITY(1,1) PRIMARY KEY,
    booking_id INT NOT NULL,
    room_id INT NOT NULL,
    price_at_booking DECIMAL(15,2) NOT NULL,
    
    CONSTRAINT FK_room_booking_detail_room_booking FOREIGN KEY (booking_id) REFERENCES dbo.room_booking(booking_id) ON DELETE CASCADE,
    CONSTRAINT FK_room_booking_detail_room FOREIGN KEY (room_id) REFERENCES dbo.room(room_id)
);

-- 5. Bảng khai báo tạm trú
CREATE TABLE dbo.room_guest_declaration (
    declaration_id INT IDENTITY(1,1) PRIMARY KEY,
    booking_detail_id INT NOT NULL,
    guest_full_name NVARCHAR(255) NOT NULL,
    guest_id_passport_encrypted VARCHAR(MAX) NOT NULL,
    declared_at DATETIME2 NOT NULL DEFAULT GETDATE(),
    
    CONSTRAINT FK_room_guest_declaration_detail FOREIGN KEY (booking_detail_id) REFERENCES dbo.room_booking_detail(detail_id) ON DELETE CASCADE
);
```

---

## 6. Dynamic Modeling (Mô hình Động)

### 6.1. Quy trình 1: Tìm kiếm & Lọc Gói Nghỉ Dưỡng (UC06)
```mermaid
sequenceDiagram
    autonumber
    actor Guest as Khách hàng (Frontend)
    participant Ctrl as RetreatPackageController
    participant Svc as RetreatPackageServiceImpl
    participant Repo as RetreatPackageRepository
    
    Guest->>Ctrl: GET /api/packages?goal=Yoga%20%26%20Thi%E1%BB%81n
    activate Ctrl
    Ctrl->>Svc: getPackagesByGoal("Yoga & Thiền")
    activate Svc
    Svc->>Repo: findByGoal("Yoga & Thiền")
    activate Repo
    Repo-->>Svc: List<RetreatPackage> (Entities)
    deactivate Repo
    Svc->>Svc: Chuyển sang DTO (Highlights & Features nạp EAGER)
    Svc-->>Ctrl: List<RetreatPackageDTO>
    deactivate Svc
    Ctrl-->>Guest: HTTP 200 OK + Mảng JSON gói dưỡng sinh
    deactivate Ctrl
```

### 6.2. Quy trình 2: Đặt chỗ & Đặt cọc 30% bảo mật (UC07)
```mermaid
sequenceDiagram
    autonumber
    actor Guest as Khách hàng
    participant Ctrl as RoomBookingController
    participant Svc as RoomBookingServiceImpl
    participant InvSvc as InvoiceServiceImpl
    participant Repo as RoomBookingRepository
    
    Guest->>Ctrl: POST /api/bookings (PackageId, Dates, RoomTypeId)
    activate Ctrl
    Ctrl->>Svc: createBooking(RequestDTO)
    activate Svc
    Svc->>Repo: save() (Status: PENDING, TotalDeposit: 30%)
    Repo-->>Svc: RoomBooking Entity (ID: 10)
    Svc->>InvSvc: createInvoice(bookingId = 10) (Tạo hóa đơn tạm tính)
    InvSvc-->>Svc: Invoice (AmountDue: 10,000,000)
    Svc-->>Ctrl: BookingResponseDTO (BookingId: 10, PaymentRequired: True)
    deactivate Svc
    
    Ctrl->>InvSvc: createPaymentUrl(invoiceId)
    activate InvSvc
    InvSvc-->>Ctrl: VNPayPaymentDTO (PaymentUrl)
    deactivate InvSvc
    Ctrl-->>Guest: HTTP 200 OK + VNPay Link
    deactivate Ctrl
```

### 6.3. Quy trình 3: Tiếp đón Expected Arrivals & Làm thủ tục Check-in (UC08)
```mermaid
sequenceDiagram
    autonumber
    actor Staff as Lễ tân (Receptionist)
    participant Ctrl as RoomBookingController
    participant Svc as RoomBookingServiceImpl
    participant RoomRepo as RoomRepository
    participant DB as Database

    Staff->>Ctrl: GET /api/bookings/expected-arrivals?date=2026-06-12
    Ctrl->>Svc: getExpectedArrivals(date)
    Svc-->>Ctrl: List Bookings (Status: CONFIRMED)
    Ctrl-->>Staff: Hiển thị danh sách khách dự kiến đến hôm nay
    
    Staff->>Ctrl: POST /api/bookings/10/check-in (RoomId: 2, GuestName, Passport)
    activate Ctrl
    Ctrl->>Svc: performCheckIn(10, [2], declarations)
    activate Svc
    
    Note over Svc, RoomRepo: Sử dụng Pessimistic Lock khóa phòng số 2 tránh trùng
    Svc->>RoomRepo: findAvailableRoomsForUpdate(2)
    RoomRepo-->>Svc: Room (Status: AVAILABLE)
    
    Svc->>DB: INSERT INTO room_booking_detail (booking_id, room_id)
    Svc->>DB: INSERT INTO room_guest_declaration (guest_full_name, id_passport_encrypted)
    Svc->>DB: UPDATE room SET status = 'OCCUPIED' WHERE room_id = 2
    Svc->>DB: UPDATE room_booking SET status = 'CHECKED_IN' WHERE booking_id = 10
    
    DB-->>Svc: Hoàn tất cập nhật
    Svc-->>Ctrl: BookingResponseDTO (Status: CHECKED_IN)
    deactivate Svc
    Ctrl-->>Staff: HTTP 200 OK (Check-In thành công, Giao chìa khóa phòng)
    deactivate Ctrl
```

### 6.4. Quy trình 4: Quản lý Trạng thái Phòng/Villa vật lý (UC09)
```mermaid
sequenceDiagram
    autonumber
    actor Staff as Lễ tân / Buồng phòng
    participant Ctrl as RoomController
    participant Svc as RoomServiceImpl
    participant Repo as RoomRepository

    Staff->>Ctrl: PATCH /api/rooms/2/status (Status: MAINTENANCE)
    activate Ctrl
    Ctrl->>Svc: updateRoomStatus(2, "MAINTENANCE")
    activate Svc
    Svc->>Repo: save()
    Repo-->>Svc: Room (Status: MAINTENANCE)
    deactivate Svc
    Svc-->>Ctrl: RoomDTO
    Ctrl-->>Staff: HTTP 200 OK + Trạng thái phòng được cập nhật trực quan trên sơ đồ
    deactivate Ctrl
```

### 6.5. Quy trình 5: Xem Lịch trình & Hành trình Timeline của Khách (UC10)
```mermaid
sequenceDiagram
    autonumber
    actor Guest as Khách hàng
    participant Ctrl as RoomBookingController
    participant Svc as RoomBookingServiceImpl
    participant DB as Database

    Guest->>Ctrl: GET /api/bookings/10/itinerary
    activate Ctrl
    Ctrl->>Svc: getItineraryTimeline(10)
    activate Svc
    Svc->>DB: Lấy thông tin phòng, lịch đặt Spa, lịch món ăn hằng ngày
    DB-->>Svc: Dữ liệu đặt lịch tổng quan
    Svc->>Svc: Sắp xếp theo trình tự thời gian sinh hoạt (Check-In -> Spa -> Món ăn -> Check-Out)
    Svc-->>Ctrl: ItineraryDTO
    deactivate Svc
    Ctrl-->>Guest: HTTP 200 OK + JSON lịch trình nghỉ dưỡng dạng trục thời gian (Timeline UI)
    deactivate Ctrl
```

---

### 6.6. Sơ đồ trạng thái Đặt phòng (RoomBooking State Machine)

```mermaid
stateDiagram-v2
    [*] --> PENDING : Khách hàng gửi yêu cầu đặt lịch
    PENDING --> CONFIRMED : Thanh toán thành công 30% cọc (VNPay)
    PENDING --> CANCELLED : Hết hạn thanh toán (sau 15 phút)
    CONFIRMED --> CHECKED_IN : Lễ tân check-in & gán phòng (UC08)
    CONFIRMED --> CANCELLED : Khách báo hủy trước giờ G
    CHECKED_IN --> CHECKED_OUT : Thanh toán nốt 70% & Trả phòng
```

### 6.7. Sơ đồ trạng thái Villa vật lý (Physical Room State Machine)

```mermaid
stateDiagram-v2
    [*] --> AVAILABLE : Phòng mới dọn dẹp sạch sẽ
    AVAILABLE --> OCCUPIED : Khách check-in thành công (gán phòng)
    OCCUPIED --> DIRTY : Khách check-out rời đi
    DIRTY --> AVAILABLE : Nhân viên buồng phòng dọn dẹp xong
    AVAILABLE --> MAINTENANCE : Phát hiện hỏng hóc cần sửa chữa
    MAINTENANCE --> AVAILABLE : Sửa chữa hoàn tất
```

---

## 7. Domain Event Catalog

| Event Name | Trigger | Publisher | Subscriber(s) | Payload Schema | Async? |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `BookingConfirmed` | Giao dịch cọc thành công, xác thực đặt phòng | `InvoiceServiceImpl` | `RoomBookingServiceImpl` | `bookingId`, `userId`, `totalDeposit`, `status: CONFIRMED` | No |
| `BookingCheckedIn` | Lễ tân hoàn tất gán phòng và thủ tục check-in | `RoomBookingServiceImpl` | `NotificationService`, `SpaScheduler` | `bookingId`, `rooms: [Villa-101]`, `checkInTime` | Yes |
| `RoomStatusChanged` | Trạng thái vật lý của phòng thay đổi | `RoomServiceImpl` | `FrontendWebSocketHandler` | `roomId`, `roomNumber`, `oldStatus`, `newStatus` | Yes |

---

## 8. Interface Specification (Đặc tả Giao diện)

### 8.1. Service Interface `RoomBookingService.java`

```java
package fu.se.smms.service;

import fu.se.smms.dto.BookingRequestDTO;
import fu.se.smms.dto.BookingResponseDTO;
import fu.se.smms.dto.ItineraryDTO;
import fu.se.smms.dto.GuestDeclarationDTO;
import java.time.LocalDate;
import java.util.List;

public interface RoomBookingService {
    
    // UC07: Đăng ký đặt phòng kèm gói trị liệu
    BookingResponseDTO createBooking(BookingRequestDTO dto);
    
    // UC08: Lấy danh sách dự kiến check-in trong ngày
    List<BookingResponseDTO> getExpectedArrivals(LocalDate date);
    
    // UC08: Thực hiện Check-in, gán phòng vật lý và khai báo tạm trú
    BookingResponseDTO performCheckIn(Integer bookingId, List<Integer> roomIdList, List<GuestDeclarationDTO> declarations);
    
    // UC10: Lấy toàn bộ lịch trình thời gian nghỉ dưỡng của khách
    ItineraryDTO getItineraryTimeline(Integer bookingId);
}
```

---

## 9. API Specification

### 9.1. Endpoints Table

| Method | Path | Auth Level | Required Roles | Rate Limit | Idempotent? |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **GET** | `/api/packages` | Public | None | 300/min | Yes |
| **POST** | `/api/bookings` | JWT Bearer | `CUSTOMER` | 20/min | No |
| **GET** | `/api/bookings/expected-arrivals` | JWT Bearer | `RECEPTIONIST`, `MANAGER` | 100/min | Yes |
| **POST** | `/api/bookings/{id}/check-in` | JWT Bearer | `RECEPTIONIST` | 50/min | No |
| **PATCH** | `/api/rooms/{id}/status` | JWT Bearer | `RECEPTIONIST`, `MANAGER` | 100/min | Yes |
| **GET** | `/api/bookings/{id}/itinerary` | JWT Bearer | `CUSTOMER` (Own), `RECEPTIONIST` | 200/min | Yes |

### 9.2. Request / Response Schemas

#### POST `/api/bookings/{id}/check-in` (Thực hiện Check-In & Gán phòng)
##### Request Body:
```json
{
  "roomIds": [2],
  "declarations": [
    {
      "guestFullName": "Trần Khách Hàng",
      "guestIdPassport": "B1234567"
    }
  ]
}
```

##### Response — 200 OK:
```json
{
  "bookingId": 10,
  "status": "CHECKED_IN",
  "assignedRooms": [
    {
      "roomId": 2,
      "roomNumber": "Villa-101",
      "status": "OCCUPIED"
    }
  ],
  "checkInDate": "2026-06-12T14:00:00",
  "checkOutDate": "2026-06-17T12:00:00"
}
```

---

## 10. Bảng mã lỗi (Error Codes)

| Code | HTTP Status | Message (EN) | Message (VI) | Trigger Condition |
| :--- | :---: | :--- | :--- | :--- |
| `BKG-001` | 404 | Booking not found | Đơn đặt phòng không tồn tại | Tìm chi tiết booking theo ID không hợp lệ. |
| `BKG-002` | 409 | Room already occupied | Phòng đã có khách lưu trú | Khi lễ tân gán phòng đã bị đổi sang OCCUPIED trước đó. |
| `BKG-003` | 400 | Invalid dates selection | Lựa chọn ngày không hợp lệ | Ngày check-out trước check-in hoặc đặt ngày trong quá khứ. |
| `BKG-004` | 409 | Deposit not fully paid | Tiền đặt cọc chưa được thanh toán đủ | Thực hiện check-in cho booking PENDING chưa chuyển sang CONFIRMED. |

---

## 11. Quy trình Triển khai (Step-by-Step)
1. Chạy các scripts khởi tạo dữ liệu phòng (`dbo.room_type` và `dbo.room`) trong file `resort_spa_db.sql`.
2. Kiểm tra sự tồn tại của thư viện mã hóa mật khẩu và thông tin PII (thư viện `AES-256` hoặc Spring Crypto).
3. Đảm bảo cấu hình CORS trên backend cho phép nhận yêu cầu từ Dashboard của Lễ tân (cổng `5173`).

---

## 12. Rollback & Incident Runbook
* **Sự cố trùng lặp gán phòng**: Nếu có xung đột dữ liệu dẫn đến 2 booking gán chung phòng, ngay lập tức kiểm tra bằng SQL:
  ```sql
  SELECT room_id, COUNT(booking_id) 
  FROM dbo.room_booking_detail bd
  INNER JOIN dbo.room_booking b ON b.booking_id = bd.booking_id
  WHERE b.status = 'CHECKED_IN'
  GROUP BY room_id HAVING COUNT(booking_id) > 1;
  ```
* **Cách khắc phục**: Thực hiện đổi một trong các booking sang mã phòng trống khác và set trạng thái phòng cũ bị lỗi về `AVAILABLE` để dọn dẹp dữ liệu.

---

## 13. Phương pháp Xác minh

### 13.1. Database Integrity Verification
```sql
-- Xác minh trạng thái phòng đã tự động chuyển sang OCCUPIED sau khi check-in thành công
SELECT r.room_number, r.status 
FROM dbo.room r
WHERE r.room_id = 2; -- Expected: OCCUPIED

-- Kiểm tra thông tin Passport đã được mã hóa trong bảng tạm trú
SELECT guest_full_name, guest_id_passport_encrypted 
FROM dbo.room_guest_declaration
WHERE booking_detail_id = (SELECT detail_id FROM dbo.room_booking_detail WHERE booking_id = 10);
-- Expected: Giá trị guest_id_passport_encrypted hiển thị dạng chuỗi mã hóa, không hiển thị rõ ký tự thường.
```

---
---

# PHẦN 2: TEST-DRIVEN DEVELOPMENT SPECIFICATION (TDD) v1.0
## MẪU ĐẶC TẢ KIỂM THỬ HƯỚNG PHÁT TRIỂN

* **Document ID**: FPT-EDU-TDD-M02-002
* **Version**: 1.0
* **Date**: 2026-06-12
* **Status**: Approved
* **Standard**: ISO/IEC/IEEE 29119-3:2021
* **Author**: Antigravity AI — Pair Programmer

---

## 1. Thông tin Module

| Field | Value |
| :--- | :--- |
| **Feature / Gap ID** | GAP-M02-FULL |
| **Module** | Retreat Package & Accommodation Booking Module |
| **Priority** | 🔴 P0 (Quy trình kinh doanh lỗi của Resort) |
| **Data Classification** | Sensitive-PII |
| **Compliance Scope** | Luật tạm trú Công an, Nghị định 356/2025/NĐ-CP |

---

## 2. Logic Issues Resolved

| # | Spec gốc / Thiết kế ban đầu | Thực tế Codebase / Schema | Cách xử lý trong Test Cases |
| :--- | :--- | :--- | :--- |
| **L1** | Check-in cho phép gán bất kì phòng nào trong DB. | Chỉ được gán phòng trống thuộc đúng hạng phòng (Room Type) đã đặt trước hoặc nâng cấp (Upgrade). | Viết test case chặn check-in nếu chọn phòng sai loại phòng hoặc phòng đang bận/bảo trì. |
| **L2** | Khai báo Passport dạng Plaintext. | Vi phạm luật an toàn thông tin cá nhân nhạy cảm của Decree 356. | Ép buộc mã hóa AES-256 dữ liệu đầu vào trước khi lưu vào bảng `guest_declaration` và xác minh qua Assert. |

---

## 3. Test Design Specification (TDS)

### TDS-01 — Scope / Phạm vi kiểm thử
Kiểm thử tích hợp giả lập (Integration & Mock Testing) trên tầng Controller của `RoomBooking` và `Room` bằng MockMvc để verify trạng thái, dữ liệu và tính an toàn tranh chấp (Concurrency Lock).

---

## 4. Test Case Specification

### `M02-TC-001` — Lọc danh mục gói trị liệu theo Goal (UC06)
* **TDD Phase**: 🟢 PASS
* **Expected Result**: Trả về danh sách gói dưỡng sinh đã được lọc đúng mục tiêu.

### `M02-TC-002` — Đặt phòng và thanh toán cọc 30% bảo mật (UC07)
* **TDD Phase**: 🟢 PASS
* **Expected Result**: Khởi tạo hóa đơn cọc, tính đúng 30% giá trị gói, trả về đường dẫn VNPay chứa mã ký số an toàn.

### `M02-TC-003` — Lễ tân thực hiện Check-In gán phòng vật lý thành công (UC08)
* **Severity**: CRITICAL
* **Feature Under Test**: `RoomBookingServiceImpl.performCheckIn()`
* **Test File**: `fu.se.smms.service.RoomBookingServiceTest`
* **TDD Phase**: 🟢 PASS

#### Preconditions:
- Booking ID = 10 ở trạng thái `CONFIRMED`.
- Phòng ID = 2 đang ở trạng thái `AVAILABLE`.

#### Test Steps:
1. Gửi dữ liệu check-in (BookingId=10, RoomId=[2], Guest info).
2. Kiểm tra trạng thái Booking và trạng thái Room sau khi thực thi.

#### Expected Result (PASS):
- Trạng thái Booking chuyển sang `CHECKED_IN`.
- Trạng thái phòng ID = 2 chuyển sang `OCCUPIED`.
- Bản ghi `room_guest_declaration` được lưu thành công kèm mã hóa Passport.

---

### `M02-TC-004` — Cập nhật trạng thái dọn dẹp/bảo trì phòng của Lễ tân (UC09)
* **TDD Phase**: 🟢 PASS
* **Expected Result**: Gọi API đổi phòng sang `MAINTENANCE` thành công, các API check-in gán phòng đó lập tức bị từ chối.

### `M02-TC-005` — Khách hàng xem lịch trình nghỉ dưỡng trục thời gian (UC10)
* **TDD Phase**: 🟢 PASS
* **Expected Result**: Nhận trục lịch trình sắp xếp tuần tự các mốc Check-In, lịch tập yoga, lịch ăn uống, lịch massage đá nóng, lịch check-out rõ ràng.

---

## 5. Red-Green-Refactor Tracker

| TC ID | Test File | 🔴 RED confirmed | 🟢 GREEN (commit) | 🔵 REFACTOR note |
| :--- | :--- | :---: | :--- | :--- |
| `M02-TC-001` | `RetreatPackageControllerTest` | ✅ | Passed | Sử dụng ElementCollection. |
| `M02-TC-002` | `InvoiceServiceImplTest` | ✅ | Passed | Verify signature. |
| `M02-TC-003` | `RoomBookingServiceTest` | ✅ | Passed | Tích hợp Pessimistic Lock & Mã hóa AES-256-GCM. |
| `M02-TC-004` | `RoomServiceTest` | ✅ | Passed | Cập nhật và lưu trạng thái phòng. |
| `M02-TC-005` | `RoomBookingServiceTest` | ✅ | Passed | Timeline mapping sắp xếp theo trình tự thời gian. |

---

## 6. Entry / Exit Criteria
- **Entry**: Schema DB hoàn chỉnh cho buồng phòng, đặt phòng và tạm trú đã chạy thành công.
- **Exit**: 100% các Test cases liên quan tới 5 Use cases (UC06 - UC10) đều chuyển sang màu xanh lá cây 🟢.

---

## 7. Rollback Plan
```bash
# Revert implementation files
git checkout -- Backend/src/main/java/fu/se/smms/service/impl/RoomBookingServiceImpl.java
git checkout -- Backend/src/test/java/fu/se/smms/service/impl/RoomBookingServiceTest.java
```
