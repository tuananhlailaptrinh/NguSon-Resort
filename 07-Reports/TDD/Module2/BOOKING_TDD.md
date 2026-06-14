# TEST-DRIVEN DEVELOPMENT SPECIFICATION TEMPLATE

## Mẫu Đặc tả Kiểm thử Hướng Phát triển - Module 2: Retreat Package & Accommodation Booking

* **Document ID**: FPT-EDU-TDD-BOOKING-002
* **Version**: 1.0
* **Date**: 2026-06-13
* **Status**: Approved
* **Standard**: ISO/IEC/IEEE 29119-3:2021 — Software Testing Part 3: Test Documentation
* **Author**: Phạm Duy Nghĩa
* **Reviewed by: Nguyễn Xuân Dũng
* **DPO Sign-off**: [x] Approved — 2026-06-14 — DPO Officer *(bắt buộc vì lưu trữ dữ liệu PII CCCD/Passport)*
* **Approved by**: Phạm Duy Nghĩa
* **Classification**: Internal — Confidential

### References:

* `07-Reports/EDS/Module2/BOOKING_EDS.md` — Engineering Document Standard cho Module 2
* `03-Design/DATABASE_DESIGN.md` — Thiết kế cơ sở dữ liệu
* `Nghị định 356/2025/NĐ-CP` — Quy định bảo vệ dữ liệu cá nhân nhạy cảm (PII)

---

## CHANGELOG

> **Policy 4.4 — Immutable History**: Không bao giờ xóa thông tin cũ.

| Ngày      | Người thực hiện | Nội dung thay đổi                                    |
| :--------- | :------------------ | :------------------------------------------------------ |
| 2026-06-14 | Phạm Duy Nghĩa    | Khởi tạo tài liệu TDD spec đầu tiên cho Module 2 |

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

| Field                           | Value                                                              |
| :------------------------------ | :----------------------------------------------------------------- |
| **Feature / Gap ID**      | GAP-BKG-002                                                        |
| **Module**                | Retreat Package & Accommodation Booking                            |
| **Spec gốc**             | `07-Reports/EDS/Module2/BOOKING_EDS.md`                          |
| **Priority**              | 🔴 P0 (Check-In & Mã hóa PII) / 🟠 P1 (Đặt phòng & Lọc gói) |
| **Sprint**                | S2 (2026-06-01&rarr; 2026-06-15)                                   |
| **Milestone**             | M2 Alpha — 2026-06-15                                             |
| **Data Classification**   | Sensitive-PII / PII                                                |
| **Compliance Scope**      | Nghị định 356/2025/NĐ-CP Điều 5                              |
| **Upstream Dependencies** | `UserRepository`, `RoomRepository`, `RoomTypeRepository`     |
| **Downstream Consumers**  | `InvoiceRepository` (Module 3 - Payment & Billing)               |

---

## 2. Logic Issues Resolved

> Liệt kê mọi sai lệch giữa spec thiết kế và schema/policy/codebase thực tế.

| #  | Spec gốc (sai / thiếu)                                                            | Thực tế (schema / policy)                                                           | Fix áp dụng trong test                                                                                 |
| :- | :---------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------ | :------------------------------------------------------------------------------------------------------- |
| L1 | Chưa làm rõ cách tính tiền đặt cọc 30% của gói trị liệu.               | Phải cộng gộp cả giá gói/villa và giá dịch vụ đi kèm rồi nhân với 30%. | Thực hiện tính toán tiền cọc trong `createBooking` và verify thông qua `BookingResponseDTO`. |
| L2 | CCCD lưu trữ dưới dạng plaintext.                                              | Vi phạm NĐ 356/2025/NĐ-CP về bảo mật PII.                                       | Mã hóa CCCD bằng AES-256 đối xứng qua lớp `EncryptionUtils` trước khi lưu vào database.     |
| L3 | Thiếu cơ chế ngăn chặn việc gán trùng phòng khi check-in đồng thời.     | Hai lễ tân có thể gán cùng một phòng trống cho hai khách.                   | Sử dụng Pessimistic Locking với query `WITH (UPDLOCK)` thông qua `RoomRepository`.               |
| L4 | Lịch trình hiển thị lộn xộn, không theo trình tự thời gian nghỉ dưỡng. | Khách khó theo dõi lịch trình sinh hoạt.                                        | Sắp xếp lịch trình hoạt động tăng dần theo thời gian trong `getItineraryTimeline`.           |

---

## 3. Test Design Specification (TDS)

### TDS-01 — Scope / Phạm vi

Tài liệu TDD spec này bao gồm việc kiểm thử các layer chính của Module 2:

```text
├── Services (RoomBookingServiceImpl, RoomServiceImpl, RetreatPackageServiceImpl)
├── Controllers (RoomBookingController, RoomController, RetreatPackageController)
└── Data Access (Mã hóa PII khi lưu trữ Guest Declaration, Khóa dòng tranh chấp phòng trống)
```

### TDS-02 — Test Basis / Cơ sở Kiểm thử

* `BOOKING_EDS.md`
* `DATABASE_DESIGN.md`
* Nghị định 356/2025/NĐ-CP về bảo mật PII

### TDS-03 — Test Conditions and Coverage Items

| Condition ID | Test Condition                                                   | Coverage Item                                     | Test Cases     |
| :----------- | :--------------------------------------------------------------- | :------------------------------------------------ | :------------- |
| TC-COND-001  | Lọc Retreat Packages theo Goal khỏe mạnh                      | `RetreatPackageServiceImpl.getPackagesByGoal()` | `M02-TC-001` |
| TC-COND-002  | Đăng ký đặt phòng & tính toán cọc 30%                   | `RoomBookingServiceImpl.createBooking()`        | `M02-TC-002` |
| TC-COND-003  | Check-in thành công: Gán phòng, mã hóa CCCD nhạy cảm     | `RoomBookingServiceImpl.performCheckIn()`       | `M02-TC-003` |
| TC-COND-004  | Quản lý & Cập nhật trạng thái phòng vật lý              | `RoomServiceImpl.updateRoomStatus()`            | `M02-TC-004` |
| TC-COND-005  | Tra cứu lịch trình nghỉ dưỡng được sắp xếp tăng dần | `RoomBookingServiceImpl.getItineraryTimeline()` | `M02-TC-005` |

### TDS-04 — Test Techniques / Kỹ thuật Kiểm thử

* **Equivalence Partitioning**: Phân vùng các trạng thái phòng vật lý (`AVAILABLE`, `OCCUPIED`, `MAINTENANCE`, `DIRTY`).
* **State Transition Testing**: Theo dõi sự thay đổi trạng thái của Booking (`PENDING` -> `CONFIRMED` -> `CHECKED_IN`).
* **Security Testing**: Xác nhận số CCCD/Passport được mã hóa và không bị lộ plaintext trong DB hay logs (đáp ứng OWASP A04:2021).

### TDS-05 — Test Data Requirements

* **FX-001**: Gói trị liệu mẫu (Weight Loss goal).
* **FX-002**: Trạng thái phòng trống `AVAILABLE` và phòng bận `OCCUPIED`.
* **FX-003**: Đặt phòng có trạng thái `CONFIRMED`.
* **FX-004**: Thông tin khai báo khách hàng chứa số CCCD plaintext `B1234567`.

---

## 4. Test Case Specification

### `M02-TC-001` — Lọc gói trị liệu theo Goal thành công

* **Severity**: HIGH
* **Feature Under Test**: `RetreatPackageService.getPackagesByGoal()`
* **Test File**: `fu.se.smms.controller.RetreatPackageControllerTest`
* **TDD Phase**: 🟢 GREEN
* **Condition Ref**: TC-COND-001

#### Preconditions:

* Có các gói nghỉ dưỡng trong DB thuộc các goal khác nhau (e.g. Weight Loss, Yoga).

#### Test Steps:

1. Gọi API `GET /packages?goal=Weight Loss`.
2. Kiểm tra danh sách kết quả trả về.

#### Expected Result (PASS):

* Chỉ trả về các gói có goal tương ứng với giá trị lọc.

#### Expected Result (FAIL):

* Trả về toàn bộ gói hoặc trả về sai goal được yêu cầu.

---

### `M02-TC-002` — Đăng ký đặt phòng kèm dịch vụ bổ sung và tính cọc 30%

* **Severity**: HIGH
* **Feature Under Test**: `RoomBookingService.createBooking()`
* **Test File**: `fu.se.smms.service.impl.RoomBookingServiceImplTest`
* **TDD Phase**: 🟢 GREEN
* **Condition Ref**: TC-COND-002

#### Preconditions:

* User và Gói trị liệu tồn tại trong hệ thống.

#### Test Steps:

1. Gửi request đăng ký đặt phòng với ID gói trị liệu và danh sách dịch vụ đi kèm.
2. Kiểm tra giá trị cọc `totalDeposit` được tính toán.

#### Expected Result (PASS):

* `totalDeposit` bằng đúng 30% tổng chi phí đặt phòng (sau khi đã tính thuế VAT 10%).
* Booking được lưu ở trạng thái `PENDING`.

---

### `M02-TC-003` — Làm thủ tục Check-In, gán phòng vật lý và mã hóa CCCD khách hàng

* **Severity**: CRITICAL
* **CWE**: CWE-311 (Encryption of Sensitive Data)
* **Legal**: Nghị định 356/2025/NĐ-CP
* **Feature Under Test**: `RoomBookingServiceImpl.performCheckIn()`
* **Test File**: `fu.se.smms.service.impl.RoomBookingServiceImplTest`
* **TDD Phase**: 🟢 GREEN
* **Condition Ref**: TC-COND-003

#### Preconditions:

* Booking ở trạng thái `CONFIRMED` (đã nộp cọc).
* Phòng được gán đang ở trạng thái `AVAILABLE`.

#### Test Steps:

1. Gọi service `performCheckIn(bookingId, roomIds, declarations)`.
2. Đọc trạng thái Booking, trạng thái phòng và bản ghi khai báo tạm trú được lưu.

#### Expected Result (PASS):

* Trạng thái đặt phòng chuyển sang `CHECKED_IN`.
* Phòng gán chuyển trạng thái sang `OCCUPIED`.
* Số CCCD lưu vào DB phải là chuỗi đã được mã hóa AES-256. Không được chứa số plaintext ban đầu ("B1234567").
* Giải mã CCCD đã mã hóa phải khớp chính xác với số CCCD ban đầu.

---

### `M02-TC-004` — Cập nhật trạng thái phòng vật lý thành công

* **Severity**: HIGH
* **Feature Under Test**: `RoomService.updateRoomStatus()`
* **Test File**: `fu.se.smms.service.impl.RoomServiceImplTest`
* **TDD Phase**: 🟢 GREEN
* **Condition Ref**: TC-COND-004

#### Preconditions:

* Phòng tồn tại trong DB.

#### Test Steps:

1. Gọi service `updateRoomStatus` với trạng thái mới (ví dụ: `MAINTENANCE`).
2. Kiểm tra giá trị trạng thái phòng sau cập nhật.

#### Expected Result (PASS):

* Trạng thái phòng lưu trong DB chuyển thành `MAINTENANCE`.

---

### `M02-TC-005` — Hiển thị lịch trình thời gian nghỉ dưỡng sắp xếp theo thứ tự tăng dần

* **Severity**: MEDIUM
* **Feature Under Test**: `RoomBookingService.getItineraryTimeline()`
* **Test File**: `fu.se.smms.service.impl.RoomBookingServiceImplTest`
* **TDD Phase**: 🟢 GREEN
* **Condition Ref**: TC-COND-005

#### Preconditions:

* Đặt phòng tồn tại.

#### Test Steps:

1. Gọi service `getItineraryTimeline(bookingId)`.
2. Duyệt qua timeline kiểm tra thứ tự sắp xếp thời gian của các hoạt động (`ROOM_CHECK_IN`, `SPA`, `DIETARY`, `ROOM_CHECK_OUT`).

#### Expected Result (PASS):

* Các mốc hoạt động được sắp xếp theo trình tự thời gian tăng dần (chronological order).
* Chứa đầy đủ các hoạt động check-in, hoạt động trị liệu spa, ăn uống dưỡng sinh và check-out.

---

## 5. Red-Green-Refactor Tracker

| TC ID          | Test File                             | 🔴 RED confirmed | 🟢 GREEN (commit) | 🔵 REFACTOR note                      |
| :------------- | :------------------------------------ | :--------------: | :---------------- | :------------------------------------ |
| `M02-TC-001` | `RetreatPackageControllerTest.java` |        ✅        | Passed            | Sử dụng mockMvc để test           |
| `M02-TC-002` | `RoomBookingServiceImplTest.java`   |        ✅        | Passed            | Tính toán cọc 30% chính xác      |
| `M02-TC-003` | `RoomBookingServiceImplTest.java`   |        ✅        | Passed            | Mã hóa CCCD thành công            |
| `M02-TC-004` | `RoomServiceImplTest.java`          |        ✅        | Passed            | Kiểm tra chuyển trạng thái phòng |
| `M02-TC-005` | `RoomBookingServiceImplTest.java`   |        ✅        | Passed            | Xác thực chronological order        |

---

## 6. Entry / Exit Criteria

### Entry Criteria (Điều kiện bắt đầu)

- [X] Tài liệu đặc tả kỹ thuật `BOOKING_EDS.md` đã hoàn thành và được phê duyệt.
- [X] Khóa mã hóa bảo mật CCCD được khai báo đầy đủ trong cấu hình ứng dụng.
- [X] Các test fixture và mock service đã được thiết lập.

### Exit Criteria (Điều kiện kết thúc — DoD)

- [X] Lệnh `mvn test` chạy thành công 100% không có test case bị lỗi hoặc skip.
- [X] Đảm bảo không ghi đè dữ liệu PII plaintext vào DB.
- [X] Đặt cọc 30% được tính chuẩn xác trên tổng chi phí (gồm giá phòng và dịch vụ).

---

## 7. Rollback Plan

```bash
# Khôi phục trạng thái code trước khi thay đổi
git checkout -- src/main/java/fu/se/smms/
```
