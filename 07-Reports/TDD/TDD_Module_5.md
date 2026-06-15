# TEST-DRIVEN DEVELOPMENT SPECIFICATION FOR MODULE 5: CONSOLIDATED CHECKOUT & ANALYTICS

## Mẫu Đặc tả Kiểm thử Hướng Phát triển - Module 5

* **Document ID**: NSRMS-MODULE5-TDD-001
* **Version**: 1.0
* **Date**: 2026-06-14
* **Status**: Approved
* **Standard**: ISO/IEC/IEEE 29119-3:2021 — Software Testing Part 3: Test Documentation
* **Author**: Pham Anh Tuan
* **Reviewed by**: Hoang Tuan Anh
* **DPO Sign-off**: [x] Approved — 2026-06-14 — All Team
* **Approved by**: Pham Anh Tuan
* **Classification**: Internal — Confidential

### References:
* `02-Requirement/Module_5.md` — Functional requirements for Consolidated Checkout & Analytics
* `07-Reports/Bao_Cao_Module_5.md` — Verification & completion report of Module 5
* `06-Testing/TEST_CASES/UC21-25_CheckoutAnalytics_TESTCASE.md` — Detailed test case suite for UC21-25
* `SQL_DB_RESORT_SPA/resort_spa_db.sql` — Principal database schema
* `SQL_DB_RESORT_SPA/module5_table_definition.sql` — Module 5 database DDL & indexes

---

## CHANGELOG

> **Policy 4.4 — Immutable History**: Không bao giờ xóa thông tin cũ.

| Ngày | Người thực hiện | Nội dung thay đổi |
| :--- | :--- | :--- |
| 2026-06-14 | Antigravity Agent | Khởi tạo tài liệu — TDD spec cho Module 5 (Consolidated Checkout & Analytics) dựa trên template chuẩn và kết quả chạy test. |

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
| **Feature / Gap ID** | GAP-M5-001 |
| **Module** | Module 5 — Consolidated Checkout & Analytics |
| **Spec gốc** | NSRMS-MODULE5-EDS-001 |
| **Priority** | 🔴 P0 (Quy trình tài chính và giải phóng phòng nghỉ) |
| **Sprint** | S5 |
| **Milestone** | M3 Alpha — 2026-06-14 |
| **Data Classification** | Sensitive-PII / PII / Internal (Thông tin giao dịch tài chính VNPay, hóa đơn khách hàng, đánh giá chất lượng dịch vụ) |
| **Compliance Scope** | Luật giao dịch điện tử 91/2025, Nghị định 356/2025 về hóa đơn và chứng từ điện tử |
| **Upstream Dependencies** | Room Booking, Spa Booking, Food ordering services |
| **Downstream Consumers** | Financial Auditing, Manager's Dashboard |

---

## 2. Logic Issues Resolved

> [!IMPORTANT]
> **Bắt buộc điền trước khi viết test.**
> Liệt kê mọi sai lệch giữa spec thiết kế ban đầu và schema/policy/codebase thực tế.

| # | Spec gốc (sai / thiếu) | Thực tế (schema / policy) | Fix áp dụng trong test |
| :--- | :--- | :--- | :--- |
| L1 | Thiếu thiết kế kiểm soát trạng thái đơn hàng để khóa Check-out. | Booking còn đơn spa/food chưa làm xong vẫn có thể checkout. | Bổ sung phương thức `validateCheckoutLock` ném `BusinessException` (INV-409) chặn checkout nếu phát hiện các dịch vụ spa chưa `COMPLETED` hoặc food chưa `DELIVERED`. |
| L2 | Bỏ sót Báo cáo Hiệu suất Chuyên gia (Therapist Utilization) trong SRS. | Chỉ có báo cáo doanh thu chung. | Thiết kế công thức và query lấy tổng số phút trị liệu thực tế so với tổng thời gian trực ca của chuyên gia trong tháng để xuất báo cáo hiệu suất. |
| L3 | Thiếu cơ chế quản lý đặt cọc và hoàn trả (Refund/Deposit Flow). | VNPay thanh toán toàn bộ giá trị hóa đơn. | Invoice bóc tách thêm cột `deposit_amount` (30%) và `amount_due` (70% còn lại). VNPay chỉ thực hiện thu đúng số tiền `amount_due`. |
| L4 | Thiếu cấu trúc dữ liệu bảng Folio theo tiêu chuẩn AHLEI. | Dữ liệu dồn bill phân tán. | Sử dụng liên kết khóa ngoại tập trung `room_booking_id` để gộp toàn bộ các khoản spa_booking và food_order về Guest Folio. |

---

## 3. Test Design Specification (TDS)

### TDS-01 — Scope / Phạm vi
`Module 5` bao gồm các layer được kiểm thử tự động (JUnit 5 + Mockito) và kiểm thử khói thủ công (Smoke test API):
```text
├── Domain / Entity (Invoice, Feedback, PaymentTransactionLog, RoomBooking)
├── Services (InvoiceServiceImpl, FeedbackServiceImpl, RevenueServiceImpl)
├── Repository / DAO (InvoiceRepository, FeedbackRepository, PaymentTransactionLogRepository)
└── Controller / API Endpoints (InvoiceController, FeedbackController, RevenueController)
```

### TDS-02 — Test Basis / Cơ sở Kiểm thử

| Source | Items Derived |
| :--- | :--- |
| `Module_5.md` | UC21, UC22, UC23, UC24, UC25, BR-14, BR-15, BR-18, BR-19, BR-26, BR-27 |
| `resort_spa_db.sql` | Ràng buộc Unique `UQ_feedback_room_booking`, check constraints cho tiền tệ. |
| `module5_table_definition.sql` | Cấu trúc bảng `payment_transaction_log` (Audit Trail) |

### TDS-03 — Test Conditions and Coverage Items

| Condition ID | Test Condition | Coverage Item | Test Cases |
| :--- | :--- | :--- | :--- |
| TC-COND-001 | Tính toán chính xác tổng tiền hóa đơn bao gồm tiền phòng, spa, food và thuế 10% | `InvoiceServiceImpl.createInvoice` | `M5-TC-001` (TC-UC21-01) |
| TC-COND-002 | Tránh hoa don bị âm khi tiền cọc lớn hơn tổng tiền dịch vụ | `InvoiceServiceImpl.createInvoice` | `M5-TC-002` (TC-UC21-02) |
| TC-COND-003 | Chặn check-out nếu khách còn dịch vụ spa chưa xong | `InvoiceServiceImpl.validateCheckoutLock` | `M5-TC-003` (TC-UC22-09) |
| TC-COND-004 | Chặn check-out nếu khách còn đơn gọi món chưa giao | `InvoiceServiceImpl.validateCheckoutLock` | `M5-TC-004` (TC-UC22-10) |
| TC-COND-005 | Cập nhật trạng thái phòng thành DIRTY (BR-14) và Booking thành CHECKED_OUT sau khi checkout thành công | `InvoiceServiceImpl.performCheckout` | `M5-TC-005` (TC-UC22-11) |
| TC-COND-006 | Chỉ cho phép đánh giá khi đã Checked-out (BR-18) | `FeedbackServiceImpl.submitFeedback` | `M5-TC-006` (TC-UC23-03) |
| TC-COND-007 | Mỗi lượt đặt phòng chỉ gửi duy nhất 1 đánh giá (BR-19) | `FeedbackServiceImpl.submitFeedback` | `M5-TC-007` (TC-UC23-05) |
| TC-COND-008 | Ghi nhận nhật ký immutable khi thanh toán thành công (BR-26) | `InvoiceServiceImpl.markCashPayment` | `M5-TC-008` (TC-UC22-06) |

### TDS-04 — Test Techniques / Kỹ thuật Kiểm thử

| Kỹ thuật (ISO 29119-4) | Sử dụng cho | Lý do |
| :--- | :--- | :--- |
| Phân tích giá trị biên | Kiểm thử tính toán hóa đơn | Xác thực số tiền biên, chặn hóa đơn âm |
| Kiểm thử chuyển đổi trạng thái | Luồng thanh toán & checkout | Đảm bảo tính tuần tự (UNPAID -> PAID -> CHECKED_OUT) |
| Đoán lỗi | Chữ ký VNPay callback | Phát hiện giả mạo signature |

### TDS-05 — Test Data Requirements

| Fixture ID | Type | Value / Logic | Mục đích |
| :--- | :--- | :--- | :--- |
| FX-001 | DB Seed | Booking 1 (CONFIRMED, spa/food completed) | Test happy path checkout |
| FX-002 | DB Seed | Booking 2 (CONFIRMED, 1 spa session CONFIRMED) | Test checkout block (spa) |
| FX-003 | Config | `payment.vnpay.hash-secret=sandbox-secret` | Ký HMAC SHA512 |
| FX-004 | DB Seed | Booking 1 (CHECKED_OUT) | Gửi đánh giá dịch vụ |

---

## 4. Test Case Specification

### `M5-TC-001` — Happy Path - Create Invoice from Booking
* **Severity**: CRITICAL
* **Feature Under Test**: `InvoiceServiceImpl.createInvoice()`
* **TDD Phase**: 🟢 PASS
* **Condition Ref**: TC-COND-001

#### Preconditions:
* Booking 1 tồn tại trạng thái CONFIRMED.
* Có phát sinh tiền phòng (12.5M), dịch vụ F&B ngoài gói (320k).

#### Test Steps:
1. Gọi `createInvoice(1)`.
2. Kiểm tra các trường dữ liệu của `InvoiceDTO` trả về.

#### Expected Result (PASS):
* Trả về InvoiceDTO có `roomSubtotal = 12500000.0`, `foodSubtotal = 320000.0`, `taxAndFees = 1282000.0`, `finalAmount = 14102000.0`.
* `depositAmount = 3750000.0`, `amountDue = 10352000.0`.
* Trạng thái hóa đơn ban đầu là `UNPAID`.

#### Current Status: 🟢 PASS

---

### `M5-TC-002` — Deposit Exceeds Final Amount Guard
* **Severity**: HIGH
* **Feature Under Test**: `InvoiceServiceImpl.createInvoice()`
* **TDD Phase**: 🟢 PASS
* **Condition Ref**: TC-COND-002

#### Preconditions:
* Mock booking có tiền cọc lớn hơn tổng tiền phải trả của toàn bộ dịch vụ.

#### Test Steps:
1. Mock dữ liệu booking và gọi `createInvoice(bookingId)`.

#### Expected Result (PASS):
* Ném ra ngoại lệ `BusinessException` với mã lỗi `INV-409`.
* Không tạo hóa đơn mới trong database.

#### Current Status: 🟢 PASS

---

### `M5-TC-003` — Block Checkout by Pending Spa Service
* **Severity**: HIGH
* **Feature Under Test**: `InvoiceServiceImpl.validateCheckoutLock()`
* **TDD Phase**: 🟢 PASS
* **Condition Ref**: TC-COND-003

#### Preconditions:
* Booking 2 tồn tại và còn 1 buổi spa ở trạng thái CONFIRMED (chưa hoàn thành).

#### Test Steps:
1. Gọi `validateCheckoutLock(2)`.

#### Expected Result (PASS):
* Ném ra ngoại lệ `BusinessException` chứa thông điệp lỗi: "Không thể Check-out: Còn 1 buổi trị liệu Spa chưa hoàn thành".

#### Current Status: 🟢 PASS

---

### `M5-TC-004` — Block Checkout by Pending Food Order
* **Severity**: HIGH
* **Feature Under Test**: `InvoiceServiceImpl.validateCheckoutLock()`
* **TDD Phase**: 🟢 PASS
* **Condition Ref**: TC-COND-004

#### Preconditions:
* Booking có đơn hàng F&B ở trạng thái PREPARING (chưa bàn giao cho khách).

#### Test Steps:
1. Gọi `validateCheckoutLock(bookingId)`.

#### Expected Result (PASS):
* Ném ra ngoại lệ `BusinessException` báo lỗi có đơn F&B chưa hoàn thành.

#### Current Status: 🟢 PASS

---

### `M5-TC-005` — Checkout Success - Update Booking and Room Status
* **Severity**: CRITICAL
* **Feature Under Test**: `InvoiceServiceImpl.performCheckout()`
* **TDD Phase**: 🟢 PASS
* **Condition Ref**: TC-COND-005

#### Preconditions:
* Hóa đơn 1 đã chuyển sang trạng thái `PAID`.
* Khách không còn dịch vụ nào chưa hoàn thành.

#### Test Steps:
1. Gọi `performCheckout(1)`.
2. Truy vấn trạng thái phòng và booking trong database.

#### Expected Result (PASS):
* Trạng thái Booking 1 chuyển sang `CHECKED_OUT`.
* Trạng thái phòng của phòng tương ứng chuyển sang `DIRTY` (BR-14).

#### Current Status: 🟢 PASS

---

### `M5-TC-006` — Block Feedback for Non-Checked-Out Bookings (BR-18)
* **Severity**: HIGH
* **Feature Under Test**: `FeedbackServiceImpl.submitFeedback()`
* **TDD Phase**: 🟢 PASS
* **Condition Ref**: TC-COND-006

#### Preconditions:
* Booking có trạng thái `CONFIRMED` (chưa checkout).

#### Test Steps:
1. Gửi request submit feedback cho booking này.

#### Expected Result (PASS):
* Ném ra ngoại lệ `BusinessException` với mã lỗi `PAY-409` (hoặc thông điệp nhắc nhở khách hàng chưa check-out).

#### Current Status: 🟢 PASS

---

### `M5-TC-007` — Single Review Constraint (BR-19)
* **Severity**: HIGH
* **Feature Under Test**: `FeedbackServiceImpl.submitFeedback()`
* **TDD Phase**: 🟢 PASS
* **Condition Ref**: TC-COND-007

#### Preconditions:
* Booking đã có 1 đánh giá lưu trong database.

#### Test Steps:
1. Tiếp tục gọi `submitFeedback()` lần thứ 2 cho cùng booking đó.

#### Expected Result (PASS):
* Hệ thống chặn và ném ngoại lệ `BusinessException`: "Đặt phòng này đã có đánh giá. Mỗi lượt đặt phòng chỉ được gửi một đánh giá duy nhất."

#### Current Status: 🟢 PASS

---

### `M5-TC-008` — Cash Payment Logs Immutable Audit Trail (BR-26)
* **Severity**: CRITICAL
* **Feature Under Test**: `InvoiceServiceImpl.markCashPayment()`
* **TDD Phase**: 🟢 PASS
* **Condition Ref**: TC-COND-008

#### Preconditions:
* Hóa đơn ở trạng thái `UNPAID`.

#### Test Steps:
1. Gọi `markCashPayment(invoiceId)`.
2. Kiểm tra bảng `payment_transaction_log`.

#### Expected Result (PASS):
* Hóa đơn cập nhật thành `PAID`.
* Sinh ra bản ghi audit log ghi nhận `payment_method = CASH`, `amount` khớp với `amount_due` của hóa đơn, thời gian thanh toán chính xác.

#### Current Status: 🟢 PASS

---

## 5. Red-Green-Refactor Tracker

| TC ID | Test File | 🔴 RED confirmed | 🟢 GREEN (commit) | 🔵 REFACTOR note |
| :--- | :--- | :---: | :--- | :--- |
| `M5-TC-001` | `InvoiceServiceImplTest.java` | ✅ | Passed | Tối ưu hóa truy vấn native SQL cộng tiền |
| `M5-TC-002` | `InvoiceServiceImplTest.java` | ✅ | Passed | Thêm kiểm tra exception ném ra đúng code |
| `M5-TC-003` | `InvoiceServiceImplTest.java` | ✅ | Passed | Verify thông điệp chặn do Spa chính xác |
| `M5-TC-004` | `InvoiceServiceImplTest.java` | ✅ | Passed | Verify thông điệp chặn do F&B chính xác |
| `M5-TC-005` | `InvoiceServiceImplTest.java` | ✅ | Passed | Đảm bảo chuyển phòng sang `DIRTY` thông qua batch update |
| `M5-TC-006` | `FeedbackServiceImplTest.java` | ✅ | Passed | Kiểm tra trạng thái booking trước khi insert |
| `M5-TC-007` | `FeedbackServiceImplTest.java` | ✅ | Passed | Ràng buộc kết hợp duy nhất ở tầng DB và Code |
| `M5-TC-008` | `InvoiceServiceImplTest.java` | ✅ | Passed | Assert log record được sinh ra chính xác |

---

## 6. Entry / Exit Criteria

### Entry Criteria (Điều kiện bắt đầu)
- [x] Schema và dữ liệu mẫu mở rộng của Module 5 đã được nạp thành công.
- [x] Thiết lập biến môi trường JDK 21+ và Maven trong PATH.
- [x] Config các thuộc tính VNPay sandbox trong file properties.

### Exit Criteria (Điều kiện kết thúc)
- [x] Chạy test maven clean thành công `mvn test -Dtest=InvoiceServiceImplTest,FeedbackServiceImplTest` đạt **26/26 tests PASS 100%**.
- [x] Không còn lỗi nợ dịch vụ nào khi thực hiện checkout.
- [x] Các endpoint API trả về đúng mã code chuẩn hóa (`INV-*`, `PAY-*`).

---

## 7. Rollback Plan

```powershell
# Revert các file code đã sửa nếu phát hiện lỗi nghiêm trọng
git checkout -- src/main/java/fu/se/smms/service/impl/InvoiceServiceImpl.java
git checkout -- src/main/java/fu/se/smms/service/impl/FeedbackServiceImpl.java

# Revert database về trạng thái backup trước khi sửa schema
sqlcmd -S localhost,1433 -U sa -P "YourPassword" -Q "DROP DATABASE ResortSpaDB;"
sqlcmd -S localhost,1433 -U sa -P "YourPassword" -i SQL_DB_RESORT_SPA/resort_spa_db.sql
```
