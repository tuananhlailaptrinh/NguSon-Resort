# DATABASE_RULES - Database Schema and Operations Conventions

This document establishes the schema design conventions, naming standards, and transaction policies for Microsoft SQL Server.

---

## 1. Naming Conventions
* **Table Names:** Use lowercase, singular names separated by underscores (snake_case).
  * *Example:* `room_booking`, `spa_booking`, `food_order_detail`.
  * *Reserved Keywords:* The user table must be named `[User]` with square brackets to prevent collision with the SQL Server `USER` reserved keyword.
* **Column Names:** Use lowercase snake_case.
  * *Example:* `check_in_date`, `base_price`, `id_passport_encrypted`.
* **Primary Key:** End with `_id` appended to the table name prefix (e.g. `booking_id`, `invoice_id`).
* **Foreign Key Constraints:** Use the pattern `FK_[Child_Table]_[Parent_Table]` (e.g. `FK_room_booking_User`).
* **Check Constraints:** Use the pattern `CK_[Table]_[Column]` (e.g. `CK_retreat_package_Price`).
* **Indexes:** Use the pattern `IX_[Table]_[Column]` (e.g. `IX_invoice_Booking`).

## 2. Data Type Guidelines
* **Financial Calculations:** Use `DECIMAL(15, 2)` (or equivalent) for all financial numbers (price, taxes, discounts). Never use `FLOAT`, `DOUBLE`, or `MONEY` to avoid floating-point inaccuracies.
* **Date & Time:** Prefer `DATETIME2` or `DATE` over older `DATETIME` for higher accuracy and storage optimization.
* **Sensitive Fields:** Store AES-256 base64 encrypted data (e.g., passports, medical reports) in `VARCHAR(MAX)` or `NVARCHAR(MAX)`.

## 3. Database Modifications
* **No Direct Schema Updates:** Never update tables directly in production or local environments via client tools (like SSMS) without committing SQL scripts.
* **SQL Scripts:** Save all schemas in the schema script file. Place seed data in seed scripts.
* **Foreign Key Constraints during Drop:** Ensure child tables with foreign keys are dropped before parent tables in DDL cleanup blocks to prevent dependency errors.
