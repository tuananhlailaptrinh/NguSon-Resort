-- =========================================================================
-- SYSTEM: RESORT & SPA MANAGEMENT (N NSRMS)
-- DIALECT: MICROSOFT SQL SERVER (T-SQL)
-- PURPOSE: Database Schema & Seed Data Focused on Refactored Payment Flow
-- =========================================================================

IF DB_ID('ResortSpaDB') IS NULL
BEGIN
    CREATE DATABASE ResortSpaDB;
END
GO
USE ResortSpaDB;
GO

-- =========================================================================
-- 1. DROP EXISTING TABLES (CHILDREN FIRST)
-- =========================================================================

IF OBJECT_ID('dbo.feedback', 'U') IS NOT NULL DROP TABLE dbo.feedback;
IF OBJECT_ID('dbo.blog', 'U') IS NOT NULL DROP TABLE dbo.blog;
IF OBJECT_ID('dbo.payment', 'U') IS NOT NULL DROP TABLE dbo.payment;
IF OBJECT_ID('dbo.payment_transaction_log', 'U') IS NOT NULL DROP TABLE dbo.payment_transaction_log;
IF OBJECT_ID('dbo.invoice_item', 'U') IS NOT NULL DROP TABLE dbo.invoice_item;
IF OBJECT_ID('dbo.invoice', 'U') IS NOT NULL DROP TABLE dbo.invoice;
IF OBJECT_ID('dbo.food_order_detail', 'U') IS NOT NULL DROP TABLE dbo.food_order_detail;
IF OBJECT_ID('dbo.food_order', 'U') IS NOT NULL DROP TABLE dbo.food_order;
IF OBJECT_ID('dbo.cart_item', 'U') IS NOT NULL DROP TABLE dbo.cart_item;
IF OBJECT_ID('dbo.package_food_limit', 'U') IS NOT NULL DROP TABLE dbo.package_food_limit;
IF OBJECT_ID('dbo.food_menu', 'U') IS NOT NULL DROP TABLE dbo.food_menu;
IF OBJECT_ID('dbo.spa_booking', 'U') IS NOT NULL DROP TABLE dbo.spa_booking;
IF OBJECT_ID('dbo.treatment_room', 'U') IS NOT NULL DROP TABLE dbo.treatment_room;
IF OBJECT_ID('dbo.package_spa_limit', 'U') IS NOT NULL DROP TABLE dbo.package_spa_limit;
IF OBJECT_ID('dbo.spa_services', 'U') IS NOT NULL DROP TABLE dbo.spa_services;
IF OBJECT_ID('dbo.spa_service', 'U') IS NOT NULL DROP TABLE dbo.spa_service;
IF OBJECT_ID('dbo.room_guest_declaration', 'U') IS NOT NULL DROP TABLE dbo.room_guest_declaration;
IF OBJECT_ID('dbo.room_booking_detail', 'U') IS NOT NULL DROP TABLE dbo.room_booking_detail;
IF OBJECT_ID('dbo.booking', 'U') IS NOT NULL DROP TABLE dbo.booking;
IF OBJECT_ID('dbo.room_booking', 'U') IS NOT NULL DROP TABLE dbo.room_booking;
IF OBJECT_ID('dbo.room', 'U') IS NOT NULL DROP TABLE dbo.room;
IF OBJECT_ID('dbo.room_types', 'U') IS NOT NULL DROP TABLE dbo.room_types;
IF OBJECT_ID('dbo.room_type', 'U') IS NOT NULL DROP TABLE dbo.room_type;
IF OBJECT_ID('dbo.retreat_packages', 'U') IS NOT NULL DROP TABLE dbo.retreat_packages;
IF OBJECT_ID('dbo.retreat_package', 'U') IS NOT NULL DROP TABLE dbo.retreat_package;
IF OBJECT_ID('dbo.work_schedule', 'U') IS NOT NULL DROP TABLE dbo.work_schedule;
IF OBJECT_ID('dbo.refresh_token', 'U') IS NOT NULL DROP TABLE dbo.refresh_token;
IF OBJECT_ID('dbo.otp_tokens', 'U') IS NOT NULL DROP TABLE dbo.otp_tokens;
IF OBJECT_ID('dbo.medical_profile', 'U') IS NOT NULL DROP TABLE dbo.medical_profile;
IF OBJECT_ID('dbo.customer', 'U') IS NOT NULL DROP TABLE dbo.customer;
IF OBJECT_ID('dbo.users', 'U') IS NOT NULL DROP TABLE dbo.users;
IF OBJECT_ID('dbo.[User]', 'U') IS NOT NULL DROP TABLE dbo.[User];
GO

-- =========================================================================
-- 2. CREATE TABLES (PARENTS FIRST)
-- =========================================================================

-- 2.1 Customer Table (replacing users)
CREATE TABLE dbo.customer (
    id INT IDENTITY(1,1) PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name NVARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    id_passport_encrypted VARCHAR(MAX),
    role VARCHAR(50) NOT NULL DEFAULT 'GUEST',
    status VARCHAR(50) NOT NULL DEFAULT 'ACTIVE',
    created_at DATETIME2 NOT NULL DEFAULT GETDATE(),

    CONSTRAINT CK_customer_role CHECK (role IN ('ADMIN', 'STAFF', 'THERAPIST', 'GUEST', 'MANAGER', 'RECEPTIONIST', 'CHEF', 'CUSTOMER')),
    CONSTRAINT CK_customer_status CHECK (status IN ('ACTIVE', 'INACTIVE', 'BANNED')),
    CONSTRAINT CK_customer_email CHECK (email LIKE '%_@_%._%'),
    CONSTRAINT CK_customer_phone CHECK (phone IS NULL OR phone LIKE '[0-9]%')
);
GO

-- 2.1a Medical Profile Table (Sensitive medical notes, 1-1 with User)
CREATE TABLE dbo.medical_profile (
    profile_id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    physical_condition_encrypted NVARCHAR(MAX) NULL, -- Sensitive diagnosis details encrypted
    food_allergies_encrypted NVARCHAR(MAX) NULL, -- Allergy details encrypted
    explicit_consent_signed BIT NOT NULL DEFAULT 0, -- Decree 356/2025/ND-CP compliance flag
    updated_at DATETIME2 NOT NULL DEFAULT GETDATE(),
    
    CONSTRAINT FK_medical_profile_User FOREIGN KEY (user_id) REFERENCES dbo.users(user_id) ON DELETE CASCADE
);
GO

-- 2.2 Retreat Packages Table
CREATE TABLE dbo.retreat_packages (
    package_id INT IDENTITY(1,1) PRIMARY KEY,
    package_name NVARCHAR(255) NOT NULL,
    description NVARCHAR(MAX) NULL,
    base_price DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    duration_days INT NOT NULL DEFAULT 1,

    CONSTRAINT CK_retreat_packages_price CHECK (base_price >= 0),
    CONSTRAINT CK_retreat_packages_duration CHECK (duration_days > 0)
);
GO

-- 2.3 Room Types Table
CREATE TABLE dbo.room_types (
    room_type_id INT IDENTITY(1,1) PRIMARY KEY,
    type_name NVARCHAR(255) NOT NULL UNIQUE,
    base_price DECIMAL(15,2) NULL,
    capacity INT NULL,

    CONSTRAINT CK_room_types_price CHECK (base_price IS NULL OR base_price >= 0),
    CONSTRAINT CK_room_types_capacity CHECK (capacity IS NULL OR capacity > 0)
);
GO

-- 2.4 Room Table
CREATE TABLE dbo.room (
    room_id INT IDENTITY(1,1) PRIMARY KEY,
    room_type_id INT NOT NULL REFERENCES dbo.room_types(room_type_id) ON DELETE NO ACTION,
    room_number VARCHAR(50) NOT NULL UNIQUE,
    status VARCHAR(50) NOT NULL DEFAULT 'AVAILABLE',

    CONSTRAINT CK_room_status CHECK (status IN ('AVAILABLE', 'OCCUPIED', 'MAINTENANCE', 'DIRTY', 'CLEANING'))
);
GO

-- 2.5 Booking Table (replaces room_booking)
CREATE TABLE dbo.booking (
    id INT IDENTITY(1,1) PRIMARY KEY,
    customer_id INT NOT NULL REFERENCES dbo.customer(id) ON DELETE NO ACTION,
    package_id INT REFERENCES dbo.retreat_packages(package_id) ON DELETE SET NULL,
    check_in_date DATETIME2 NOT NULL,
    check_out_date DATETIME2 NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
    created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
    updated_at DATETIME2 NULL,

    CONSTRAINT CK_booking_dates CHECK (check_out_date > check_in_date),
    CONSTRAINT CK_booking_status CHECK (status IN ('PENDING', 'CONFIRMED', 'CHECKED_IN', 'COMPLETED', 'CANCELLED'))
);
GO

-- 2.6 Room Booking Detail Table
CREATE TABLE dbo.room_booking_detail (
    detail_id INT IDENTITY(1,1) PRIMARY KEY,
    booking_id INT NOT NULL REFERENCES dbo.booking(id) ON DELETE CASCADE,
    room_id INT NOT NULL REFERENCES dbo.room(room_id) ON DELETE NO ACTION,
    price_at_booking DECIMAL(15,2) NOT NULL,

    CONSTRAINT CK_room_booking_detail_price CHECK (price_at_booking >= 0)
);
GO

-- 2.7 Spa Services Table
CREATE TABLE dbo.spa_services (
    service_id INT IDENTITY(1,1) PRIMARY KEY,
    name NVARCHAR(255) NOT NULL,
    description NVARCHAR(MAX) NOT NULL,
    category VARCHAR(80) NULL,
    price DECIMAL(15,2) NOT NULL,
    duration_minutes INT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    created_at DATETIME2 NOT NULL DEFAULT GETDATE(),

    CONSTRAINT CK_spa_services_price CHECK (price >= 0),
    CONSTRAINT CK_spa_services_duration CHECK (duration_minutes > 0),
    CONSTRAINT CK_spa_services_status CHECK (status IN ('ACTIVE', 'INACTIVE'))
);
GO

-- 2.8 Treatment Room Table
CREATE TABLE dbo.treatment_room (
    treatment_room_id INT IDENTITY(1,1) PRIMARY KEY,
    room_name NVARCHAR(255) NOT NULL UNIQUE,
    status VARCHAR(50) NOT NULL DEFAULT 'AVAILABLE',

    CONSTRAINT CK_treatment_room_status CHECK (status IN ('AVAILABLE', 'OCCUPIED', 'MAINTENANCE', 'CLEANING'))
);
GO

-- 2.9 Spa Booking Table
CREATE TABLE dbo.spa_booking (
    spa_booking_id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT NOT NULL REFERENCES dbo.customer(id) ON DELETE NO ACTION,
    booking_id INT REFERENCES dbo.booking(id) ON DELETE NO ACTION,
    spa_id INT NOT NULL REFERENCES dbo.spa_services(service_id) ON DELETE NO ACTION,
    therapist_id INT NOT NULL REFERENCES dbo.customer(id) ON DELETE NO ACTION,
    treatment_room_id INT NOT NULL REFERENCES dbo.treatment_room(treatment_room_id) ON DELETE NO ACTION,
    start_datetime DATETIME2 NOT NULL,
    end_datetime DATETIME2 NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
    price_at_booking DECIMAL(15,2) NOT NULL,
    is_package_included BIT NOT NULL DEFAULT 0,

    CONSTRAINT CK_spa_booking_dates CHECK (end_datetime > start_datetime),
    CONSTRAINT CK_spa_booking_status CHECK (status IN ('PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'NOSHOW', 'NO_SHOW')),
    CONSTRAINT CK_spa_booking_price CHECK (price_at_booking >= 0),
    CONSTRAINT CK_spa_booking_package CHECK (
        (is_package_included = 0) OR (is_package_included = 1 AND booking_id IS NOT NULL)
    )
);
GO

-- 2.10 Food Menu Table
CREATE TABLE dbo.food_menu (
    food_id INT IDENTITY(1,1) PRIMARY KEY,
    dish_name NVARCHAR(255) NOT NULL,
    description NVARCHAR(MAX) NOT NULL,
    price DECIMAL(15,2) NOT NULL,
    dietary_tags NVARCHAR(255) NOT NULL,
    is_today_menu BIT NOT NULL DEFAULT 1,
    sold_out BIT NOT NULL DEFAULT 0,
    ingredients NVARCHAR(MAX) NULL,
    enabled BIT NOT NULL DEFAULT 1,

    CONSTRAINT CK_food_menu_price CHECK (price >= 0)
);
GO

-- 2.11 Food Order Table
CREATE TABLE dbo.food_order (
    order_id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT NOT NULL REFERENCES dbo.customer(id) ON DELETE NO ACTION,
    booking_id INT REFERENCES dbo.booking(id) ON DELETE NO ACTION,
    order_time DATETIME2 NOT NULL DEFAULT GETDATE(),
    status VARCHAR(50) NOT NULL,
    total_amount DECIMAL(15,2) NOT NULL DEFAULT 0.00,

    CONSTRAINT CK_food_order_status CHECK (status IN ('PENDING', 'PREPARING', 'READY', 'DELIVERED', 'CANCELLED')),
    CONSTRAINT CK_food_order_amount CHECK (total_amount >= 0)
);
GO

-- 2.12 Food Order Detail Table
CREATE TABLE dbo.food_order_detail (
    order_detail_id INT IDENTITY(1,1) PRIMARY KEY,
    order_id INT NOT NULL REFERENCES dbo.food_order(order_id) ON DELETE CASCADE,
    food_id INT NOT NULL REFERENCES dbo.food_menu(food_id) ON DELETE NO ACTION,
    quantity INT NOT NULL DEFAULT 1,
    price_at_order DECIMAL(15,2) NOT NULL,
    special_note NVARCHAR(255) NULL,
    is_package_included BIT NOT NULL DEFAULT 0,

    CONSTRAINT CK_food_order_detail_qty CHECK (quantity > 0),
    CONSTRAINT CK_food_order_detail_price CHECK (price_at_order >= 0)
);
GO

-- 2.13 Invoice / GuestFolio Table
CREATE TABLE dbo.invoice (
    id INT IDENTITY(1,1) PRIMARY KEY,
    booking_id INT NOT NULL REFERENCES dbo.booking(id) ON DELETE NO ACTION,
    status VARCHAR(50) NOT NULL DEFAULT 'OPEN',
    deposit_status VARCHAR(50) NOT NULL DEFAULT 'UNPAID',
    total_amount DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    paid_amount DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    remaining_amount DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
    updated_at DATETIME2 NULL,

    CONSTRAINT CK_invoice_status CHECK (status IN ('OPEN', 'DEPOSIT_PAID', 'PARTIALLY_PAID', 'PAID', 'CANCELLED')),
    CONSTRAINT CK_invoice_deposit_status CHECK (deposit_status IN ('UNPAID', 'PAID')),
    CONSTRAINT CK_invoice_totals CHECK (total_amount >= 0 AND paid_amount >= 0 AND remaining_amount >= 0),
    CONSTRAINT UQ_invoice_booking UNIQUE (booking_id)
);
GO

-- 2.14 InvoiceItem Table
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
    CONSTRAINT CK_invoice_item_type CHECK (item_type IN ('ROOM', 'SPA', 'FOOD_BEVERAGE', 'SERVICE_FEE', 'VAT', 'DISCOUNT', 'OTHER')),
    CONSTRAINT CK_invoice_item_prices CHECK (unit_price >= 0 AND total_price >= 0)
);
GO

-- 2.15 Payment Table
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
GO

-- 2.16 Feedback Table
CREATE TABLE dbo.feedback (
    feedback_id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT NOT NULL REFERENCES dbo.customer(id) ON DELETE CASCADE,
    booking_id INT NOT NULL REFERENCES dbo.booking(id) ON DELETE NO ACTION,
    rating INT NOT NULL,
    comment NVARCHAR(MAX) NULL,
    is_toxic BIT NOT NULL DEFAULT 0,
    created_at DATETIME2 NOT NULL DEFAULT GETDATE(),

    CONSTRAINT CK_feedback_rating CHECK (rating BETWEEN 1 AND 5),
    CONSTRAINT UQ_feedback_booking UNIQUE (booking_id)
);
GO

-- 2.17 Medical Profile Table
CREATE TABLE dbo.medical_profile (
    profile_id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT UNIQUE NOT NULL REFERENCES dbo.customer(id) ON DELETE CASCADE,
    physical_condition NVARCHAR(MAX) NULL,
    food_allergies NVARCHAR(MAX) NULL,
    explicit_consent_signed BIT NOT NULL DEFAULT 0,
    updated_at DATETIME2 NOT NULL DEFAULT GETDATE()
);
GO

-- 2.18 Work Schedule Table
CREATE TABLE dbo.work_schedule (
    schedule_id INT IDENTITY(1,1) PRIMARY KEY,
    staff_id INT NOT NULL REFERENCES dbo.customer(id) ON DELETE NO ACTION,
    work_date DATE NOT NULL,
    shift_start TIME NOT NULL,
    shift_end TIME NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',

    CONSTRAINT CK_work_schedule_dates CHECK (shift_end > shift_start),
    CONSTRAINT CK_work_schedule_status CHECK (status IN ('ACTIVE', 'INACTIVE'))
);
GO

-- =========================================================================
-- 3. INDEXES FOR PERFORMANCE OPTIMIZATION
-- =========================================================================
CREATE INDEX IX_booking_customer ON dbo.booking(customer_id);
CREATE INDEX IX_spa_booking_Dates ON dbo.spa_booking(start_datetime, end_datetime);
CREATE INDEX IX_spa_booking_Therapist ON dbo.spa_booking(therapist_id);
CREATE INDEX IX_food_order_customer ON dbo.food_order(user_id);
CREATE INDEX IX_invoice_booking ON dbo.invoice(booking_id);
CREATE INDEX IX_payment_invoice ON dbo.payment(invoice_id);
CREATE INDEX IX_payment_transaction_ref ON dbo.payment(transaction_ref);

-- FK optimization indexes
CREATE INDEX IX_room_room_type ON dbo.room(room_type_id);
CREATE INDEX IX_booking_Package ON dbo.booking(package_id);
CREATE INDEX IX_room_booking_detail_Booking ON dbo.room_booking_detail(booking_id);
CREATE INDEX IX_room_booking_detail_Room ON dbo.room_booking_detail(room_id);
CREATE INDEX IX_spa_booking_User ON dbo.spa_booking(user_id);
CREATE INDEX IX_spa_booking_Booking ON dbo.spa_booking(booking_id);
CREATE INDEX IX_spa_booking_SpaService ON dbo.spa_booking(spa_id);
CREATE INDEX IX_spa_booking_TreatmentRoom ON dbo.spa_booking(treatment_room_id);
CREATE INDEX IX_food_order_Booking ON dbo.food_order(booking_id);
CREATE INDEX IX_food_order_detail_Order ON dbo.food_order_detail(order_id);
CREATE INDEX IX_food_order_detail_Food ON dbo.food_order_detail(food_id);
CREATE INDEX IX_feedback_customer ON dbo.feedback(user_id);
GO

-- =========================================================================
-- 4. SEED SAMPLE DATA FOR PAYMENT TESTING
-- =========================================================================

-- 4.1 Users (Passwords are BCrypt hashes of '123456')
INSERT INTO dbo.customer (email, password_hash, full_name, phone, id_passport_encrypted, role, status) VALUES
('manager@nguson.vn', '$2a$10$X8k2UvT4t0WqI9Z3mC7tOe/qRk1rN4y9qEwXp4e5o6b7c8d9e0f1a', N'Nguyễn Quản Lý', '0901234567', 'U2FsdGVkX194QTA1V2g3SjcrREJpZz09', 'MANAGER', 'ACTIVE'),
('reception@nguson.vn', '$2a$10$X8k2UvT4t0WqI9Z3mC7tOe/qRk1rN4y9qEwXp4e5o6b7c8d9e0f1a', N'Lê Lễ Tân', '0907654321', 'U2FsdGVkX1+2NzVhOGYzNWVlOTc4NmQ0', 'RECEPTIONIST', 'ACTIVE'),
('therapist1@nguson.vn', '$2a$10$X8k2UvT4t0WqI9Z3mC7tOe/qRk1rN4y9qEwXp4e5o6b7c8d9e0f1a', N'Bác Sĩ Hải - Trị Liệu', '0912345678', 'U2FsdGVkX19rN0g3YjhkOTM0OGRlM2Qx', 'THERAPIST', 'ACTIVE'),
('chef@nguson.vn', '$2a$10$X8k2UvT4t0WqI9Z3mC7tOe/qRk1rN4y9qEwXp4e5o6b7c8d9e0f1a', N'Phạm Bếp Trưởng', '0987654321', 'U2FsdGVkX1+zNTRjMmVkNDhjOGE5MmEx', 'CHEF', 'ACTIVE'),
('guest1@gmail.com', '$2a$10$X8k2UvT4t0WqI9Z3mC7tOe/qRk1rN4y9qEwXp4e5o6b7c8d9e0f1a', N'Trần Khách Hàng', '0933333333', 'U2FsdGVkX1+1MGZhYjI5ZGNkYThmMDEx', 'CUSTOMER', 'ACTIVE'),
('guest2@gmail.com', '$2a$10$X8k2UvT4t0WqI9Z3mC7tOe/qRk1rN4y9qEwXp4e5o6b7c8d9e0f1a', N'Lê Minh Châu', '0944444444', 'U2FsdGVkX1/bNzU0MDNkZWEwOGYxZTIz', 'CUSTOMER', 'ACTIVE'),
('guest3@gmail.com', '$2a$10$X8k2UvT4t0WqI9Z3mC7tOe/qRk1rN4y9qEwXp4e5o6b7c8d9e0f1a', N'Hoàng Nam Anh', '0955555555', NULL, 'CUSTOMER', 'ACTIVE'),
('admin@nguson.com', '$2a$10$X8k2UvT4t0WqI9Z3mC7tOe/qRk1rN4y9qEwXp4e5o6b7c8d9e0f1a', N'Admin He Thong', '0999999999', NULL, 'ADMIN', 'ACTIVE'),
('staff@nguson.com', '$2a$10$X8k2UvT4t0WqI9Z3mC7tOe/qRk1rN4y9qEwXp4e5o6b7c8d9e0f1a', N'Staff Ngu Son', '0988888888', NULL, 'STAFF', 'ACTIVE');

-- 4.1a Insert Medical Profiles (Decree 356/2025 Explicit consent signed)
-- NOTE: food_allergies_encrypted uses English keywords in parentheses to avoid sqlcmd NVARCHAR encoding issues.
-- AESUtil.decrypt() extracts the text inside parentheses; backend matching logic checks for 'peanut'/'seafood'.
INSERT INTO dbo.medical_profile (user_id, physical_condition_encrypted, food_allergies_encrypted, explicit_consent_signed) VALUES
(5, N'U2FsdGVkX19oQ1Z0M2o0U1hVdk82UT09 (lower back pain)', N'U2FsdGVkX19MOG85TjBkNmJkWT09 (peanut)', 1),
(6, N'U2FsdGVkX19hdmRjMTIzNGE4Zjk4ZDAw (stress and insomnia)', N'U2FsdGVkX19zZGYzMjRhOGY5OGQwMDk4 (seafood)', 1);

-- 4.2 Retreat Packages
INSERT INTO dbo.retreat_packages (package_name, description, base_price, duration_days) VALUES
(N'5-day Detox Journey', N'Gói giải độc cơ thể toàn diện 5 ngày 4 đêm, bao gồm ẩm thực dưỡng sinh riêng biệt và 3 buổi trị liệu chuyên sâu.', 12500000.00, 5),
(N'Mindfulness & Yoga Weekend', N'Gói thiền định và yoga phục hồi tinh thần 3 ngày 2 đêm, hỗ trợ giảm stress và tái tạo năng lượng.', 7800000.00, 3);

-- 4.3 Room Types
INSERT INTO dbo.room_types (type_name, base_price, capacity) VALUES
(N'Standard Room 1 King Bed', 1800000.00, 2),
(N'Vip Villa 1-Bedroom Pool', 4500000.00, 2),
(N'Presidential Suite 2-Bedroom', 12000000.00, 4);

-- 4.4 Rooms
INSERT INTO dbo.room (room_type_id, room_number, status) VALUES
(1, 'Room-102', 'AVAILABLE'),
(2, 'Villa-101', 'AVAILABLE'),
(2, 'Villa-102', 'AVAILABLE'),
(3, 'President-501', 'AVAILABLE');

-- 4.5 Bookings
INSERT INTO dbo.booking (customer_id, package_id, check_in_date, check_out_date, status) VALUES
(5, 1, DATEADD(day, 1, GETDATE()), DATEADD(day, 6, GETDATE()), 'CONFIRMED'),
(6, NULL, DATEADD(day, 2, GETDATE()), DATEADD(day, 4, GETDATE()), 'CONFIRMED');

-- 4.6 Booking Details
INSERT INTO dbo.room_booking_detail (booking_id, room_id, price_at_booking) VALUES
(1, 2, 4500000.00),
(2, 3, 12000000.00);

-- 4.7 Spa Services (Master Data)
INSERT INTO dbo.spa_services (name, description, price, duration_minutes, status) VALUES
(N'Hot Volcanic Stone Massage', N'Massage trị liệu toàn thân bằng đá núi lửa nóng giúp giảm đau mỏi cơ xương khớp.', 1200000.00, 90, 'ACTIVE'),
(N'Dao Red Leaf Herbal Bath', N'Tắm lá thuốc người Dao Đỏ hỗ trợ lưu thông khí huyết và thư giãn ngủ ngon.', 600000.00, 45, 'ACTIVE'),
(N'Spinal Adjustment Therapy', N'Liệu trình nắn chỉnh và kéo giãn cột sống thắt lưng chống đau mỏi thoái hóa.', 1500000.00, 60, 'ACTIVE');

-- 4.8 Treatment Rooms
INSERT INTO dbo.treatment_room (room_name, status) VALUES
(N'Therapy Room A', 'AVAILABLE'),
(N'Therapy Room B', 'AVAILABLE'),
(N'Red Dao Bath Room 1', 'AVAILABLE');

-- 4.9 Spa Bookings
INSERT INTO dbo.spa_booking (user_id, booking_id, spa_id, therapist_id, treatment_room_id, start_datetime, end_datetime, status, price_at_booking, is_package_included) VALUES
(5, 1, 1, 3, 1, DATEADD(hour, 14, DATEADD(day, 2, GETDATE())), DATEADD(minute, 990, DATEADD(day, 2, GETDATE())), 'CONFIRMED', 1200000.00, 1),
(6, 2, 3, 3, 2, DATEADD(hour, 10, DATEADD(day, 3, GETDATE())), DATEADD(hour, 11, DATEADD(day, 3, GETDATE())), 'CONFIRMED', 1500000.00, 0);

-- 4.10 Food Menu (Master Data)
INSERT INTO dbo.food_menu (dish_name, description, price, dietary_tags, is_today_menu, sold_out) VALUES
(N'Organic Avocado Quinoa Salad', N'Salad diem mach huu co voi bo sap cat lat, hat bi ngo va sot chanh mat ong.', 180000.00, 'Vegan, Gluten-Free', 1, 0),
(N'Ginseng Chicken Soup', N'Canh ga ham sam va tao do bo trung ich khi, ho tro phuc hoi suc khoe.', 320000.00, 'Keto, Healthy', 1, 0),
(N'Green Detox Juice', N'Nuoc ep giai doc gan tu can tay huu co, tao xanh, cai xoan va gung.', 95000.00, 'Vegan, Detox', 1, 0),
(N'Nam nuong la lot cot dua', N'Nam dui ga cuon la lot nuong than hoa, dau phong rang gion.', 320000.00, 'Vegan, Peanut', 1, 0),
(N'Tom rim toi ot (Mon man)', N'Tom su bien tuoi rim toi ot thom lung, giau protein.', 390000.00, 'Healthy, Seafood', 1, 0);

-- 4.11 Food Orders
INSERT INTO dbo.food_order (user_id, booking_id, order_time, status, total_amount) VALUES
(5, 1, DATEADD(hour, 18, DATEADD(day, 1, GETDATE())), 'DELIVERED', 595000.00),
(6, 2, DATEADD(hour, 8, DATEADD(day, 2, GETDATE())), 'DELIVERED', 415000.00);

-- 4.12 Food Order Details
INSERT INTO dbo.food_order_detail (order_id, food_id, quantity, price_at_order, special_note, is_package_included) VALUES
(1, 1, 1, 180000.00, N'Dị ứng đậu phộng, không bỏ các loại hạt đậu khác', 1),
(1, 2, 1, 320000.00, NULL, 0),
(1, 3, 1, 95000.00, NULL, 1),
(2, 2, 1, 320000.00, N'Không bỏ bột ngọt', 0),
(2, 3, 1, 95000.00, NULL, 0);

-- 4.13 Invoices & Invoice Items
-- Booking 1 Invoice (Detox package: 12500000 base, food: 320000, 10% tax) -> total: 14102000, deposit paid: 3750000, remaining: 10352000
INSERT INTO dbo.invoice (booking_id, status, deposit_status, total_amount, paid_amount, remaining_amount) VALUES
(1, 'DEPOSIT_PAID', 'PAID', 14102000.00, 3750000.00, 10352000.00),
(2, 'OPEN', 'UNPAID', 26856500.00, 0.00, 26856500.00);

-- Invoice 1 Items
INSERT INTO dbo.invoice_item (invoice_id, item_type, description, quantity, unit_price, total_price) VALUES
(1, 'ROOM', N'5-day Detox Journey Package Booking', 1, 12500000.00, 12500000.00),
(1, 'FOOD_BEVERAGE', N'Ginseng Chicken Soup F&B Charge', 1, 320000.00, 320000.00),
(1, 'VAT', N'VAT 10%', 1, 1282000.00, 1282000.00);

-- Invoice 2 Items (2 nights at Presidential Suite: 24,000,000 + SPA adjustment: 1,500,000 + F&B soup: 320000 juice: 95000 + 10% tax: 2,441,500)
INSERT INTO dbo.invoice_item (invoice_id, item_type, description, quantity, unit_price, total_price) VALUES
(2, 'ROOM', N'Presidential Suite 2-Bedroom Room Booking (2 nights)', 2, 12000000.00, 24000000.00),
(2, 'SPA', N'Spinal Adjustment Therapy Spa Session', 1, 1500000.00, 1500000.00),
(2, 'FOOD_BEVERAGE', N'Ginseng Chicken Soup F&B Charge', 1, 320000.00, 320000.00),
(2, 'FOOD_BEVERAGE', N'Green Detox Juice F&B Charge', 1, 95000.00, 95000.00),
(2, 'VAT', N'VAT 10%', 1, 2441500.00, 2441500.00);

-- 4.14 Payments
INSERT INTO dbo.payment (invoice_id, payment_type, payment_method, amount, status, transaction_ref, vnpay_transaction_no, vnpay_response_code, paid_at) VALUES
(1, 'DEPOSIT', 'VNPAY', 3750000.00, 'PAID', 'TXN-DEP-001', 'VNP-11223344', '00', DATEADD(day, -1, GETDATE()));

-- 4.15 Feedback
INSERT INTO dbo.feedback (user_id, booking_id, rating, comment, is_toxic) VALUES
(5, 1, 5, N'Dịch vụ nghỉ dưỡng trị liệu tuyệt vời! Đội ngũ nhân viên y tế chu đáo, thực đơn sạch sẽ và chuyên sâu.', 0);
GO