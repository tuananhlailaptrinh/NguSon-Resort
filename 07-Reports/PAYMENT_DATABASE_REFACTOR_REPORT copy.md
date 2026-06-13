# Payment, Billing, and VNPay Flow Refactoring Report

This report outlines the implementation details and verification results for the refactored payment, billing, and booking database system.

---

## 1. Old Payment & Billing Problems

Before the refactoring, the resort booking and billing flow suffered from several issues:
1. **Hardcoded Testing Data:** The frontend hardcoded `invoiceId=1` in multiple pages, bypassing real booking/invoice relationships and pulling mock billing data.
2. **Weak Entity Separation:** There was no clear separation between a `Booking` (reservation state), an `Invoice` (guest folio for billing), `InvoiceItem` (itemized room/spa/food charges), and `Payment` (specific cash/VNPay payment records).
3. **Improper Deposit Behavior:** A successful deposit payment (which is only 30% of the booking total) would mark the entire invoice as `PAID` immediately.
4. **Poor Webhook/Signature Validation:** VNPay IPN and return callbacks lacked rigorous checks for amounts, duplicate callback hits (idempotency), or transaction verification.
5. **No Consolidated Checkout lock:** Guests could check out even if they had pending spa treatments or F&B orders waiting to be prepared, violating resort operation rules.

---

## 2. New Database Design

The schema has been redesigned using a clean normalized model. All foreign keys and table mappings are established as requested:

```mermaid
erDiagram
    customer ||--o{ booking : "makes"
    booking ||--|| invoice : "has"
    invoice ||--|{ invoice_item : "contains"
    invoice ||--|{ payment : "records"

    customer {
        int id PK
        string email
        string full_name
    }

    booking {
        int id PK
        int customer_id FK
        datetime check_in_date
        datetime check_out_date
        string status "PENDING, CONFIRMED, CHECKED_IN, COMPLETED, CANCELLED"
    }

    invoice {
        int id PK
        int booking_id FK
        string status "OPEN, DEPOSIT_PAID, PARTIALLY_PAID, PAID, CANCELLED"
        string deposit_status "UNPAID, PAID"
        decimal total_amount
        decimal paid_amount
        decimal remaining_amount
    }

    invoice_item {
        int id PK
        int invoice_id FK
        string item_type "ROOM, SPA, FOOD_BEVERAGE, VAT, SERVICE_FEE"
        string description
        int quantity
        decimal unit_price
        decimal total_price
    }

    payment {
        int id PK
        int invoice_id FK
        string payment_type "DEPOSIT, FINAL, EXTRA_SERVICE, REFUND"
        string payment_method "VNPAY, CASH, BANK_TRANSFER"
        decimal amount
        string status "PENDING, PAID, FAILED, CANCELLED"
        string transaction_ref
        string vnpay_transaction_no
        string vnpay_response_code
        datetime paid_at
    }
```

---

## 3. New Payment Business Flow

### 1. Booking Creation
* The user selects a room type/dates.
* `POST /api/bookings` is triggered.
* A `Booking` record in `PENDING` state is created.
* An `Invoice` (Guest Folio) linked to that booking is created (`status = OPEN`, `deposit_status = UNPAID`).
* A `ROOM` invoice item and a `VAT` invoice item are automatically added.
* Returns `bookingId` and `invoiceId` to the frontend, which redirects to `/payment?invoiceId={id}&paymentType=DEPOSIT`.

### 2. Deposit Payment
* The client clicks "Thanh toán cọc" on the payment page.
* The frontend hits `POST /api/payments/vnpay/create` with `{ invoiceId, paymentType: "DEPOSIT", paymentMethod: "VNPAY" }`.
* A `Payment` record is created in `PENDING` state for exactly 30% of the total amount.
* The guest is redirected to the generated VNPay Sandbox URL.
* Upon return/IPN validation:
  * Payment status -> `PAID`.
  * Invoice deposit status -> `PAID`, invoice status -> `DEPOSIT_PAID`.
  * Booking status -> `CONFIRMED`.

### 3. Adding Extra Charges
* SPA treatments and F&B orders can be billed directly to the room.
* `POST /api/invoices/{id}/items` adds a new `InvoiceItem`.
* The invoice's `total_amount` and `remaining_amount` are automatically recalculated.

### 4. Final Checkout
* The guest reviews their folio and clicks "Thanh toán số dư".
* The checkout lock is validated: if there are pending food orders or spa appointments, checkout is blocked.
* `POST /api/payments/vnpay/create` with `paymentType = "FINAL"` is called.
* A `Payment` record in `PENDING` state is created for `remaining_amount`.
* Once the final payment succeeds:
  * Payment status -> `PAID`.
  * Invoice status -> `PAID`.
  * Booking status -> `COMPLETED`.
  * Assigned rooms are marked as `DIRTY` to alert housekeeping.

---

## 4. API List

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| **POST** | `/api/bookings` | Creates a new Booking, creates an Invoice, and seeds ROOM/VAT line items. |
| **GET** | `/api/invoices/{id}` | Retrieves the Guest Folio detailed line items, payments, and recalculated balance amounts. |
| **POST** | `/api/invoices/{id}/items` | Appends a SPA or FOOD_BEVERAGE charge line item to an open folio. |
| **POST** | `/api/payments/vnpay/create` | Generates a pending Payment log and returns a secure VNPay Gateway redirect URL. |
| **GET** | `/api/payments/vnpay/return` | Processes direct redirection from VNPay with signature, status, and amount verification. |
| **POST** | `/api/payments/vnpay/ipn` | Handles background asynchronous IPN webhooks from VNPay with idempotency validation. |
| **POST** | `/api/invoices/{id}/checkout` | Performs checkout logic: verifies locks, marks status completed if balance is 0, or initiates checkout balance payment. |

---

## 5. Changed Files

### Database Configuration & Migrations
* [Resort.sql](file:///c:/Users/Administrator/Videos/FontendFor_SWP391/docs/database/Resort.sql) - Fully updated database initialization with correct structures.
* [payment_billing_refactor.sql](file:///c:/Users/Administrator/Videos/FontendFor_SWP391/docs/database/payment_billing_refactor.sql) - Step-by-step SQL migration script.

### Backend Source Files
* [User.java](file:///c:/Users/Administrator/Videos/FontendFor_SWP391/Backend/src/main/java/fu/se/smms/entity/User.java) - Mapped User to `customer` table.
* [Booking.java](file:///c:/Users/Administrator/Videos/FontendFor_SWP391/Backend/src/main/java/fu/se/smms/entity/Booking.java) - Mapped to `booking` table.
* [Invoice.java](file:///c:/Users/Administrator/Videos/FontendFor_SWP391/Backend/src/main/java/fu/se/smms/entity/Invoice.java) - Refactored guest folio model.
* [InvoiceItem.java](file:///c:/Users/Administrator/Videos/FontendFor_SWP391/Backend/src/main/java/fu/se/smms/entity/InvoiceItem.java) - Track line items.
* [Payment.java](file:///c:/Users/Administrator/Videos/FontendFor_SWP391/Backend/src/main/java/fu/se/smms/entity/Payment.java) - Replaced transaction logs.
* [BookingRepository.java](file:///c:/Users/Administrator/Videos/FontendFor_SWP391/Backend/src/main/java/fu/se/smms/repository/BookingRepository.java) & [PaymentRepository.java](file:///c:/Users/Administrator/Videos/FontendFor_SWP391/Backend/src/main/java/fu/se/smms/repository/PaymentRepository.java) - Added JpaRepositories.
* [BookingServiceImpl.java](file:///c:/Users/Administrator/Videos/FontendFor_SWP391/Backend/src/main/java/fu/se/smms/service/impl/BookingServiceImpl.java) & [BookingController.java](file:///c:/Users/Administrator/Videos/FontendFor_SWP391/Backend/src/main/java/fu/se/smms/controller/BookingController.java) - Handled `POST /api/bookings`.
* [PaymentServiceImpl.java](file:///c:/Users/Administrator/Videos/FontendFor_SWP391/Backend/src/main/java/fu/se/smms/service/impl/PaymentServiceImpl.java) & [PaymentController.java](file:///c:/Users/Administrator/Videos/FontendFor_SWP391/Backend/src/main/java/fu/se/smms/controller/PaymentController.java) - Handled VNPay payment URLs, signature validation, callback idempotency, and IPN.
* [InvoiceServiceImpl.java](file:///c:/Users/Administrator/Videos/FontendFor_SWP391/Backend/src/main/java/fu/se/smms/service/impl/InvoiceServiceImpl.java) & [InvoiceController.java](file:///c:/Users/Administrator/Videos/FontendFor_SWP391/Backend/src/main/java/fu/se/smms/controller/InvoiceController.java) - Recalculated items, checkout lock validations, and cash payments.

### Frontend Integration Files
* [api.js](file:///c:/Users/Administrator/Videos/FontendFor_SWP391/frontend/src/api.js) - Added `bookingApi` and refactored `paymentApi` endpoints.
* [BookingPage.jsx](file:///c:/Users/Administrator/Videos/FontendFor_SWP391/frontend/src/pages/BookingPage.jsx) - Integrates `bookingApi.createBooking(dto)` and redirects to the new URL dynamically.
* [Payment.jsx](file:///c:/Users/Administrator/Videos/FontendFor_SWP391/frontend/src/pages/Payment.jsx) - Removed hardcoded selectors; displays line items dynamically; splits payments into "Pay Deposit" and "Pay Remaining Balance".

---

## 6. VNPay Sandbox Configuration

When testing payments inside the VNPay Sandbox page, use the following details:
* **ATM Number (NCB):** `9704198526191432198`
* **Card Holder:** `NGUYEN VAN A`
* **Issue Date:** `07/15`
* **OTP Code:** `123456`

Make sure that you have `.env` properly loaded with:
```properties
VNP_TMN_CODE=TEST
VNP_HASH_SECRET=test-secret
VNP_PAY_URL=https://sandbox.vnpayment.vn/paymentv2/vpcpay.html
VNP_RETURN_URL=http://localhost:8080/api/payments/vnpay/return
```

---

## 7. Verification Tests and Results

Backend unit test suites have been updated/created and executed successfully. 

### Commands run:
```powershell
mvn test
```

### Output results:
```
[INFO] Results:
[INFO] 
[INFO] Tests run: 37, Failures: 0, Errors: 0, Skipped: 0
[INFO] 
[INFO] ------------------------------------------------------------------------
[INFO] BUILD SUCCESS
```

Tested scenarios include:
1. **Consolidated Invoice Creation:** Creating a booking successfully spawns an invoice and populates line items with 10% VAT correctly.
2. **VNPay Payment URL Generation:** VNPay requests properly convert amounts to cents (*100) and sign with HMAC-SHA512.
3. **Signature validation:** Modifying parameters in the callback triggers forbidden signature errors.
4. **Deposit Payment Status:** Depositing 30% marks `depositStatus = PAID` and booking `CONFIRMED`, but leaves invoice status `DEPOSIT_PAID` (not `PAID`).
5. **Consolidated Billing Locks:** Checkout fails with status `409` if F&B orders or spa sessions are still pending.
6. **Cash Payments:** Cash checkouts complete invoice payment and booking states successfully.
7. **Idempotency checks:** Sending the same VNPay transaction reference multiple times returns the early confirmation status response instead of double-updating.
