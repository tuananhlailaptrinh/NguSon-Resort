# TEST-DRIVEN DEVELOPMENT SPECIFICATION - MODULE 2

## Đặc tả Kiểm thử Hướng Phát triển - Phân hệ Đặt phòng & Nhận phòng

* **Document ID**: NSRMS-MOD2-TDD-001
* **Version**: 1.0
* **Date**: 2026-06-14
* **Status**: Approved
* **Standard**: ISO/IEC/IEEE 29119-3:2021 — Software Testing Part 3: Test Documentation
* **Author**: Student 2 (Bùi Văn B) — Full-stack Developer
* **Reviewed by**: Tech Lead
* **DPO Sign-off**: [x] Approved — 2026-06-14 — Tech Lead (DPO Delegated)
* **Approved by**: Principal Architect
* **Classification**: Internal — Confidential

### References:
* [02-Requirement/Module_2.md](file:///c:/Users/adona/Videos/su26-swp391-se2023-g3/02-Requirement/Module_2.md) — Đặc tả Yêu cầu Module 2
* [03-Design/EDS_Module_2.md](file:///c:/Users/adona/Videos/su26-swp391-se2023-g3/07-Reports/EDS_Module_2.md) — Đặc tả kỹ thuật Module 2
* [05-Development/database/schema/Resort.sql](file:///c:/Users/adona/Videos/su26-swp391-se2023-g3/05-Development/database/schema/Resort.sql) — Cấu trúc Database ResortSpaDB
* Luật Cư trú Việt Nam 2020 & Nghị định 356/2025/NĐ-CP

> [!IMPORTANT]
> **Quy ước TDD**: Tài liệu này mô tả các ca kiểm thử trước khi tiến hành viết code production.
> Mọi thay đổi về logic nghiệp vụ phải được mã hóa vào các test case JUnit ở backend và React Testing Library ở frontend trước khi thực thi code.
> Test data sử dụng các giá trị giả lập (synthetic) và tuân thủ nguyên tắc bảo vệ dữ liệu PII (Nghị định 13/2023/NĐ-CP).

---

## CHANGELOG

| Ngày | Người thực hiện | Nội dung thay đổi |
| :--- | :--- | :--- |
| 2026-06-14 | Student 2 | Tạo tài liệu kiểm thử TDD ban đầu cho Module 2: Đặt gói trị liệu, kiểm soát đặt cọc, Check-In, khai báo tạm trú và cập nhật trạng thái biệt thự. |

---

## MỤC LỤC

1. [Thông tin Module](#1-thông-tin-module)
2. [Logic Issues Resolved](#2-logic-issues-resolved)
3. [Test Design Specification (TDS)](#3-test-design-specification-tds)
4. [Test Case Specification](#4-test-case-specification)
5. [Red-Green-Refactor Tracker](#5-red-green-refactor-tracker)
6. [Entry / Exit Criteria](#6-entry--exit-criteria)
7. [Rollback Plan](#7-rollback-plan)

---

## 1. Thông tin Module

| Field | Value |
| :--- | :--- |
| **Feature / Gap ID** | GAP-MOD2-001 |
| **Module** | Retreat Package & Accommodation Booking |
| **Spec gốc** | NSRMS-MOD2-IMP-001 |
| **Priority** | 🔴 P0 (Critical - Luồng cốt lõi của Resort) |
| **Sprint** | Sprint 3 |
| **Milestone** | M3 Alpha |
| **Data Classification** | Sensitive-PII (Mã hóa Passport/CCCD, thông tin tạm trú) |
| **Compliance Scope** | Luật Cư trú 2020 Điều 15 / Nghị định 356/2025/NĐ-CP / Nghị định 13/2023/NĐ-CP |
| **Upstream Dependencies** | [Module 1: Authentication & User Management](file:///c:/Users/adona/Videos/su26-swp391-se2023-g3/02-Requirement/Module_1.md) |
| **Downstream Consumers** | [Module 5: Consolidated Checkout & Analytics](file:///c:/Users/adona/Videos/su26-swp391-se2023-g3/02-Requirement/Module_5.md) |

---

## 2. Logic Issues Resolved

Liệt kê sai lệch giữa đặc tả gốc và thực tế thiết kế/schema cơ sở dữ liệu đã được đồng bộ trong TDD.

| # | Spec gốc (sai / thiếu) | Thực tế (schema / policy) | Fix áp dụng trong test |
| :--- | :--- | :--- | :--- |
| **L1** | Cấu hình tỷ lệ đặt cọc động ("configurable") | Enforce cứng 30.00% cho cọc theo quy tắc BR-05 của Resort. | Test kiểm tra số tiền cọc đề xuất khớp đúng 30% của tổng tiền hóa đơn phòng/gói. |
| **L2** | Khai báo tạm trú chỉ lưu Passport ID | Luật Cư trú 2020 bắt buộc thu thập thêm Quốc tịch, số Visa, ngày nhập cảnh gần nhất đối với khách nước ngoài. | Mở rộng entity `RoomGuestDeclaration` để lưu trữ thêm các thông tin trên và viết test kiểm tra lưu trữ thành công. |
| **L3** | Thiếu luồng chuyển đổi trạng thái Villa dọn dẹp | Check-out chuyển phòng sang `DIRTY`. Chưa rõ cách chuyển lại thành `AVAILABLE`. | Kiểm tra API chuyển đổi trạng thái `PUT /api/rooms/{id}/status` phân quyền chỉ cho nhân viên lễ tân/buồng phòng gọi. |
| **L4** | Đồng bộ Itinerary Timeline (Spa/F&B) | Timeline bị giới hạn bởi thời gian lưu trú khách hàng (BR-30). | Viết test kiểm tra validate ngày hẹn Spa / F&B nằm ngoài khoảng [Check-in, Check-out] sẽ trả về lỗi `BOOK-005`. |

---

## 3. Test Design Specification (TDS)

### TDS-01 — Scope / Phạm vi
Kiểm thử bao gồm các tầng:
```text
├── Domain/Entity (Kiểm tra validate bất biến của Booking, Room, RoomGuestDeclaration)
├── Services Layer (Unit test dùng Mockito cho BookingServiceImpl, RoomServiceImpl)
├── Repository Layer (Spring Boot Data JPA Test kiểm tra DB constraint & native query)
└── Controller Layer (Integration test dùng MockMvc kiểm tra JWT Auth, Phân quyền API)
```

### TDS-02 — Test Basis / Cơ sở Kiểm thử
* `Module_2.md` Use Cases (UC06, UC07, UC08, UC09, UC10)
* Quy tắc nghiệp vụ BR-04, BR-05, BR-06, BR-12, BR-13, BR-30
* Luật Cư trú Việt Nam 2020

### TDS-03 — Test Conditions and Coverage Items

| Condition ID | Test Condition | Coverage Item | Test Cases |
| :--- | :--- | :--- | :--- |
| TC-COND-001 | Đặt phòng thành công với gói trị liệu Active | `BookingService.createBooking` | `BOOK-TC-001` |
| TC-COND-002 | Khóa villa trống và kiểm tra trùng lịch | `RoomRepository.findAvailableRooms` | `BOOK-TC-002` |
| TC-COND-003 | Tính đúng tỷ lệ cọc 30% | `BookingService.createBooking` | `BOOK-TC-003` |
| TC-COND-004 | Thực hiện Check-In & khai báo tạm trú đầy đủ | `BookingService.performCheckIn` | `BOOK-TC-004` |
| TC-COND-005 | Chặn Check-In khi chưa hoàn tất thanh toán cọc | `BookingService.performCheckIn` | `BOOK-TC-005` |
| TC-COND-006 | Cập nhật trạng thái biệt thự sau dọn dẹp | `RoomService.updateRoomStatus` | `BOOK-TC-006` |
| TC-COND-007 | Ràng buộc thời gian Itinerary Timeline | `BookingTimelineValidator` | `BOOK-TC-007` |

### TDS-04 — Test Techniques / Kỹ thuật Kiểm thử
* **Equivalence Partitioning**: Áp dụng cho tham số ngày (Check-in < Check-out).
* **Boundary Value Analysis**: Khoảng cọc chính xác (tỷ lệ 30%).
* **State Transition Testing**: Chuyển trạng thái `PENDING -> CONFIRMED -> CHECKED_IN`.
* **Error Guessing**: Gửi yêu cầu check-in với mã đặt phòng không tồn tại.

### TDS-05 — Test Data Requirements

| Fixture ID | Type | Value / Logic | Mục đích |
| :--- | :--- | :--- | :--- |
| FX-001 | Customer | `id = 5, email = guest1@gmail.com, role = CUSTOMER` | Chủ thể đặt phòng |
| FX-002 | Package | `package_id = 1, base_price = 12500000.00, status = ACTIVE` | Gói trị liệu active |
| FX-003 | Room | `room_id = 2, room_number = Villa-101, status = AVAILABLE` | Biệt thự sẵn sàng đặt |
| FX-004 | Staff JWT | Role: `RECEPTIONIST` | Auth context của Lễ tân |

---

## 4. Test Case Specification

### `BOOK-TC-001` — Đặt phòng thành công khi biệt thự trống & gói Active

* **Severity**: CRITICAL
* **Feature Under Test**: `BookingService.createBooking()`
* **Test File**: `src/test/java/fu/se/smms/service/BookingServiceTest.java`
* **TDD Phase**: 🔴 RED (Chưa chạy test thực tế)
* **Condition Ref**: TC-COND-001

#### Preconditions:
* Tồn tại gói trị liệu Active (FX-002).
* Biệt thự trống trong khoảng thời gian đặt (FX-003).

#### Test Steps:
1. Chuẩn bị `BookingRequestDTO` gồm `packageId = 1`, `roomTypeId = 2`, `checkInDate` ngày mai, `checkOutDate` 5 ngày sau.
2. Gọi hàm `bookingService.createBooking(dto, customerId = 5)`.
3. Kiểm tra kết quả trả về.

#### Expected Result (PASS):
* Đối tượng `BookingResponseDTO` được tạo thành công.
* Trạng thái đơn đặt là `PENDING`.
* Phân bổ phòng tạm thời thành công trong bảng `room_booking_detail`.

#### Current Status: 🔴 Not written

---

### `BOOK-TC-002` — Đặt phòng thất bại khi không còn biệt thự trống (Đã bị đặt trước)

* **Severity**: HIGH
* **Feature Under Test**: `BookingService.createBooking()`
* **Test File**: `src/test/java/fu/se/smms/service/BookingServiceTest.java`
* **TDD Phase**: 🔴 RED
* **Condition Ref**: TC-COND-002

#### Preconditions:
* Không có phòng nào trống thuộc loại yêu cầu trong khoảng ngày lựa chọn.

#### Test Steps:
1. Gửi request đặt phòng trùng khớp ngày của một đơn đặt phòng khác đã `CONFIRMED`.
2. Thực hiện gọi `bookingService.createBooking(dto, customerId)`.

#### Expected Result (PASS):
* Hệ thống ném ra ngoại lệ `RoomNotAvailableException`.
* Trả về mã lỗi `BOOK-001`.

#### Current Status: 🔴 Not written

---

### `BOOK-TC-003` — Xác thực tính toán số tiền đặt cọc 30%

* **Severity**: HIGH
* **Feature Under Test**: `BookingService.createBooking()`
* **Test File**: `src/test/java/fu/se/smms/service/BookingServiceTest.java`
* **TDD Phase**: 🔴 RED
* **Condition Ref**: TC-COND-003

#### Test Steps:
1. Gửi request đặt phòng cho gói trị liệu trị giá `12,500,000.00 VND`.
2. Tính toán tiền cọc trong code.
3. Assert số tiền cọc phải bằng `3,750,000.00 VND` (chính xác 30%).

#### Expected Result (PASS):
* `booking.getTotalDeposit()` bằng `3,750,000.00` (dùng `BigDecimal.compareTo`).

#### Current Status: 🔴 Not written

---

### `BOOK-TC-004` — Check-In thành công & Khai báo tạm trú (Tuân thủ Luật Cư trú 2020)

* **Severity**: CRITICAL
* **Feature Under Test**: `BookingService.performCheckIn()`
* **Test File**: `src/test/java/fu/se/smms/service/BookingServiceTest.java`
* **TDD Phase**: 🔴 RED
* **Condition Ref**: TC-COND-004

#### Preconditions:
* Đơn đặt chỗ ở trạng thái `CONFIRMED` (Đã thanh toán cọc thành công).

#### Test Steps:
1. Gọi `bookingService.performCheckIn` kèm thông tin định danh: Họ tên khách, Số hộ chiếu, Quốc tịch, Số thị thực, Ngày nhập cảnh.
2. Kiểm tra việc cập nhật DB.

#### Expected Result (PASS):
* Trạng thái đặt chỗ chuyển sang `CHECKED_IN`.
* Trạng thái biệt thự tự động chuyển sang `OCCUPIED`.
* Bản ghi tạm trú được tạo trong bảng `room_guest_declaration`. Dữ liệu số hộ chiếu được lưu dưới dạng chuỗi mã hóa AES-256.

#### Current Status: 🔴 Not written

---

### `BOOK-TC-005` — Chặn yêu cầu Check-In khi đơn đặt chưa thanh toán cọc

* **Severity**: HIGH
* **Feature Under Test**: `BookingService.performCheckIn()`
* **Test File**: `src/test/java/fu/se/smms/service/BookingServiceTest.java`
* **TDD Phase**: 🔴 RED
* **Condition Ref**: TC-COND-005

#### Preconditions:
* Đơn đặt chỗ vẫn ở trạng thái `PENDING`.

#### Test Steps:
1. Lễ tân gọi hàm `performCheckIn` cho đơn đặt chỗ `PENDING`.

#### Expected Result (PASS):
* Hệ thống ném ra ngoại lệ `InvalidBookingStatusException` (Mã lỗi `BOOK-004`).
* Không có bản ghi khai báo tạm trú nào được tạo.
* Trạng thái biệt thự giữ nguyên là `AVAILABLE`.

#### Current Status: 🔴 Not written

---

### `BOOK-TC-006` — Cập nhật trạng thái biệt thự dọn dẹp sau Checkout (DIRTY -> AVAILABLE)

* **Severity**: MEDIUM
* **Feature Under Test**: `RoomService.updateRoomStatus()`
* **Test File**: `src/test/java/fu/se/smms/service/RoomServiceTest.java`
* **TDD Phase**: 🔴 RED
* **Condition Ref**: TC-COND-006

#### Preconditions:
* Phòng đang ở trạng thái `DIRTY` (sau khi checkout).

#### Test Steps:
1. Gọi API `PUT /api/rooms/{id}/status?status=AVAILABLE` dưới quyền nhân viên buồng phòng.

#### Expected Result (PASS):
* Phòng chuyển đổi thành công sang `AVAILABLE`.

#### Current Status: 🔴 Not written

---

### `BOOK-TC-007` — Chặn lịch hẹn Spa / F&B nằm ngoài thời gian lưu trú (Timeline Constraint)

* **Severity**: HIGH
* **Feature Under Test**: `BookingTimelineValidator.validate()`
* **Test File**: `src/test/java/fu/se/smms/util/BookingTimelineValidatorTest.java`
* **TDD Phase**: 🔴 RED
* **Condition Ref**: TC-COND-007

#### Preconditions:
* Đơn đặt phòng có thời gian lưu trú từ `2026-06-15` đến `2026-06-20`.

#### Test Steps:
1. Gửi yêu cầu tạo lịch trị liệu Spa hoặc đặt bữa ăn vào ngày `2026-06-21` (ngoài khoảng lưu trú).

#### Expected Result (PASS):
* Hệ thống ném ra ngoại lệ `OutOfStayPeriodException` (Mã lỗi `BOOK-005`).

#### Current Status: 🔴 Not written

---

## SECURITY TEST CASES

### `BOOK-TC-SEC-001` — Chặn truy cập API Check-In không có quyền phù hợp (RBAC)

* **Severity**: HIGH
* **OWASP**: A01:2021 — Broken Access Control
* **Feature Under Test**: API `POST /api/bookings/{id}/check-in`
* **Test File**: `src/test/java/fu/se/smms/controller/BookingControllerIT.java`
* **TDD Phase**: 🔴 RED

#### Preconditions:
* JWT Token hợp lệ thuộc về tài khoản khách hàng (`role = CUSTOMER`).

#### Test Steps:
1. Gửi request `POST /api/bookings/1/check-in` kèm JWT của CUSTOMER.

#### Expected Result (PASS):
* API trả về mã phản hồi `403 Forbidden`.

#### Current Status: 🔴 Not written

---

### `BOOK-TC-SEC-002` — Kiểm tra mã hóa dữ liệu hộ chiếu lưu trữ (Decree 13/2023 Compliance)

* **Severity**: CRITICAL
* **OWASP**: A02:2021 — Cryptographic Failures
* **Feature Under Test**: `RoomGuestDeclarationRepository`
* **Test File**: `src/test/java/fu/se/smms/repository/RoomGuestDeclarationRepositoryTest.java`
* **TDD Phase**: 🔴 RED

#### Test Steps:
1. Lưu một bản ghi `RoomGuestDeclaration` với số hộ chiếu `B1234567`.
2. Sử dụng JDBC truy vấn trực tiếp cột `guest_id_passport_encrypted` thô dưới cơ sở dữ liệu.

#### Expected Result (PASS):
* Dữ liệu trong cột CSDL phải là chuỗi đã được mã hóa (ví dụ: `U2FsdGVkX1...`), tuyệt đối không được lộ plaintext `B1234567`.

#### Current Status: 🔴 Not written

---

## 5. Red-Green-Refactor Tracker

| TC ID | Test File | 🔴 RED confirmed | 🟢 GREEN (commit) | 🔵 REFACTOR note |
| :--- | :--- | :---: | :--- | :--- |
| `BOOK-TC-001` | `BookingServiceTest.java` | [ ] | — | — |
| `BOOK-TC-003` | `BookingServiceTest.java` | [ ] | — | — |
| `BOOK-TC-004` | `BookingServiceTest.java` | [ ] | — | — |
| `BOOK-TC-007` | `BookingTimelineValidatorTest.java` | [ ] | — | — |

---

## 6. Entry / Exit Criteria

### Entry Criteria (Điều kiện bắt đầu)
- [x] Tài liệu kiến trúc [EDS_Module_2.md](file:///c:/Users/adona/Videos/su26-swp391-se2023-g3/07-Reports/EDS_Module_2.md) được Tech Lead phê duyệt.
- [x] Cơ sở dữ liệu local `ResortSpaDB` đã được seed dữ liệu mẫu đúng chuẩn.

### Exit Criteria (Điều kiện kết thúc — DoD)
- [ ] Tất cả các test cases JUnit cho Module 2 đều vượt qua (`mvn test`).
- [ ] Tỷ lệ bao phủ kiểm thử (Test Coverage) cho các class mới tạo đạt tối thiểu 80%.
- [ ] Không rò rỉ thông tin hộ chiếu thô (plaintext) ra log hệ thống hoặc cơ sở dữ liệu.

---

## 7. Rollback Plan

```bash
# Revert các file code java thay đổi
git checkout -- src/main/java/fu/se/smms/service/impl/BookingServiceImpl.java
git checkout -- src/main/java/fu/se/smms/entity/RoomGuestDeclaration.java

# Quay về commit ổn định gần nhất
git reset --hard HEAD
```
