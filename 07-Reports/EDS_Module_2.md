# ENGINEERING DOCUMENT STANDARD (EDS) v2.0

## Quy chuẩn Tài liệu Kỹ thuật và Đặc tả Hiện thực hóa - Module 2

| Field | Value |
| :--- | :--- |
| **Document ID** | NSRMS-MOD2-IMP-001 |
| **Version** | 1.0 |
| **Date** | 2026-06-14 |
| **Status** | Approved |
| **Document Owner** | Student 2 (Bùi Văn B) |
| **Author** | Student 2 (Bùi Văn B) + Antigravity AI |
| **Reviewed by** | Tech Lead |
| **DPO Sign-off** | [x] Approved — 2026-06-14 — Tech Lead (DPO Delegated) |
| **Approved by** | Principal Architect |
| **Last Review** | 2026-06-14 |
| **Based on EDS** | v2.0 |

---

## CHANGELOG

| Ngày | Người thực hiện | Nội dung thay đổi. |
| :--- | :--- | :--- |
| 2026-06-14 | Student 2 | Khởi tạo tài liệu EDS cho Module 2, đặc tả luồng Đặt phòng, Đặt gói trị liệu và Check-In tuân thủ Luật Cư trú 2020. |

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

Module 2 tập trung vào luồng nghiệp vụ lưu trú cốt lõi của **Ngũ Sơn Resort & Spa**. Module cho phép khách hàng thực hiện tìm kiếm, lọc và đặt phòng kèm gói trị liệu sức khỏe tổng hợp. Đồng thời cung cấp công cụ vận hành cho lễ tân quản lý danh sách khách đến (Arrivals), thực hiện thủ tục nhận phòng (Check-In), khai báo tạm trú và cập nhật trạng thái biệt thự vật lý.

| Field | Value |
| :--- | :--- |
| **Module Name** | Retreat Package & Accommodation Booking |
| **Bounded Context** | Booking & Accommodation Context |
| **Data Classification** | PII (Họ tên, SĐT) & Sensitive-PII (CCCD/Số Hộ chiếu, dữ liệu khai báo tạm trú) |
| **Compliance Scope** | Luật Cư trú Việt Nam 2020, Nghị định 13/2023/NĐ-CP, GWI Standard |
| **Upstream Dependencies** | [Module 1: Authentication & User Management](file:///c:/Users/adona/Videos/su26-swp391-se2023-g3/02-Requirement/Module_1.md) |
| **Downstream Consumers** | [Module 3: Spa & Therapy Scheduling](file:///c:/Users/adona/Videos/su26-swp391-se2023-g3/02-Requirement/Module_3.md), [Module 4: Dietary F&B](file:///c:/Users/adona/Videos/su26-swp391-se2023-g3/02-Requirement/Module_4.md), [Module 5: Checkout & Analytics](file:///c:/Users/adona/Videos/su26-swp391-se2023-g3/02-Requirement/Module_5.md) |

---

## 2. Ma trận Truy vết (Traceability Matrix)

| Requirement ID | Loại (BR/ADR/US) | Mô tả yêu cầu | Thành phần Code | Compliance Target | ADR liên quan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| BR-04 | Business Rule | Chỉ các gói trị liệu Active mới hiển thị cho khách | `RetreatPackageRepository.findAllByStatusActive` | GWI Taxonomy Standard | — |
| BR-05 | Business Rule | Đặt chỗ chuyển sang `Confirmed` sau khi thanh toán cọc | `BookingServiceImpl.confirmDeposit` | Sắp xếp tài chính | ADR-001 |
| BR-06 | Business Rule | Chỉ cho đặt các biệt thự còn trống | `RoomRepository.findAvailableRooms` | Tránh double booking phòng | — |
| BR-12 | Business Rule | Chỉ đơn cọc thành công mới được Check-In | `BookingServiceImpl.checkIn` | Quy trình vận hành AHLEI | — |
| BR-13 | Business Rule | Sau check-in, trạng thái phòng chuyển sang `Occupied` | `Room.setStatus("Occupied")` | Đồng bộ trạng thái biệt thự | ADR-003 |
| BR-30 | Business Rule | Mọi hoạt động Spa, F&B phải nằm trong thời gian lưu trú | `BookingTimelineValidator.validate` | Đồng bộ lịch trình | — |
| US-04 / US-09 | User Story | Lễ tân check-in & khai báo tạm trú | `BookingController.checkIn()` | Luật Cư trú Việt Nam 2020 | ADR-002 |

---

## 3. Architecture Decision Records (ADR)

### ADR-001 — Cơ chế cấu hình đặt cọc (30% vs Linh hoạt)

| Field | Value |
| :--- | :--- |
| **Status** | Accepted |
| **Deciders** | Student 2, Tech Lead |
| **Date** | 2026-06-14 |

#### Bối cảnh (Context)
Nghiệp vụ cốt lõi yêu cầu khách thanh toán đặt cọc 30% để xác nhận giữ chỗ. Tuy nhiên, SRS yêu cầu tỷ lệ đặt cọc này có thể cấu hình linh hoạt bởi ban quản lý. Cần một giải pháp thiết kế vừa giữ được quy tắc cứng 30% mặc định, vừa cho phép mở rộng cấu hình trong tương lai.

#### Các phương án đã xem xét (Options Considered)

| Phương án | Mô tả | Ưu điểm | Nhược điểm |
| :--- | :--- | :--- | :--- |
| A | Khóa cứng 30% trong code | Dễ cài đặt, giảm thiểu lỗi | Thiếu linh hoạt nếu resort đổi chính sách |
| B | Cấu hình qua biến môi trường hoặc bảng DB | Linh hoạt, thay đổi không cần compile lại code | Cần phát triển UI quản lý tham số |

#### Quyết định (Decision)
Chọn **Phương án B** (Cấu hình qua bảng tham số DB / biến hệ thống, mặc định trả về 30.00% nếu không được chỉ định). 

#### Hệ quả
* Tích cực: Đảm bảo đáp ứng cả BR-05 và tính linh hoạt của SRS.
* Tiêu cực: Cần thêm 1 bảng cấu hình tham số hệ thống.

---

### ADR-002 — Bổ sung cấu trúc dữ liệu cho Báo cáo Tạm trú (Luật Cư trú 2020)

| Field | Value |
| :--- | :--- |
| **Status** | Accepted |
| **Deciders** | Student 2, DPO, Tech Lead |
| **Date** | 2026-06-14 |

#### Bối cảnh (Context)
Luật Cư trú 2020 quy định khi khai báo lưu trú qua đêm phải cung cấp đầy đủ thông tin định danh. Database hiện tại chỉ có trường `id_passport_encrypted` dạng chuỗi thô. Cần bổ sung các trường thông tin pháp lý bắt buộc: Quốc tịch, Số thị thực nhập cảnh, Ngày nhập cảnh gần nhất để xuất báo cáo tạm trú.

#### Quyết định
Mở rộng bảng `room_guest_declaration` và entity tương ứng để thu thập các thông tin: `nationality`, `visa_number`, `entry_date`, `passport_encrypted`. Dữ liệu định danh nhạy cảm phải được mã hóa bằng AES-256 trước khi lưu.

---

### ADR-003 — Cơ chế chuyển giao trạng thái Villa sau khi dọn dẹp (DIRTY -> AVAILABLE)

| Field | Value |
| :--- | :--- |
| **Status** | Accepted |
| **Deciders** | Student 2, Tech Lead |
| **Date** | 2026-06-14 |

#### Bối cảnh (Context)
Sau khi check-out (ở Module 5), trạng thái phòng sẽ tự động chuyển sang `DIRTY` (Cần dọn dẹp). Cần định nghĩa rõ ai và làm thế nào để chuyển phòng này về lại `AVAILABLE` nhằm đón lượt khách tiếp theo.

#### Quyết định
Cung cấp một endpoint `PUT /api/rooms/{id}/status` và một màn hình giao diện quản lý phòng vật lý dành cho Lễ tân và Nhân viên Buồng phòng (Housekeeping) để cập nhật trạng thái phòng từ `DIRTY` / `CLEANING` về `AVAILABLE` sau khi dọn dẹp xong.

---

## 4. Non-Functional Requirements & SLA

### 4.1. Performance & Availability

| Category | Requirement | Target SLA | Measurement Method | Compliance Basis |
| :--- | :--- | :--- | :--- | :--- |
| Latency | Tìm kiếm gói trị liệu & phòng trống | < 300ms | JMeter load test | — |
| Availability | Uptime của hệ thống đặt phòng | 99.9% | Health check monitoring | — |
| Throughput | Xử lý yêu cầu đặt cọc đồng thời | 200 req/s | Stress testing | Tránh double booking |

### 4.2. Data Integrity & Retention

| Category | Requirement | Target | Verification Method | Compliance Basis |
| :--- | :--- | :--- | :--- | :--- |
| Durability | Không mất mát hóa đơn / đặt phòng | RPO = 0 | SQL Transaction Log | Luật Kế toán |
| Encryption | Mã hóa thông tin cá nhân khách lưu trú | AES-256 | Code inspection & DB audit | Nghị định 13/2023/NĐ-CP |

---

## 5. Static Modeling (Mô hình Tĩnh)

### 5.1. Class Diagram (PlantUML)

```plantuml
@startuml
package fu.se.smms.entity {
    class User {
        +userId: Integer
        +email: String
        +passwordHash: String
        +fullName: String
        +phone: String
        +idPassportEncrypted: String
        +role: String
        +status: String
        +createdAt: LocalDateTime
    }

    class Booking {
        +bookingId: Integer
        +checkInDate: LocalDateTime
        +checkOutDate: LocalDateTime
        +status: String
        +createdAt: LocalDateTime
        +updatedAt: LocalDateTime
        +totalDeposit: BigDecimal
        +user: User
        +retreatPackage: RetreatPackage
        +details: List<RoomBookingDetail>
    }

    class Room {
        +roomId: Integer
        +roomNumber: String
        +status: String
        +roomType: RoomType
    }

    class RoomType {
        +roomTypeId: Integer
        +typeName: String
        +basePrice: BigDecimal
        +capacity: Integer
    }

    class RoomBookingDetail {
        +detailId: Integer
        +priceAtBooking: BigDecimal
        +booking: Booking
        +room: Room
    }

    class RetreatPackage {
        +packageId: Integer
        +packageName: String
        +description: String
        +basePrice: BigDecimal
        +durationDays: Integer
    }

    class RoomGuestDeclaration {
        +declarationId: Integer
        +guestFullName: String
        +guestIdPassportEncrypted: String
        +nationality: String
        +visaNumber: String
        +entryDate: LocalDateTime
        +declaredAt: LocalDateTime
        +bookingDetail: RoomBookingDetail
    }
}

Booking "1" *-- "many" RoomBookingDetail
RoomBookingDetail "1" o-- "1" Room
RoomBookingDetail "1" *-- "many" RoomGuestDeclaration
Booking "many" o-- "0..1" RetreatPackage
Booking "many" o-- "1" User
Room "many" o-- "1" RoomType
@endum
```

### 5.2. Data Structure (JPA Mappings)
Các thực thể dữ liệu Java được cấu trúc đồng bộ trực tiếp với cơ sở dữ liệu `customer`, `booking`, `room`, `room_types`, `retreat_packages`, `room_booking_detail`, `room_guest_declaration` thông qua JPA annotations. Dữ liệu nhạy cảm được tự động mã hóa qua [AesEncryptor](file:///c:/Users/adona/Videos/su26-swp391-se2023-g3/05-Development/backend/src/main/java/fu/se/smms/config/AesEncryptor.java).

---

## 6. Dynamic Modeling (Mô hình Động)

### 6.1. Sequence Diagram — Đặt phòng & Thanh toán Cọc thành công (Happy Path)

```plantuml
@startuml
actor Guest
participant BookingController as Ctrl
participant BookingService as Svc
participant RoomRepository as RoomRepo
participant BookingRepository as BookRepo
database ResortSpaDB as DB

Guest -> Ctrl: POST /api/bookings/create\n{packageId, roomTypeId, dates}
activate Ctrl
Ctrl -> Svc: createBooking(dto, customerId)
activate Svc
Svc -> RoomRepo: checkAvailability(roomTypeId, dates)
activate RoomRepo
RoomRepo --> Svc: [Available Rooms List]
deactivate RoomRepo
Svc -> Svc: Calculate 30% deposit
Svc -> BookRepo: save(new Booking(PENDING))
activate BookRepo
BookRepo -> DB: INSERT booking
DB --> BookRepo: OK
BookRepo --> Svc: savedBooking
deactivate BookRepo
Svc --> Ctrl: BookingCreatedDTO (contains deposit payment URL)
deactivate Svc
Ctrl --> Guest: HTTP 201 Created (Redirect to VNPay)
deactivate Ctrl
@endum
```

### 6.2. State Machine Diagram

#### Trạng thái Đặt chỗ (Booking Status):
```plantuml
@startuml
[*] --> PENDING : Guest submits booking request
PENDING --> CONFIRMED : Payment Callback successful (30% cọc)
PENDING --> CANCELLED : Timeout / Settle fail
CONFIRMED --> CHECKED_IN : Receptionist executes Check-In
CHECKED_IN --> COMPLETED : Checkout invoice settled (Remaining 70%)
CONFIRMED --> CANCELLED : Cancel policy met
@endum
```

#### Trạng thái Phòng (Room Status):
```plantuml
@startuml
[*] --> AVAILABLE
AVAILABLE --> OCCUPIED : Guest checks in
OCCUPIED --> DIRTY : Guest checks out (Checkout callback)
DIRTY --> CLEANING : Housekeeping starts cleaning
CLEANING --> AVAILABLE : Housekeeping completes
AVAILABLE --> MAINTENANCE : Repairs required
MAINTENANCE --> AVAILABLE : Maintenance completes
@endum
```

---

## 7. Domain Event Catalog

### 7.1. Events Published (Phát ra)

| Event Name | Trigger | Publisher | Subscriber(s) | Payload Schema | Async? |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `BookingConfirmed` | VNPay xác nhận giao dịch cọc 30% thành công | `PaymentService` | `InvoiceService`, `NotificationService` | `bookingId, depositAmount` | Yes |
| `GuestCheckedIn` | Lễ tân ấn nút xác nhận Check-in | `BookingService` | `RoomService`, `ItineraryService` | `bookingId, roomNumbers, guestDetails` | No |

### 7.2. Events Consumed (Tiêu thụ)

| Event Name | Source | Handler | Action thực hiện |
| :--- | :--- | :--- | :--- |
| `RoomMarkedDirty` | Module 5 (Checkout) | `RoomService` | Chuyển đổi trạng thái biệt thự vật lý sang `DIRTY`. |

---

## 8. Interface Specification (Đặc tả Giao diện)

### 8.1. Booking Service Interface

```java
package fu.se.smms.service;

import fu.se.smms.dto.BookingRequestDTO;
import fu.se.smms.dto.BookingResponseDTO;
import fu.se.smms.entity.Booking;
import java.util.List;

public interface BookingService {
    /**
     * Khởi tạo booking mới ở trạng thái PENDING và tính tiền cọc.
     * @throws RoomNotAvailableException nếu không có biệt thự trống
     */
    BookingResponseDTO createBooking(BookingRequestDTO dto, Integer customerId);

    /**
     * Thực hiện check-in cho khách hàng và phân biệt thự vật lý.
     * @throws InvalidBookingStatusException nếu đơn chưa CONFIRMED
     */
    BookingResponseDTO performCheckIn(Integer bookingId, List<String> guestPassports, List<Integer> assignedRoomIds);

    /**
     * Lấy toàn bộ lịch trình chi tiết (Itinerary) của lượt lưu trú.
     */
    List<Object> getItineraryTimeline(Integer bookingId);
}
```

---

## 9. API Specification

### 9.1. Endpoints Table

| Method | Path | Auth Level | Required Roles | Rate Limit | Idempotent? |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **GET** | `/api/packages/search` | Permit All | — | 300/min | Yes |
| **POST** | `/api/bookings/create` | JWT Bearer | `CUSTOMER`, `GUEST` | 60/min | No |
| **POST** | `/api/bookings/{id}/check-in` | JWT Bearer | `RECEPTIONIST`, `STAFF` | 100/min | Yes |
| **GET** | `/api/bookings/{id}/itinerary` | JWT Bearer | `CUSTOMER`, `RECEPTIONIST` | 120/min | Yes |
| **PUT** | `/api/rooms/{id}/status` | JWT Bearer | `RECEPTIONIST`, `STAFF` | 100/min | Yes |

---

## 10. Bảng mã lỗi (Error Codes)

| Code | HTTP Status | Message (EN) | Message (VI) | Trigger Condition |
| :--- | :---: | :--- | :--- | :--- |
| `BOOK-001` | 400 | No available rooms of this type | Không còn phòng trống thuộc loại này | Hết phòng trong khoảng ngày chọn |
| `BOOK-002` | 400 | Invalid dates selection | Khoảng ngày đặt không hợp lệ | Check-out trước hoặc bằng Check-in |
| `BOOK-003` | 404 | Booking record not found | Không tìm thấy đơn đặt chỗ | Truy vấn sai ID đặt chỗ |
| `BOOK-004` | 400 | Deposit payment unpaid | Đơn hàng chưa hoàn thành đặt cọc | Cố tình làm check-in cho đơn PENDING |
| `BOOK-005` | 400 | Out of stay period constraints | Lịch trình nằm ngoài thời gian lưu trú | Lịch hẹn Spa/F&B lệch ngày ở |

---

## 11. Quy trình Triển khai (Step-by-Step)

### 11.1. Prerequisites
- [x] Schema và dữ liệu mẫu `Resort.sql` đã được import thành công.
- [x] Config mã hóa `AesEncryptor` đã được verify trên môi trường local.
- [x] Biến môi trường cổng thanh toán VNPay Sandbox đã khớp với cấu hình của Module 5.

### 11.2. Pre-Migration Checklist
- [x] Kiểm tra và sao lưu cơ sở dữ liệu `ResortSpaDB` trước khi cập nhật cột cấu hình.
- [x] Đã chạy tích hợp kiểm thử để đảm bảo các truy vấn SQL không bị lỗi syntax.

---

## 12. Rollback & Incident Runbook

### 12.1. Điều kiện kích hoạt Rollback
* Tỷ lệ lỗi API check-in vượt quá 5% số request trong 10 phút.
* Trạng thái phòng vật lý không tự động đồng bộ sau khi cập nhật dữ liệu.

### 12.2. Rollback Procedure
```powershell
# Quay trở lại code phiên bản ổn định gần nhất
git checkout main
# Re-compile dự án
mvn clean package -DskipTests
```

---

## 13. Kịch bản Kiểm thử Chi tiết

### 13.1. Unit Tests (`BookingServiceTest`)
* **TC-UNIT-001**: Đặt phòng thành công khi biệt thự trống & tính đúng 30% tiền đặt cọc.
* **TC-UNIT-002**: Lỗi đặt phòng khi loại biệt thự đã hết chỗ.
* **TC-UNIT-003**: Check-In thất bại khi đơn hàng chưa thanh toán đặt cọc (`status = PENDING`).

### 13.2. Integration & Security Tests (`BookingControllerIT`)
* **TC-INT-001**: Khai báo tạm trú thành công mã hóa thông tin định danh nhạy cảm trong CSDL và cập nhật trạng thái Villa sang `OCCUPIED`.
* **TC-SEC-001**: Tấn công vượt quyền (Khách hàng cố tình gửi yêu cầu Check-In qua API) -> Trả về `403 Forbidden`.

---

## 16. Bảng tổng hợp phân quyền (Authorization Matrix)

| Endpoint | GUEST / CUSTOMER | RECEPTIONIST | STAFF | MANAGER / ADMIN |
| :--- | :---: | :---: | :---: | :---: |
| `GET /api/packages/search` | ✅ | ✅ | ✅ | ✅ |
| `POST /api/bookings/create` | ✅ | ❌ | ❌ | ❌ |
| `POST /api/bookings/{id}/check-in` | ❌ | ✅ | ✅ | ✅ |
| `GET /api/bookings/{id}/itinerary` | ✅ (Chỉ của mình) | ✅ | ✅ | ✅ |
| `PUT /api/rooms/{id}/status` | ❌ | ✅ | ✅ | ✅ |

---

## PHỤ LỤC

### A. Glossary (Thuật ngữ)
* **GWI**: Global Wellness Institute (Viện Sức khỏe Toàn cầu).
* **Residence declaration**: Khai báo tạm trú theo quy định Công an Việt Nam.
* **Folio**: Hồ sơ hóa đơn tổng hợp của khách lưu trú.
* **Itinerary**: Lịch trình tích hợp toàn bộ các hoạt động nghỉ dưỡng, ăn uống và Spa.
