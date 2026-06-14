# ENGINEERING DOCUMENT STANDARD (EDS) v2.0

## Quy chuẩn Tài liệu Kỹ thuật và Đặc tả Hiện thực hóa - Module 2: Retreat Package & Accommodation Booking

| Field | Value |
| :--- | :--- |
| **Document ID** | NSRMS-BOOKING-IMP-002 |
| **Version** | 1.0 |
| **Date** | 2026-06-14 |
| **Status** | Approved |
| **Document Owner** | Student 2 - Backend Developer |
| **Author** | Student 2 & Codex |
| **Reviewed by** | Tech Lead |
| **DPO Sign-off** | [x] Approved — 2026-06-14 — DPO Officer *(bắt buộc vì lưu trữ dữ liệu PII CCCD/Passport)* |
| **Approved by** | Principal Architect |
| **Last Review** | 2026-06-14 |
| **Based on EDS** | v2.0 |

---

## CHANGELOG

> **Policy 4.4 — Immutable History**: Không bao giờ xóa thông tin cũ. Mọi thay đổi phải ghi vào bảng này.

| Ngày | Người thực hiện | Nội dung thay đổi |
| :--- | :--- | :--- |
| 2026-06-14 | Student 2 & Codex | Tạo tài liệu thiết kế đặc tả chi tiết đầu tiên cho Module 2 |

---

## MỤC LỤC

1. [Tổng quan Module](#1-tổng-quan-module)
2. [Ma trận Truy vết (Traceability Matrix)](#2-ma-trận-truy-vết-traceability-matrix)
3. [Architecture Decision Records (ADR)](#3-architecture-decision-records-adr)
4. [Non-Functional Requirements & SLA](#4-non-functional-requirements--sla)
5. [Static Modeling (Mô hình Tĩnh)](#5-static-modeling-mô-hình-tĩnh)
6. [Dynamic Modeling (Mô hình Động)](#6-dynamic-modeling-mô-hình-động)
7. [Domain Event Catalog](#7-domain-event-catalog)
8. [Interface Specification (Đặc tả Giao diện)](#8-interface-specification-đặc-tả-giao-diện)
9. [API Specification](#9-api-specification)
10. [Bảng mã lỗi (Error Codes)](#10-bảng-mã-lỗi-error-codes)
11. [Quy trình Triển khai (Step-by-Step)](#11-quy-trình-triển-khai-step-by-step)
12. [Rollback & Incident Runbook](#12-rollback--incident-runbook)
13. [Kịch bản Kiểm thử Chi tiết](#13-kịch-bản-kiểm-thử-chi-tiết)
14. [Phương pháp Xác minh](#14-phương-pháp-xác-minh)
15. [Mẫu thử thực tế (API Verification Samples)](#15-mẫu-thử-thực-tế-api-verification-samples)
16. [Bảng tổng hợp phân quyền (Authorization Matrix)](#16-bảng-tổng-hợp-phân-quyền-authorization-matrix)
17. [Phụ lục](#phụ-lục)

---

## 1. Tổng quan Module

> Mô tả ngắn gọn mục đích của module, phạm vi nghiệp vụ và lý do tồn tại.

Module 2 chịu trách nhiệm quản lý thông tin các gói nghỉ dưỡng kết hợp trị liệu (Retreat Packages), đăng ký đặt phòng nghỉ dưỡng (Accommodation Booking), tiếp nhận khách và làm thủ tục nhận phòng vật lý (Check-In) kết hợp khai báo tạm trú cho công an, quản lý trạng thái các phòng/villa trong resort, và hiển thị lịch trình hoạt động chi tiết (itinerary timeline) cho khách hàng trong suốt thời gian lưu trú.

| Field | Value |
| :--- | :--- |
| **Module Name** | Retreat Package & Accommodation Booking |
| **Bounded Context** | Wellness Retreat Booking & Front Desk Operations |
| **Data Classification** | PII / Sensitive-PII *(chứa CCCD/Passport mã hóa, thông tin liên lạc của khách)* |
| **Compliance Scope** | Nghị định 356/2025/NĐ-CP (Bảo vệ dữ liệu cá nhân), Luật tạm trú |
| **Upstream Dependencies** | `User`, `RoomType`, `Room` |
| **Downstream Consumers** | `Invoice` (Module 3 - Payment & Billing), `SpaBooking` & `FoodOrder` |

---

## 2. Ma trận Truy vết (Traceability Matrix)

> Ánh xạ trực tiếp: `[Mã yêu cầu]` &rarr; `[Thành phần Code]` &rarr; `[Mục tiêu Tuân thủ]`.

| Requirement ID | Loại (BR/ADR/US) | Mô tả yêu cầu | Thành phần Code | Compliance Target | ADR liên quan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| US-BKG-006 | User Story | Tìm kiếm và lọc gói trị liệu theo mục tiêu sức khỏe (Weight Loss, Stress Relief, Yoga,...) | `RetreatPackageController.getPackages()`, `RetreatPackageServiceImpl.getPackagesByGoal()` | Trải nghiệm khách hàng | ADR-001 |
| US-BKG-007 | User Story | Đặt phòng kèm gói trị liệu, chọn ngày, loại villa và tính toán số tiền đặt cọc 30% | `RoomBookingController.createBooking()`, `RoomBookingServiceImpl.createBooking()` | Đặt cọc phòng đảm bảo | ADR-002 |
| US-BKG-008 | User Story | Lễ tân xem danh sách dự kiến nhận phòng trong ngày và làm thủ tục check-in (gán phòng vật lý, khai báo CCCD/Passport) | `RoomBookingController.performCheckIn()`, `RoomBookingServiceImpl.performCheckIn()` | Thủ tục hành chính & An ninh | ADR-003 |
| US-BKG-009 | User Story | Lễ tân quản lý trạng thái vật lý của phòng/villa (`AVAILABLE`, `OCCUPIED`, `MAINTENANCE`, `DIRTY`) | `RoomController.updateRoomStatus()`, `RoomServiceImpl.updateRoomStatus()` | Vận hành buồng phòng | — |
| US-BKG-010 | User Story | Khách hàng tra cứu lịch trình chăm sóc sức khỏe chi tiết (itinerary) theo mã đặt phòng hoặc số điện thoại | `RoomBookingController.getItinerary()`, `RoomBookingServiceImpl.getItineraryTimeline()` | Trải nghiệm dịch vụ | — |
| SEC-BKG-001 | Security | Mã hóa thông tin cá nhân nhạy cảm (Passport/CCCD) của khách khai báo khi check-in | `EncryptionUtils.encrypt()`, `RoomGuestDeclaration` | Nghị định 356/2025/NĐ-CP | ADR-004 |

---

## 3. Architecture Decision Records (ADR)

### ADR-001 - Lọc Retreat Package trực tiếp tại Database bằng Goal Column

| Field | Value |
| :--- | :--- |
| **Status** | Accepted |
| **Deciders** | Student 2, Principal Architect |
| **Date** | 2026-06-14 |

#### Bối cảnh (Context)
Các gói nghỉ dưỡng dưỡng sinh có các thuộc tính mục đích điều trị chuyên biệt. Cần cung cấp khả năng tìm kiếm nhanh theo từng mục tiêu sức khỏe cho khách hàng ở trang chủ.

#### Quyết định (Decision)
Thêm trường `goal` vào bảng `retreat_package` và thực hiện truy vấn SQL thông qua JPA `findByGoal` để tránh tải toàn bộ dữ liệu lên memory.

---

### ADR-002 - Cách tính Tiền đặt cọc 30% khi Đặt phòng kèm Gói

| Field | Value |
| :--- | :--- |
| **Status** | Accepted |
| **Deciders** | Student 2, Business Lead |
| **Date** | 2026-06-14 |

#### Bối cảnh (Context)
Resort cần đảm bảo khách hàng thanh toán trước 30% tổng giá trị đặt phòng (đã bao gồm thuế VAT 10% và các dịch vụ tùy chọn kèm theo) để chuyển trạng thái từ `PENDING` sang `CONFIRMED`.

#### Quyết định (Decision)
Khi tạo đặt phòng (`createBooking`), hệ thống sẽ tính:
`basePrice` = Gói trị liệu (nếu chọn gói) hoặc (Giá phòng loại Villa * Số đêm).
`servicesPrice` = Tổng giá các dịch vụ chọn thêm (Spa, Yoga, Đưa đón, Bữa ăn...).
`totalBeforeVat` = `basePrice` + `servicesPrice`.
`totalWithVat` = `totalBeforeVat` * 1.10.
`totalDeposit` = `totalWithVat` * 0.30 (làm tròn 2 chữ số thập phân).
Thông tin cọc sẽ được lưu vào trường `total_deposit` trong bảng `room_booking`.

---

### ADR-003 - Khóa phòng Vật lý và Gán Check-in Đồng thời (Pessimistic Locking Simulation)

| Field | Value |
| :--- | :--- |
| **Status** | Accepted |
| **Deciders** | Tech Lead, Principal Architect |
| **Date** | 2026-06-14 |

#### Bối cảnh (Context)
Tránh việc hai nhân viên lễ tân gán trùng một phòng vật lý đang `AVAILABLE` cho hai khách check-in cùng lúc tại quầy.

#### Quyết định (Decision)
Sử dụng truy vấn native query kèm mệnh đề khóa dòng `WITH (UPDLOCK, ROWLOCK)` trong SQL Server khi thực hiện gán phòng để đảm bảo tính nhất quán (Concurrency Control).

---

### ADR-004 - Mã hóa PII (CCCD/Passport) bằng AES-256

| Field | Value |
| :--- | :--- |
| **Status** | Accepted |
| **Deciders** | Security Officer, DPO |
| **Date** | 2026-06-14 |

#### Bối cảnh (Context)
Khai báo tạm trú bắt buộc phải thu thập số CCCD/Passport của khách lưu trú. Tuy nhiên, lưu trữ dưới dạng text thuần có nguy cơ rò rỉ dữ liệu, vi phạm Nghị định 356/2025/NĐ-CP.

#### Quyết định (Decision)
Mã hóa một chiều đối xứng AES-256 đối với trường `guest_id_passport` trước khi lưu vào cột `guest_id_passport_encrypted` tại bảng `room_guest_declaration` thông qua `EncryptionUtils`. Khóa đối xứng được cấu hình từ biến môi trường.

---

## 4. Non-Functional Requirements & SLA

### 4.1. Performance & Availability

| Category | Requirement | Target SLA | Measurement Method | Compliance Basis |
| :--- | :--- | :--- | :--- | :--- |
| Latency | Tra cứu danh sách phòng trống & gói | < 200ms | JMeter load test | Trải nghiệm khách hàng |
| Latency | API thực hiện Check-in kèm mã hóa | < 400ms | JMeter load test | Trải nghiệm Lễ tân |
| Throughput | Đồng thời thực hiện Check-in | 100 req/s | Load test | Giờ cao điểm check-in (14:00) |

### 4.2. Data Integrity & Security

| Category | Requirement | Target | Verification Method | Compliance Basis |
| :--- | :--- | :--- | :--- | :--- |
| Security | Mã hóa dữ liệu CCCD/Passport | AES-256 | Kiểm tra raw db | NĐ 356/2025/NĐ-CP |
| Integrity | Trạng thái phòng trùng lặp | 0 trường hợp | Ràng buộc duy nhất & Lock | Phòng không bị overbook |
| Auditability | Ghi nhận thời điểm check-in | Khớp thời gian thực | `declared_at` timestamp | Khai báo công an |

---

## 5. Static Modeling (Mô hình Tĩnh)

### 5.1. Class Diagram (PlantUML)

```plantuml
@startuml
class User {
  -Integer userId
  -String fullName
  -String phone
  -String email
}

class RoomType {
  -Integer roomTypeId
  -String typeName
  -BigDecimal basePrice
  -Integer capacity
}

class Room {
  -Integer roomId
  -RoomType roomType
  -String roomNumber
  -String status
}

class RetreatPackage {
  -Integer packageId
  -String packageName
  -String description
  -BigDecimal basePrice
  -String duration
  -String goal
  -List<String> highlights
  -List<String> features
}

class RoomBooking {
  -Integer bookingId
  -User user
  -Integer packageId
  -Integer roomTypeId
  -LocalDateTime checkInDate
  -LocalDateTime checkOutDate
  -String status
  -BigDecimal totalDeposit
  -LocalDateTime createdAt
}

class RoomBookingDetail {
  -Integer detailId
  -RoomBooking roomBooking
  -Room room
  -BigDecimal priceAtBooking
}

class RoomGuestDeclaration {
  -Integer declarationId
  -RoomBookingDetail roomBookingDetail
  -String guestFullName
  -String guestIdPassportEncrypted
  -LocalDateTime declaredAt
}

RoomBooking "many" --> "1" User
RoomBookingDetail "many" --> "1" RoomBooking
RoomBookingDetail "many" --> "1" Room
RoomGuestDeclaration "many" --> "1" RoomBookingDetail
Room "many" --> "1" RoomType
@enduml
```

### 5.2. Data Structure (JPA Mappings - SQL Server representation)

```sql
CREATE TABLE dbo.retreat_package (
    package_id INT IDENTITY(1,1) PRIMARY KEY,
    package_name NVARCHAR(255) NOT NULL,
    description NVARCHAR(1000),
    base_price DECIMAL(15,2),
    duration NVARCHAR(50),
    goal NVARCHAR(100),
    image_url NVARCHAR(500)
);

CREATE TABLE dbo.room (
    room_id INT IDENTITY(1,1) PRIMARY KEY,
    room_type_id INT NOT NULL,
    room_number VARCHAR(50) NOT NULL UNIQUE,
    status VARCHAR(50) NOT NULL -- 'AVAILABLE', 'OCCUPIED', 'MAINTENANCE', 'DIRTY'
);

CREATE TABLE dbo.room_booking (
    booking_id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT NOT NULL,
    package_id INT,
    room_type_id INT,
    check_in_date DATETIME NOT NULL,
    check_out_date DATETIME NOT NULL,
    status VARCHAR(50) NOT NULL, -- 'PENDING', 'CONFIRMED', 'CHECKED_IN', 'CHECKED_OUT', 'CANCELLED'
    total_deposit DECIMAL(15,2) NOT NULL,
    created_at DATETIME NOT NULL
);

CREATE TABLE dbo.room_booking_detail (
    detail_id INT IDENTITY(1,1) PRIMARY KEY,
    booking_id INT NOT NULL,
    room_id INT NOT NULL,
    price_at_booking DECIMAL(15,2) NOT NULL
);

CREATE TABLE dbo.room_guest_declaration (
    declaration_id INT IDENTITY(1,1) PRIMARY KEY,
    booking_detail_id INT NOT NULL,
    guest_full_name NVARCHAR(255) NOT NULL,
    guest_id_passport_encrypted VARCHAR(MAX) NOT NULL,
    declared_at DATETIME NOT NULL
);
```

---

## 6. Dynamic Modeling (Mô hình Động)

### 6.1. Sequence Diagram — Happy Path Check-In

```plantuml
@startuml
actor Receptionist
participant RoomBookingController
participant RoomBookingServiceImpl
participant RoomRepository
participant RoomBookingDetailRepository
participant RoomGuestDeclarationRepository
database SQLServer

Receptionist -> RoomBookingController: POST /bookings/{id}/check-in\n{roomIds: [101], declarations: [...]}
activate RoomBookingController
RoomBookingController -> RoomBookingServiceImpl: performCheckIn(id, roomIds, declarations)
activate RoomBookingServiceImpl

RoomBookingServiceImpl -> RoomRepository: findAvailableRoomsForUpdate(typeId)
activate RoomRepository
RoomRepository -> SQLServer: SELECT ... WITH (UPDLOCK)
SQLServer --> RoomRepository: List<Room>
deactivate RoomRepository

RoomBookingServiceImpl -> RoomRepository: save(room.status = 'OCCUPIED')
RoomBookingServiceImpl -> RoomBookingDetailRepository: save(detail)
RoomBookingServiceImpl -> RoomGuestDeclarationRepository: save(encrypted_declaration)
RoomBookingServiceImpl -> RoomBookingServiceImpl: booking.status = 'CHECKED_IN'

RoomBookingController --> Receptionist: 200 OK (BookingResponseDTO)
deactivate RoomBookingServiceImpl
deactivate RoomBookingController
@enduml
```

### 6.2. State Machine (Vòng đời của Phòng và Booking)

```plantuml
@startuml
state "Room Statuses" as RoomState {
  [*] --> AVAILABLE
  AVAILABLE --> OCCUPIED : performCheckIn()
  OCCUPIED --> DIRTY : checkOut() / roomRelease
  DIRTY --> AVAILABLE : cleanRoom()
  AVAILABLE --> MAINTENANCE : startMaintenance()
  MAINTENANCE --> AVAILABLE : finishMaintenance()
}

state "Booking Statuses" as BookingState {
  [*] --> PENDING : createBooking()
  PENDING --> CONFIRMED : payDeposit() (from Invoice module)
  CONFIRMED --> CHECKED_IN : performCheckIn()
  CHECKED_IN --> CHECKED_OUT : performCheckOut()
  PENDING --> CANCELLED : cancel()
}
@enduml
```

---

## 7. Domain Event Catalog

Hiện tại hệ thống thực hiện xử lý đồng bộ. Dưới đây là danh sách event thiết kế mở rộng:

| Event Name | Trigger | Publisher | Subscriber(s) | Payload Schema | Async? |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `BookingCreated` | Yêu cầu đặt phòng mới được tạo | `RoomBookingServiceImpl` | `InvoiceServiceImpl` | `bookingId, totalDeposit, userId` | Yes |
| `RoomCheckedIn` | Khách làm thủ tục nhận phòng thành công | `RoomBookingServiceImpl` | `NotificationService`, `PoliceDeclarationService` | `bookingId, roomNumbers, guestInfo` | Yes |

---

## 8. Interface Specification (Đặc tả Giao diện)

### 8.1. Service Interface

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

    // UC10: Tìm lịch trình theo số điện thoại
    ItineraryDTO getItineraryTimelineByPhone(String phone);
}
```

---

## 9. API Specification

### 9.1. Endpoints Table

| Method | Path | Auth Level | Required Roles | Rate Limit | Idempotent? |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **GET** | `/packages` | Public | Anyone | 300/min | Yes |
| **POST** | `/bookings` | JWT Bearer | `CUSTOMER`, `RECEPTIONIST` | 60/min | No |
| **GET** | `/bookings/expected-arrivals` | JWT Bearer | `RECEPTIONIST`, `MANAGER` | 200/min | Yes |
| **POST** | `/bookings/:id/check-in` | JWT Bearer | `RECEPTIONIST` | 100/min | Yes |
| **GET** | `/bookings/:id/itinerary` | JWT Bearer | `CUSTOMER`, `RECEPTIONIST` | 300/min | Yes |
| **PATCH** | `/rooms/:id/status` | JWT Bearer | `RECEPTIONIST`, `MANAGER` | 100/min | Yes |

---

## 10. Bảng mã lỗi (Error Codes)

| Code | HTTP Status | Message (VI) | Trigger Condition |
| :--- | :---: | :--- | :--- |
| `BKG-001` | 404 | Không tìm thấy tài nguyên (User/Room/Booking) | Id truyền lên không tồn tại trong DB |
| `BKG-002` | 409 | Phòng vật lý đang bận hoặc bảo trì | Gán phòng đã ở trạng thái `OCCUPIED` hoặc `MAINTENANCE` |
| `BKG-003` | 400 | Dữ liệu đầu vào không hợp lệ | Ngày check-out trước check-in hoặc status sai định dạng |
| `BKG-004` | 409 | Đặt phòng chưa được xác nhận thanh toán đặt cọc | Trạng thái đặt phòng khác `CONFIRMED` khi thực hiện check-in |

---

## 11. Quy trình Triển khai (Step-by-Step)

### 11.1. Prerequisites
- [x] Tạo các bảng dữ liệu `room`, `room_booking`, `room_booking_detail`, `room_guest_declaration`
- [x] Đăng ký mã hóa thông tin đối xứng AES trong file config: `app.security.encryption-key`

### 11.2. Pre-Migration Checklist
- [x] Đã chạy script database từ `SQL_DB_RESORT_SPA/resort_spa_db.sql`

### 11.3. Execution
```bash
# Compile dự án Spring Boot
mvn clean package -DskipTests

# Chạy dự án
mvn spring-boot:run
```

---

## 12. Rollback & Incident Runbook

### 12.1. Trigger Conditions
- Tỷ lệ lỗi gán phòng (Check-in) thất bại đột biến > 10% trong vòng 10 phút.
- Khách hàng không thể tra cứu được Itinerary do truy vấn SQL bị nghẽn deadlock.
- Rò rỉ dữ liệu CCCD do hàm mã hóa `EncryptionUtils` bị lỗi crash hoặc key bị cấu hình sai.

### 12.2. Rollback Procedure
```bash
# Khôi phục trạng thái code trước khi thay đổi
git checkout HEAD~1
mvn clean package
```

---

## 13. Kịch bản Kiểm thử Chi tiết

### 13.1. Unit Tests

#### `TC-UNIT-001` — Check-in phòng vật lý thành công
- **Feature**: Check-in
- **Scenario**: Happy path
  - Given: Đặt phòng có ID là `1` đang ở trạng thái `CONFIRMED`.
  - When: Gọi service `performCheckIn` với danh sách phòng `[101]` (trạng thái phòng đang là `AVAILABLE`) và thông tin khai báo CCCD của khách hàng.
  - Then: Trạng thái đặt phòng chuyển sang `CHECKED_IN`, trạng thái phòng `101` chuyển sang `OCCUPIED`, và một bản ghi khai báo tạm trú được tạo với CCCD đã được mã hóa.

#### `TC-UNIT-002` — Check-in thất bại do phòng không trống
- **Feature**: Check-in
- **Scenario**: Error path
  - Given: Phòng `102` đang có trạng thái `OCCUPIED`.
  - When: Gọi service `performCheckIn` để nhận phòng `102`.
  - Then: Ném lỗi `BusinessException` với mã lỗi `BKG-002` (Conflict).

---

## 14. Phương pháp Xác minh

### 14.1. Database Inspection
```sql
-- Kiểm tra trạng thái đặt phòng sau check-in
SELECT status, total_deposit FROM dbo.room_booking WHERE booking_id = 1;

-- Kiểm tra xem số CCCD/Passport của khách có bị lưu plaintext không
SELECT guest_full_name, guest_id_passport_encrypted FROM dbo.room_guest_declaration;
-- Kết quả mong đợi: Cột guest_id_passport_encrypted phải là chuỗi hexa/base64 đã được mã hóa (AES-256)
```

---

## 15. Mẫu thử thực tế (API Verification Samples)

### 15.1. Happy Path Check-In
```bash
curl -X POST http://localhost:8080/api/bookings/1/check-in \
  -H "Content-Type: application/json" \
  -d '{
    "roomIds": [1],
    "declarations": [
      {
        "guestFullName": "Nguyen Van A",
        "guestIdPassport": "012345678912"
      }
    ]
  }'
```
##### Expected Response (200 OK):
```json
{
  "bookingId": 1,
  "status": "CHECKED_IN",
  "assignedRooms": [
    {
      "roomId": 1,
      "roomNumber": "101",
      "status": "OCCUPIED",
      "roomTypeName": "Standard Villa"
    }
  ],
  "checkInDate": "2026-06-15T14:00:00",
  "checkOutDate": "2026-06-18T12:00:00",
  "paymentRequired": false,
  "totalDeposit": 3500000.00
}
```

---

## 16. Bảng tổng hợp phân quyền (Authorization Matrix)

| Endpoint | GUEST | CUSTOMER | RECEPTIONIST | MANAGER |
| :--- | :---: | :---: | :---: | :---: |
| `GET /packages` | ✅ | ✅ | ✅ | ✅ |
| `POST /bookings` | ❌ | ✅ Own | ✅ | ✅ |
| `GET /bookings/expected-arrivals` | ❌ | ❌ | ✅ | ✅ |
| `POST /bookings/:id/check-in` | ❌ | ❌ | ✅ | ✅ |
| `PATCH /rooms/:id/status` | ❌ | ❌ | ✅ | ✅ |
| `GET /bookings/:id/itinerary` | ❌ | ✅ Own | ✅ | ✅ |

---

## PHỤ LỤC

### A. Glossary (Thuật ngữ)
- **Folio**: Hóa đơn tích lũy các chi phí của khách hàng tại khách sạn/resort.
- **CCCD/Passport**: Giấy tờ tùy thân bắt buộc phải thu thập khi làm thủ tục lưu trú.
- **Itinerary**: Lịch trình hoạt động chi tiết (thời gian nhận phòng, lịch tập yoga, spa, ăn uống, trả phòng).
