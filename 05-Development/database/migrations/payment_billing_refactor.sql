-- =========================================================================
-- DATABASE MIGRATION SCRIPT: NEW PAYMENT & BILLING DESIGN
-- SYSTEM: RESORT & SPA MANAGEMENT (N NSRMS)
-- DIALECT: MICROSOFT SQL SERVER (T-SQL)
-- =========================================================================

USE ResortSpaDB;
GO

-- 1. DROP EXISTING FOREIGN KEYS AND CONSTRAINTS FOR REFACTORING
-- Note: Some names might be system-generated, so we drop them based on table columns.
DECLARE @sql NVARCHAR(MAX) = N'';

SELECT @sql += N'ALTER TABLE ' + QUOTENAME(CS.name) + '.' + QUOTENAME(T.name) 
        + N' DROP CONSTRAINT ' + QUOTENAME(F.name) + N';' + CHAR(13)
FROM sys.foreign_keys AS F
INNER JOIN sys.tables AS T ON F.parent_object_id = T.object_id
INNER JOIN sys.schemas AS CS ON T.schema_id = CS.schema_id
WHERE T.name IN ('feedback', 'payment_transaction_log', 'invoice', 'food_order', 'spa_booking', 'room_booking_detail', 'room_booking', 'medical_profile', 'otp_tokens', 'otp_token', 'refresh_token')
  OR F.referenced_object_id IN (OBJECT_ID('dbo.users'), OBJECT_ID('dbo.room_booking'), OBJECT_ID('dbo.invoice'));

EXEC sp_executesql @sql;
GO

-- 2. REFACTOR users TABLE -> customer TABLE
IF OBJECT_ID('dbo.users', 'U') IS NOT NULL
BEGIN
    -- Rename users table to customer
    EXEC sp_rename 'dbo.users', 'customer';
END
GO

IF EXISTS(SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('dbo.customer') AND name = 'user_id')
BEGIN
    -- Rename user_id column to id
    EXEC sp_rename 'dbo.customer.user_id', 'id', 'COLUMN';
END
GO

-- Re-add check constraints on customer
IF OBJECT_ID('dbo.CK_users_role', 'C') IS NOT NULL ALTER TABLE dbo.customer DROP CONSTRAINT CK_users_role;
IF OBJECT_ID('dbo.CK_users_status', 'C') IS NOT NULL ALTER TABLE dbo.customer DROP CONSTRAINT CK_users_status;
ALTER TABLE dbo.customer ADD CONSTRAINT CK_customer_role CHECK (role IN ('ADMIN', 'STAFF', 'THERAPIST', 'GUEST', 'MANAGER', 'RECEPTIONIST', 'CHEF', 'CUSTOMER'));
ALTER TABLE dbo.customer ADD CONSTRAINT CK_customer_status CHECK (status IN ('ACTIVE', 'INACTIVE', 'BANNED'));
GO

-- 3. REFACTOR room_booking TABLE -> booking TABLE
IF OBJECT_ID('dbo.room_booking', 'U') IS NOT NULL
BEGIN
    EXEC sp_rename 'dbo.room_booking', 'booking';
END
GO

IF EXISTS(SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('dbo.booking') AND name = 'booking_id')
BEGIN
    EXEC sp_rename 'dbo.booking.booking_id', 'id', 'COLUMN';
END
GO

IF EXISTS(SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('dbo.booking') AND name = 'user_id')
BEGIN
    EXEC sp_rename 'dbo.booking.user_id', 'customer_id', 'COLUMN';
END
GO

-- Add updated_at to booking if not exists
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('dbo.booking') AND name = 'updated_at')
BEGIN
    ALTER TABLE dbo.booking ADD updated_at DATETIME2 NULL;
END
GO

-- Re-add check constraints on booking status
IF OBJECT_ID('dbo.CK_room_booking_status', 'C') IS NOT NULL ALTER TABLE dbo.booking DROP CONSTRAINT CK_room_booking_status;
ALTER TABLE dbo.booking ADD CONSTRAINT CK_booking_status CHECK (status IN ('PENDING', 'CONFIRMED', 'CHECKED_IN', 'COMPLETED', 'CANCELLED'));
GO

-- 4. REFACTOR room_booking_detail TABLE
IF EXISTS(SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('dbo.room_booking_detail') AND name = 'booking_id')
BEGIN
    -- Ensure column references the renamed table correctly (just need to recreate foreign keys later)
    PRINT 'room_booking_detail ready for FK update';
END
GO

-- 5. REFACTOR invoice TABLE
IF OBJECT_ID('dbo.invoice', 'U') IS NOT NULL
BEGIN
    -- Rename invoice_id to id
    IF EXISTS(SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('dbo.invoice') AND name = 'invoice_id')
    BEGIN
        EXEC sp_rename 'dbo.invoice.invoice_id', 'id', 'COLUMN';
    END

    -- Rename room_booking_id to booking_id
    IF EXISTS(SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('dbo.invoice') AND name = 'room_booking_id')
    BEGIN
        EXEC sp_rename 'dbo.invoice.room_booking_id', 'booking_id', 'COLUMN';
    END

    -- Add deposit_status if not exists
    IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('dbo.invoice') AND name = 'deposit_status')
    BEGIN
        ALTER TABLE dbo.invoice ADD deposit_status VARCHAR(50) NOT NULL DEFAULT 'UNPAID';
    END

    -- Add paid_amount if not exists
    IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('dbo.invoice') AND name = 'paid_amount')
    BEGIN
        ALTER TABLE dbo.invoice ADD paid_amount DECIMAL(15,2) NOT NULL DEFAULT 0.00;
    END

    -- Add updated_at if not exists
    IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('dbo.invoice') AND name = 'updated_at')
    BEGIN
        ALTER TABLE dbo.invoice ADD updated_at DATETIME2 NULL;
    END

    -- Add created_at if not exists
    IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('dbo.invoice') AND name = 'created_at')
    BEGIN
        ALTER TABLE dbo.invoice ADD created_at DATETIME2 NOT NULL DEFAULT GETDATE();
    END

    -- Rename/adjust columns: final_amount to total_amount, amount_due to remaining_amount
    IF EXISTS(SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('dbo.invoice') AND name = 'final_amount')
    BEGIN
        EXEC sp_rename 'dbo.invoice.final_amount', 'total_amount', 'COLUMN';
    END

    IF EXISTS(SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('dbo.invoice') AND name = 'amount_due')
    BEGIN
        EXEC sp_rename 'dbo.invoice.amount_due', 'remaining_amount', 'COLUMN';
    END

    -- Drop obsolete columns: user_id, room_subtotal, spa_subtotal, food_subtotal, tax_and_fees, deposit_amount, vnpay_tran_id, payment_time
    -- Note: Drop default constraints first if they exist
    DECLARE @drop_cols_sql NVARCHAR(MAX) = N'';
    SELECT @drop_cols_sql += N'ALTER TABLE dbo.invoice DROP CONSTRAINT ' + QUOTENAME(D.name) + N';' + CHAR(13)
    FROM sys.default_constraints D
    INNER JOIN sys.columns C ON D.parent_column_id = C.column_id AND D.parent_object_id = C.object_id
    WHERE D.parent_object_id = OBJECT_ID('dbo.invoice')
      AND C.name IN ('user_id', 'room_subtotal', 'spa_subtotal', 'food_subtotal', 'tax_and_fees', 'deposit_amount', 'vnpay_tran_id', 'payment_time');
    
    EXEC sp_executesql @drop_cols_sql;

    IF EXISTS(SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('dbo.invoice') AND name = 'user_id') ALTER TABLE dbo.invoice DROP COLUMN user_id;
    IF EXISTS(SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('dbo.invoice') AND name = 'room_subtotal') ALTER TABLE dbo.invoice DROP COLUMN room_subtotal;
    IF EXISTS(SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('dbo.invoice') AND name = 'spa_subtotal') ALTER TABLE dbo.invoice DROP COLUMN spa_subtotal;
    IF EXISTS(SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('dbo.invoice') AND name = 'food_subtotal') ALTER TABLE dbo.invoice DROP COLUMN food_subtotal;
    IF EXISTS(SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('dbo.invoice') AND name = 'tax_and_fees') ALTER TABLE dbo.invoice DROP COLUMN tax_and_fees;
    IF EXISTS(SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('dbo.invoice') AND name = 'deposit_amount') ALTER TABLE dbo.invoice DROP COLUMN deposit_amount;
    IF EXISTS(SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('dbo.invoice') AND name = 'vnpay_tran_id') ALTER TABLE dbo.invoice DROP COLUMN vnpay_tran_id;
    IF EXISTS(SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('dbo.invoice') AND name = 'payment_time') ALTER TABLE dbo.invoice DROP COLUMN payment_time;

    -- Drop old check constraints
    IF OBJECT_ID('dbo.CK_invoice_room', 'C') IS NOT NULL ALTER TABLE dbo.invoice DROP CONSTRAINT CK_invoice_room;
    IF OBJECT_ID('dbo.CK_invoice_spa', 'C') IS NOT NULL ALTER TABLE dbo.invoice DROP CONSTRAINT CK_invoice_spa;
    IF OBJECT_ID('dbo.CK_invoice_food', 'C') IS NOT NULL ALTER TABLE dbo.invoice DROP CONSTRAINT CK_invoice_food;
    IF OBJECT_ID('dbo.CK_invoice_tax', 'C') IS NOT NULL ALTER TABLE dbo.invoice DROP CONSTRAINT CK_invoice_tax;
    IF OBJECT_ID('dbo.CK_invoice_final', 'C') IS NOT NULL ALTER TABLE dbo.invoice DROP CONSTRAINT CK_invoice_final;
    IF OBJECT_ID('dbo.CK_invoice_deposit', 'C') IS NOT NULL ALTER TABLE dbo.invoice DROP CONSTRAINT CK_invoice_deposit;
    IF OBJECT_ID('dbo.CK_invoice_due', 'C') IS NOT NULL ALTER TABLE dbo.invoice DROP CONSTRAINT CK_invoice_due;
    IF OBJECT_ID('dbo.CK_invoice_deposit_limit', 'C') IS NOT NULL ALTER TABLE dbo.invoice DROP CONSTRAINT CK_invoice_deposit_limit;
    IF OBJECT_ID('dbo.CK_invoice_due_calculation', 'C') IS NOT NULL ALTER TABLE dbo.invoice DROP CONSTRAINT CK_invoice_due_calculation;
    IF OBJECT_ID('dbo.CK_invoice_status', 'C') IS NOT NULL ALTER TABLE dbo.invoice DROP CONSTRAINT CK_invoice_status;

    -- Add new check constraints on invoice status
    ALTER TABLE dbo.invoice ADD CONSTRAINT CK_invoice_status CHECK (status IN ('OPEN', 'DEPOSIT_PAID', 'PARTIALLY_PAID', 'PAID', 'CANCELLED'));
    ALTER TABLE dbo.invoice ADD CONSTRAINT CK_invoice_deposit_status CHECK (deposit_status IN ('UNPAID', 'PAID'));
END
GO

-- 6. CREATE NEW invoice_item TABLE
IF OBJECT_ID('dbo.invoice_item', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.invoice_item (
        id INT IDENTITY(1,1) PRIMARY KEY,
        invoice_id INT NOT NULL REFERENCES dbo.invoice(id) ON DELETE CASCADE,
        item_type VARCHAR(50) NOT NULL, -- ROOM, SPA, FOOD_BEVERAGE, SERVICE_FEE, VAT, DISCOUNT, OTHER
        description NVARCHAR(255) NOT NULL,
        quantity INT NOT NULL DEFAULT 1,
        unit_price DECIMAL(15,2) NOT NULL,
        total_price DECIMAL(15,2) NOT NULL,
        created_at DATETIME2 NOT NULL DEFAULT GETDATE(),

        CONSTRAINT CK_invoice_item_qty CHECK (quantity > 0),
        CONSTRAINT CK_invoice_item_type CHECK (item_type IN ('ROOM', 'SPA', 'FOOD_BEVERAGE', 'SERVICE_FEE', 'VAT', 'DISCOUNT', 'OTHER'))
    );
END
GO

-- 7. REFACTOR payment_transaction_log -> payment TABLE
IF OBJECT_ID('dbo.payment_transaction_log', 'U') IS NOT NULL
BEGIN
    -- Move old log data if exists, then drop it, or just drop it.
    -- Let's rename the table to payment if it matches or drop and create
    DROP TABLE dbo.payment_transaction_log;
END
GO

IF OBJECT_ID('dbo.payment', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.payment (
        id INT IDENTITY(1,1) PRIMARY KEY,
        invoice_id INT NOT NULL REFERENCES dbo.invoice(id) ON DELETE NO ACTION,
        payment_type VARCHAR(50) NOT NULL, -- DEPOSIT, FINAL, EXTRA_SERVICE, REFUND
        payment_method VARCHAR(50) NOT NULL, -- VNPAY, CASH, BANK_TRANSFER
        amount DECIMAL(15,2) NOT NULL,
        status VARCHAR(50) NOT NULL DEFAULT 'PENDING', -- PENDING, PAID, FAILED, CANCELLED
        transaction_ref VARCHAR(100) NULL,
        vnpay_transaction_no VARCHAR(100) NULL,
        vnpay_response_code VARCHAR(10) NULL,
        created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
        paid_at DATETIME2 NULL,

        CONSTRAINT CK_payment_type CHECK (payment_type IN ('DEPOSIT', 'FINAL', 'EXTRA_SERVICE', 'REFUND')),
        CONSTRAINT CK_payment_method CHECK (payment_method IN ('VNPAY', 'CASH', 'BANK_TRANSFER')),
        CONSTRAINT CK_payment_status CHECK (status IN ('PENDING', 'PAID', 'FAILED', 'CANCELLED')),
        CONSTRAINT CK_payment_amount CHECK (amount >= 0)
    );
END
GO

-- 8. RECREATE FOREIGN KEYS AND CONSTRAINTS ON ALL OTHER TABLES
-- Reconnect booking -> customer
ALTER TABLE dbo.booking ADD CONSTRAINT FK_booking_customer FOREIGN KEY (customer_id) REFERENCES dbo.customer(id) ON DELETE NO ACTION;

-- Reconnect room_booking_detail -> booking
ALTER TABLE dbo.room_booking_detail ADD CONSTRAINT FK_rbd_booking FOREIGN KEY (booking_id) REFERENCES dbo.booking(id) ON DELETE CASCADE;

-- Reconnect invoice -> booking
ALTER TABLE dbo.invoice ADD CONSTRAINT FK_invoice_booking FOREIGN KEY (booking_id) REFERENCES dbo.booking(id) ON DELETE NO ACTION;

-- Update other child tables' foreign key columns and constraints
-- spa_booking
IF EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('dbo.spa_booking') AND name = 'user_id')
BEGIN
    ALTER TABLE dbo.spa_booking ADD CONSTRAINT FK_spa_booking_customer FOREIGN KEY (user_id) REFERENCES dbo.customer(id) ON DELETE NO ACTION;
END
IF EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('dbo.spa_booking') AND name = 'therapist_id')
BEGIN
    ALTER TABLE dbo.spa_booking ADD CONSTRAINT FK_spa_booking_therapist FOREIGN KEY (therapist_id) REFERENCES dbo.customer(id) ON DELETE NO ACTION;
END
IF EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('dbo.spa_booking') AND name = 'room_booking_id')
BEGIN
    -- Rename column room_booking_id to booking_id
    EXEC sp_rename 'dbo.spa_booking.room_booking_id', 'booking_id', 'COLUMN';
END
ALTER TABLE dbo.spa_booking ADD CONSTRAINT FK_spa_booking_booking FOREIGN KEY (booking_id) REFERENCES dbo.booking(id) ON DELETE NO ACTION;

-- food_order
IF EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('dbo.food_order') AND name = 'user_id')
BEGIN
    ALTER TABLE dbo.food_order ADD CONSTRAINT FK_food_order_customer FOREIGN KEY (user_id) REFERENCES dbo.customer(id) ON DELETE NO ACTION;
END
IF EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('dbo.food_order') AND name = 'room_booking_id')
BEGIN
    EXEC sp_rename 'dbo.food_order.room_booking_id', 'booking_id', 'COLUMN';
END
ALTER TABLE dbo.food_order ADD CONSTRAINT FK_food_order_booking FOREIGN KEY (booking_id) REFERENCES dbo.booking(id) ON DELETE NO ACTION;

-- feedback
IF EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('dbo.feedback') AND name = 'user_id')
BEGIN
    ALTER TABLE dbo.feedback ADD CONSTRAINT FK_feedback_customer FOREIGN KEY (user_id) REFERENCES dbo.customer(id) ON DELETE CASCADE;
END
IF EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('dbo.feedback') AND name = 'room_booking_id')
BEGIN
    EXEC sp_rename 'dbo.feedback.room_booking_id', 'booking_id', 'COLUMN';
END
ALTER TABLE dbo.feedback ADD CONSTRAINT FK_feedback_booking FOREIGN KEY (booking_id) REFERENCES dbo.booking(id) ON DELETE NO ACTION;

-- medical_profile
IF EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('dbo.medical_profile') AND name = 'user_id')
BEGIN
    ALTER TABLE dbo.medical_profile ADD CONSTRAINT FK_medical_profile_customer FOREIGN KEY (user_id) REFERENCES dbo.customer(id) ON DELETE CASCADE;
END

-- indexes updates
IF EXISTS(SELECT 1 FROM sys.indexes WHERE name = 'IX_room_booking_User' AND object_id = OBJECT_ID('dbo.booking'))
BEGIN
    EXEC sp_rename 'dbo.booking.IX_room_booking_User', 'IX_booking_customer', 'INDEX';
END
IF EXISTS(SELECT 1 FROM sys.indexes WHERE name = 'IX_invoice_Booking' AND object_id = OBJECT_ID('dbo.invoice'))
BEGIN
    EXEC sp_rename 'dbo.invoice.IX_invoice_Booking', 'IX_invoice_booking', 'INDEX';
END
GO
