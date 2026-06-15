# ENGINEERING DOCUMENT STANDARD (EDS) v2.0
## Module 5: Consolidated Checkout & Analytics

| Field              | Value                                |
| :-------------------| :-------------------------------------|
| **Document ID**    | NSRMS-MODULE5-IMP-001                |
| **Version**        | 1.0                                  |
| **Date**           | 2026-06-14                           |
| **Status**         | Approved                             |
| **Document Owner** | Pham Anh Tuan                        |
| **Author**         | Pham Anh Tuan                        |
| **Reviewed by**    | Hoang Tuan Anh                       |
| **DPO Sign-off**   | [x] Approved — 2026-06-14 — All Team |
| **Approved by**    | Pham Anh Tuan                  |
| **Last Review**    | 2026-06-14                           |
| **Based on EDS**   | v2.0                                 |

---

## CHANGELOG

> **Policy 4.4 — Immutable History**: Không bao giờ xóa thông tin cũ. Mọi thay đổi phải ghi vào bảng này.

| Ngày | Người thực hiện | Nội dung thay đổi |
| :--- | :--- | :--- |
| 2026-06-14 | Antigravity Agent | Khởi tạo tài liệu đặc tả hiện thực hóa cho Module 5 (Consolidated Checkout & Analytics) theo chuẩn EDS v2.0. |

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

Module 5 quản lý tài chính ở chặng cuối của khách lưu trú (Consolidated Folio), thực hiện check-out giải phóng phòng nghỉ, xử lý tích hợp cổng thanh toán trực tuyến VNPay, quản lý đánh giá của khách sau kỳ nghỉ, và cung cấp các báo cáo phân tích doanh thu cùng hiệu suất vận hành (buồng phòng và chuyên gia trị liệu).

| Field | Value |
| :--- | :--- |
| **Module Name** | Consolidated Checkout & Analytics |
| **Bounded Context** | Guest Checkout, Billing, and Analytics |
| **Data Classification** | Confidential / PII (Thông tin khách hàng, số điện thoại, chi phí hóa đơn, đánh giá) |
| **Compliance Scope** | Luật An toàn thông tin mạng 2015, Luật Giao dịch điện tử 2025, Chuẩn kế toán khách sạn AHLEI |
| **Upstream Dependencies** | `room_booking`, `room_booking_detail`, `spa_booking`, `food_order` |
| **Downstream Consumers** | Audit Trail Ledger, Manager Dashboard, Financial Reports |

---

## 2. Ma trận Truy vết (Traceability Matrix)

| Requirement ID | Loại | Mô tả yêu cầu | Thành phần Code | Compliance Target | ADR liên quan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Consolidated Billing** | BR | Chặn checkout nếu còn dịch vụ spa/food chưa hoàn thành | `InvoiceServiceImpl.validateCheckoutLock` | Tránh thất thoát tài chính | ADR-002 |
| **BR-14** | BR | Giải phóng phòng về trạng thái `DIRTY` sau checkout | `InvoiceServiceImpl.performCheckout` | Quy trình buồng phòng | — |
| **BR-15** | BR | Tự động gom hóa đơn theo `room_booking_id` | `InvoiceServiceImpl.createInvoice` | Chuẩn AHLEI | ADR-001 |
| **BR-18** | BR | Chỉ cho phép gửi đánh giá sau khi đã checked-out | `FeedbackServiceImpl.submitFeedback` | Tính trung thực dữ liệu | — |
| **BR-19** | BR | Mỗi booking chỉ được phép đánh giá duy nhất 1 lần | `UQ_feedback_room_booking` trong DB | Tính nhất quán | ADR-003 |
| **BR-26** | BR | Lịch sử thanh toán không thể sửa xóa (Immutable Audit) | `payment_transaction_log` | Luật kế toán / Audit | — |
| **BR-27** | BR | Doanh thu bóc tách theo phòng nghỉ, spa, và F&B | `RevenueServiceImpl.getRevenueDashboard` | Báo cáo tài chính | — |

---

## 3. Architecture Decision Records (ADR)

### ADR-001 — Dồn hóa đơn sử dụng Native SQL Query trực tiếp
* **Status**: Accepted
* **Date**: 2026-06-10
* **Context**: Việc dồn dữ liệu từ các bộ phận phòng nghỉ, spa, ăn uống tốn nhiều lượt join và tính toán logic. Dùng JPA thuần sẽ sinh câu query không tối ưu.
* **Decision**: Viết Native SQL Query trong `InvoiceRepository` để tính trực tiếp subtotal của phòng nghỉ, spa (`is_package_included = 0`), và food (`is_package_included = 0`).
* **Consequences**:
  * *Tích cực*: Tốc độ query nhanh, bóc tách chính xác các dịch vụ nằm ngoài gói retreat.
  * *Tiêu cực*: Phụ thuộc vào phương ngữ SQL Server của dự án.

### ADR-002 — Thực hiện Validate Khóa Checkout thời gian thực
* **Status**: Accepted
* **Date**: 2026-06-11
* **Context**: Cần ngăn chặn việc khách rời đi trong khi còn các dịch vụ chưa thanh toán hoặc chưa thực hiện xong.
* **Decision**: Thêm API endpoint `GET /api/invoices/booking/{id}/validate-checkout` và kiểm tra trước khi đổi trạng thái phòng.
* **Consequences**:
  * *Tích cực*: Tránh việc thất thoát hóa đơn dịch vụ của resort.

### ADR-003 — Ràng buộc đánh giá duy nhất ở cả tầng DB và Application
* **Status**: Accepted
* **Date**: 2026-06-11
* **Decision**: Thêm ràng buộc `UNIQUE(room_booking_id)` trên bảng `feedback` và viết mã kiểm tra tồn tại trong `FeedbackServiceImpl`.

---

## 4. Non-Functional Requirements & SLA

### 4.1. Performance & Availability
* **Latency**: Thời gian tải Dashboard Doanh thu và báo cáo hiệu suất (p99) < 400ms nhờ tối ưu Index.
* **Availability**: Hệ thống thanh toán hóa đơn hoạt động ổn định 99.9%.

### 4.2. Data Integrity & Retention
* **Durability**: Mọi hóa đơn thanh toán thành công bắt buộc phải có record tương ứng tại bảng `payment_transaction_log` (không hỗ trợ xóa).
* **Consistency**: Trạng thái phòng nghỉ luôn đồng bộ với trạng thái check-out thời gian thực.

---

## 5. Static Modeling (Mô hình Tĩnh)

### 5.1. Data Structure (SQL Server Schema & Entity Mapping)

```sql
-- Bảng Invoice chứa dữ liệu dồn hóa đơn
CREATE TABLE [dbo].[invoice] (
    [invoice_id] INT IDENTITY(1,1) NOT NULL,
    [user_id] INT NOT NULL,
    [room_booking_id] INT NOT NULL,
    [room_subtotal] DECIMAL(15, 2) DEFAULT 0.00 NOT NULL,
    [spa_subtotal] DECIMAL(15, 2) DEFAULT 0.00 NOT NULL,
    [food_subtotal] DECIMAL(15, 2) DEFAULT 0.00 NOT NULL,
    [tax_and_fees] DECIMAL(15, 2) DEFAULT 0.00 NOT NULL,
    [final_amount] DECIMAL(15, 2) DEFAULT 0.00 NOT NULL,
    [deposit_amount] DECIMAL(15, 2) DEFAULT 0.00 NOT NULL,
    [amount_due] DECIMAL(15, 2) DEFAULT 0.00 NOT NULL,
    [status] VARCHAR(50) DEFAULT 'UNPAID' NOT NULL,
    [payment_time] DATETIME NULL,
    [vnpay_tran_id] VARCHAR(100) NULL,
    CONSTRAINT [PK_invoice] PRIMARY KEY CLUSTERED ([invoice_id] ASC),
    CONSTRAINT [UQ_invoice_room_booking] UNIQUE ([room_booking_id])
);

-- Bảng Feedback đánh giá dịch vụ
CREATE TABLE [dbo].[feedback] (
    [feedback_id] INT IDENTITY(1,1) NOT NULL,
    [room_booking_id] INT NOT NULL,
    [user_id] INT NOT NULL,
    [rating] INT NOT NULL,
    [comment] NVARCHAR(1000) NULL,
    [is_toxic] BIT DEFAULT 0 NOT NULL,
    [created_at] DATETIME DEFAULT GETDATE() NOT NULL,
    CONSTRAINT [PK_feedback] PRIMARY KEY CLUSTERED ([feedback_id] ASC),
    CONSTRAINT [UQ_feedback_room_booking] UNIQUE ([room_booking_id])
);

-- Bảng Payment Transaction Log lưu vết audit trail
CREATE TABLE [dbo].[payment_transaction_log] (
    [log_id] INT IDENTITY(1,1) NOT NULL,
    [invoice_id] INT NOT NULL,
    [payment_method] VARCHAR(50) NOT NULL,
    [amount] DECIMAL(15, 2) NOT NULL,
    [transaction_reference] VARCHAR(100) NULL,
    [created_at] DATETIME DEFAULT GETDATE() NOT NULL,
    CONSTRAINT [PK_payment_transaction_log] PRIMARY KEY CLUSTERED ([log_id] ASC)
);
```

---

## 6. Dynamic Modeling (Mô hình Động)

### 6.1. Sequence Diagram — Tạo Hóa Đơn & Check-out

```plantuml
@startuml
actor Receptionist
participant InvoiceController
participant InvoiceServiceImpl
database SQLServer

Receptionist -> InvoiceController: POST /api/invoices/create?bookingId=1
activate InvoiceController
InvoiceController -> InvoiceServiceImpl: createInvoice(1)
activate InvoiceServiceImpl
InvoiceServiceImpl -> SQLServer: Lấy giá phòng, tính spa_subtotal, food_subtotal
SQLServer --> InvoiceServiceImpl: Dữ liệu chi phí phát sinh
InvoiceServiceImpl -> InvoiceServiceImpl: Tính thuế 10%, trừ tiền cọc 30%
InvoiceServiceImpl -> SQLServer: Lưu Invoice (UNPAID)
InvoiceServiceImpl --> InvoiceController: InvoiceDTO
deactivate InvoiceServiceImpl
InvoiceController --> Receptionist: 200 OK (Invoice Details)
deactivate InvoiceController

Receptionist -> InvoiceController: POST /api/invoices/1/cash-payment
activate InvoiceController
InvoiceController -> InvoiceServiceImpl: markCashPayment(1)
activate InvoiceServiceImpl
InvoiceServiceImpl -> SQLServer: Cập nhật status='PAID' & Ghi audit log
InvoiceServiceImpl --> InvoiceController: InvoiceDTO (PAID)
deactivate InvoiceServiceImpl
InvoiceController --> Receptionist: 200 OK
deactivate InvoiceController

Receptionist -> InvoiceController: POST /api/invoices/1/perform-checkout
activate InvoiceController
InvoiceController -> InvoiceServiceImpl: performCheckout(1)
activate InvoiceServiceImpl
InvoiceServiceImpl -> SQLServer: Check validate, update room_status='DIRTY', booking_status='CHECKED_OUT'
InvoiceServiceImpl --> InvoiceController: Success Message
deactivate InvoiceServiceImpl
InvoiceController --> Receptionist: 200 OK (Checkout Complete)
deactivate InvoiceController
@enduml
```

---

## 7. Domain Event Catalog

| Event Name | Trigger | Publisher | Subscriber(s) | Payload Schema | Async? |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `InvoicePaid` | Khi hóa đơn được thanh toán cash hoặc VNPay | `InvoiceServiceImpl` | Revenue report updater | `{invoiceId, amount, method}` | No |
| `RoomReleased` | Khi check-out thành công | `InvoiceServiceImpl` | Housekeeping alert service | `{roomId, roomNumber, status: 'DIRTY'}` | Yes |

---

## 8. Interface Specification (Đặc tả Giao diện)

### 8.1. Service Contract

```java
public interface InvoiceService {
    InvoiceDTO createInvoice(Integer bookingId);
    InvoiceDTO getInvoiceById(Integer invoiceId);
    List<InvoiceDTO> getInvoicesByUserId(Integer userId);
    VNPayPaymentDTO createPaymentUrl(Integer invoiceId);
    InvoiceDTO markCashPayment(Integer invoiceId);
    InvoiceDTO processVNPayCallback(Map<String, String> callbackParams);
    void validateCheckoutLock(Integer bookingId);
    void performCheckout(Integer invoiceId);
}
```

```java
public interface FeedbackService {
    FeedbackDTO submitFeedback(FeedbackDTO dto);
    List<FeedbackDTO> getFeedbackByRoomBookingId(Integer bookingId);
}
```

---

## 9. API Specification

| Method | Path | Auth Level | Required Roles | Rate Limit | Idempotent? |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **POST** | `/api/invoices/create` | Staff | `RECEPTIONIST`, `ADMIN` | 60/min | Yes |
| **POST** | `/api/invoices/:id/cash-payment` | Staff | `RECEPTIONIST`, `ADMIN` | 60/min | No |
| **POST** | `/api/invoices/:id/payment-url` | Guest/Staff | `GUEST`, `RECEPTIONIST` | 30/min | Yes |
| **POST** | `/api/invoices/:id/perform-checkout` | Staff | `RECEPTIONIST`, `ADMIN` | 60/min | No |
| **GET** | `/api/invoices/booking/:bookingId/validate-checkout` | Staff | `RECEPTIONIST` | 100/min | Yes |
| **POST** | `/api/feedback/submit` | Guest | `GUEST` | 10/min | No |
| **GET** | `/api/revenue/dashboard` | Manager | `MANAGER`, `ADMIN` | 60/min | Yes |
| **GET** | `/api/revenue/occupancy-report` | Manager | `MANAGER`, `ADMIN` | 60/min | Yes |

---

## 10. Bảng mã lỗi (Error Codes)

| Code | HTTP Status | Message (VI) | Trigger Condition |
| :--- | :---: | :--- | :--- |
| `INV-404` | 404 | Không tìm thấy đặt phòng hoặc hóa đơn | Truy cập ID không tồn tại |
| `INV-409` | 409 | Không thể Check-out: Còn dịch vụ chưa hoàn thành | Kiểm tra trạng thái đơn hàng bị lỗi |
| `INV-403` | 403 | Chữ ký thanh toán không hợp lệ | VNPay secure hash không khớp |
| `PAY-409` | 409 | Đặt phòng này đã có đánh giá | Gửi phản hồi lần thứ 2 cho 1 booking |
| `PAY-400` | 400 | Điểm đánh giá không hợp lệ | Rating nằm ngoài khoảng 1-5 |

---

## 11. Quy trình Triển khai (Step-by-Step)

1. Khởi tạo schema gốc từ file `resort_spa_db.sql`.
2. Chạy extension dữ liệu mẫu `module5_extension.sql` để thiết lập dữ liệu mock.
3. Đảm bảo cấu hình VNPay trong `application.properties` đã chỉ định đúng môi trường sandbox.
4. Build và kiểm thử gói backend:
   ```bash
   mvn clean compile test -Dtest=InvoiceServiceImplTest,FeedbackServiceImplTest
   ```
5. Deploy package lên server Tomcat local hoặc production.

---

## 12. Rollback & Incident Runbook

### 12.1. Rollback Procedure
* Bước 1: Revert code về commit hoạt động ổn định gần nhất.
* Bước 2: Thực thi script khôi phục DB nếu có thay đổi cột.
  ```sql
  ALTER TABLE dbo.invoice DROP CONSTRAINT UQ_invoice_room_booking;
  ```

---

## 13. Kịch bản Kiểm thử Chi tiết
* Xem chi tiết các kịch bản kiểm thử (gồm 29 test cases từ unit test đến manual test) tại [TDD_Module_5.md](file:///c:/Users/Administrator/Videos/FontendFor_SWP391/07-Reports/TDD_Module_5.md).

---

## 14. Phương pháp Xác minh
* Sử dụng JUnit 5 kiểm thử logic nghiệp vụ.
* Sử dụng DB Inspection để đảm bảo không rò rỉ hoặc thiếu thông tin thanh toán.
* Sử dụng Postman để kiểm tra tính toàn vẹn của response JSON từ các REST API.

---

## 15. Mẫu thử thực tế (API Verification Samples)

### 15.1. POST `/api/invoices/create?bookingId=1`
* **Response (200 OK)**:
```json
{
  "invoiceId": 1,
  "userId": 5,
  "bookingId": 1,
  "roomSubtotal": 12500000.0,
  "spaSubtotal": 0.0,
  "foodSubtotal": 320000.0,
  "taxAndFees": 1282000.0,
  "finalAmount": 14102000.0,
  "depositAmount": 3750000.0,
  "amountDue": 10352000.0,
  "status": "UNPAID"
}
```

### 15.2. GET `/api/invoices/booking/2/validate-checkout`
* **Response (409 Conflict)**:
```json
{
  "code": "INV-409",
  "message": "Không thể Check-out: Còn 1 buổi trị liệu Spa chưa hoàn thành..."
}
```

---

## 16. Bảng tổng hợp phân quyền (Authorization Matrix)

| Endpoint | GUEST | RECEPTIONIST | MANAGER | ADMIN |
| :--- | :---: | :---: | :---: | :---: |
| `POST /api/invoices/create` | ❌ | ✅ | ❌ | ✅ |
| `POST /api/invoices/:id/cash-payment` | ❌ | ✅ | ❌ | ✅ |
| `POST /api/invoices/:id/perform-checkout` | ❌ | ✅ | ❌ | ✅ |
| `POST /api/feedback/submit` | ✅ Own | ❌ | ❌ | ❌ |
| `GET /api/revenue/dashboard` | ❌ | ❌ | ✅ | ✅ |
| `GET /api/revenue/occupancy-report` | ❌ | ❌ | ✅ | ✅ |

---

## PHỤ LỤC

### A. Glossary (Thuật ngữ)
* **Folio**: Hóa đơn tổng hợp ghi nhận toàn bộ chi phí phát sinh của khách tại resort.
* **Therapist Utilization**: Hiệu suất làm việc thực tế của kỹ thuật viên Spa tính theo số ca trực.
* **Dirty Room**: Trạng thái phòng cần dọn dẹp sau khi khách check-out trước khi đón khách mới.
