CREATE DATABASE ResortSpaDB;
GO
USE ResortSpaDB;
GO

-- ==========================================
-- 1. COMPONENT 1: USER & AUTHENTICATION Bounded Context
-- ==========================================

-- Bảng Người dùng hệ thống
CREATE TABLE dbo.[User]
(
    user_id INT IDENTITY(1,1) PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name NVARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    id_passport_encrypted VARCHAR(MAX) NULL,
    role VARCHAR(50) NOT NULL,
    status VARCHAR(50) NOT NULL,
    created_at DATETIME2 NOT NULL DEFAULT GETDATE(),

    CONSTRAINT CK_User_Role CHECK (role IN ('MANAGER', 'RECEPTIONIST', 'THERAPIST', 'CHEF', 'CUSTOMER')),
    CONSTRAINT CK_User_Status CHECK (status IN ('ACTIVE', 'INACTIVE')),
    CONSTRAINT CK_User_Email CHECK (email LIKE '%_@_%._%'),
    CONSTRAINT CK_User_Phone CHECK (phone LIKE '[0-9]%')
);

-- Bảng Hồ sơ sức khỏe mật (Decree 356/2025/NĐ-CP)
CREATE TABLE dbo.medical_profile
(
    profile_id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    physical_condition_encrypted VARCHAR(MAX) NULL,
    food_allergies_encrypted VARCHAR(MAX) NULL,
    explicit_consent_signed BIT NOT NULL DEFAULT 0,
    updated_at DATETIME2 NOT NULL DEFAULT GETDATE(),

    CONSTRAINT FK_medical_profile_User FOREIGN KEY (user_id) REFERENCES dbo.[User](user_id) ON DELETE CASCADE
);

-- Bảng Quản lý Token Đăng nhập
CREATE TABLE dbo.refresh_token
(
    token_id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT NOT NULL,
    token VARCHAR(255) NOT NULL UNIQUE,
    expires_at DATETIME2 NOT NULL,
    used BIT NOT NULL DEFAULT 0,
    created_at DATETIME2 NOT NULL DEFAULT GETDATE(),

    CONSTRAINT FK_refresh_token_User FOREIGN KEY (user_id) REFERENCES dbo.[User](user_id) ON DELETE CASCADE
);

-- Bảng Lịch làm việc nhân viên
CREATE TABLE dbo.work_schedule
(
    schedule_id INT IDENTITY(1,1) PRIMARY KEY,
    staff_id INT NOT NULL,
    work_date DATE NOT NULL,
    shift_start TIME NOT NULL,
    shift_end TIME NOT NULL,
    status VARCHAR(50) NOT NULL,

    CONSTRAINT CK_work_schedule_Status CHECK (status IN ('ACTIVE', 'INACTIVE', 'PENDING', 'COMPLETED', 'CANCELLED')),
    CONSTRAINT FK_work_schedule_User FOREIGN KEY (staff_id) REFERENCES dbo.[User](user_id) ON DELETE CASCADE
);


-- ==========================================
-- 2. COMPONENT 2: RETREAT PACKAGE Catalog Context
-- ==========================================

-- Bảng Gói nghỉ dưỡng chính
CREATE TABLE dbo.retreat_package
(
    package_id INT IDENTITY(1,1) PRIMARY KEY,
    package_name NVARCHAR(255) NOT NULL,
    description NVARCHAR(MAX) NULL,
    base_price DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    duration NVARCHAR(255) NULL,
    goal NVARCHAR(255) NULL,
    image_url NVARCHAR(255) NULL,

    CONSTRAINT CK_retreat_package_Price CHECK (base_price >= 0)
);

-- Bảng Đặc điểm nổi bật của gói
CREATE TABLE dbo.retreat_package_highlights
(
    package_id INT NOT NULL,
    highlight NVARCHAR(255) NOT NULL,
    CONSTRAINT FK_package_highlights_package FOREIGN KEY (package_id) REFERENCES dbo.retreat_package(package_id) ON DELETE CASCADE
);

-- Bảng Dịch vụ đi kèm của gói
CREATE TABLE dbo.retreat_package_features
(
    package_id INT NOT NULL,
    feature NVARCHAR(255) NOT NULL,
    CONSTRAINT FK_package_features_package FOREIGN KEY (package_id) REFERENCES dbo.retreat_package(package_id) ON DELETE CASCADE
);


-- ==========================================
-- 3. COMPONENT 3: ACCOMMODATION & BOOKING Bounded Context
-- ==========================================

-- Bảng Loại phòng / Loại biệt thự
CREATE TABLE dbo.room_type
(
    room_type_id INT IDENTITY(1,1) PRIMARY KEY,
    type_name NVARCHAR(255) NOT NULL,
    base_price DECIMAL(15,2) NULL,
    capacity INT NULL,

    CONSTRAINT CK_room_type_Price CHECK (base_price IS NULL OR base_price >= 0),
    CONSTRAINT CK_room_type_Capacity CHECK (capacity IS NULL OR capacity > 0)
);

-- Bảng Phòng / Biệt thự vật lý
CREATE TABLE dbo.room
(
    room_id INT IDENTITY(1,1) PRIMARY KEY,
    room_type_id INT NOT NULL,
    room_number VARCHAR(50) NOT NULL UNIQUE,
    status VARCHAR(50) NOT NULL,

    CONSTRAINT CK_room_Status CHECK (status IN ('AVAILABLE', 'OCCUPIED', 'MAINTENANCE', 'DIRTY')),
    CONSTRAINT FK_room_room_type FOREIGN KEY (room_type_id) REFERENCES dbo.room_type(room_type_id) ON DELETE NO ACTION
);

-- Bảng Đặt phòng lưu trú (Master Reservation Folio)
CREATE TABLE dbo.room_booking
(
    booking_id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT NOT NULL,
    package_id INT NULL,
    room_type_id INT NULL,
    check_in_date DATETIME2 NOT NULL,
    check_out_date DATETIME2 NOT NULL,
    status VARCHAR(50) NOT NULL,
    total_deposit DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    created_at DATETIME2 NOT NULL DEFAULT GETDATE(),

    CONSTRAINT CK_room_booking_Dates CHECK (check_out_date > check_in_date),
    CONSTRAINT CK_room_booking_Status CHECK (status IN ('PENDING', 'CONFIRMED', 'CHECKED_IN', 'CHECKED_OUT', 'CANCELLED')),
    CONSTRAINT CK_room_booking_Deposit CHECK (total_deposit >= 0),
    CONSTRAINT FK_room_booking_User FOREIGN KEY (user_id) REFERENCES dbo.[User](user_id) ON DELETE NO ACTION,
    CONSTRAINT FK_room_booking_retreat_package FOREIGN KEY (package_id) REFERENCES dbo.retreat_package(package_id) ON DELETE SET NULL,
    CONSTRAINT FK_room_booking_room_type FOREIGN KEY (room_type_id) REFERENCES dbo.room_type(room_type_id) ON DELETE NO ACTION
);


-- Bảng gán phòng lưu trú chi tiết
CREATE TABLE dbo.room_booking_detail
(
    detail_id INT IDENTITY(1,1) PRIMARY KEY,
    booking_id INT NOT NULL,
    room_id INT NOT NULL,
    price_at_booking DECIMAL(15,2) NOT NULL,

    CONSTRAINT CK_room_booking_detail_Price CHECK (price_at_booking >= 0),
    CONSTRAINT FK_room_booking_detail_room_booking FOREIGN KEY (booking_id) REFERENCES dbo.room_booking(booking_id) ON DELETE CASCADE,
    CONSTRAINT FK_room_booking_detail_room FOREIGN KEY (room_id) REFERENCES dbo.room(room_id) ON DELETE NO ACTION
);

-- Bảng khai báo tạm trú công an (Chứa PII Encrypted)
CREATE TABLE dbo.room_guest_declaration
(
    declaration_id INT IDENTITY(1,1) PRIMARY KEY,
    booking_detail_id INT NOT NULL,
    guest_full_name NVARCHAR(255) NOT NULL,
    guest_id_passport_encrypted VARCHAR(MAX) NOT NULL,
    declared_at DATETIME2 NOT NULL DEFAULT GETDATE(),

    CONSTRAINT FK_room_guest_declaration_detail FOREIGN KEY (booking_detail_id) REFERENCES dbo.room_booking_detail(detail_id) ON DELETE CASCADE
);


-- ==========================================
-- 4. COMPONENT 4: SPA SCHEDULING Bounded Context
-- ==========================================

-- Danh mục dịch vụ trị liệu Spa
CREATE TABLE dbo.spa_service
(
    spa_id INT IDENTITY(1,1) PRIMARY KEY,
    service_name NVARCHAR(255) NOT NULL,
    description NVARCHAR(MAX) NOT NULL,
    price DECIMAL(15,2) NOT NULL,
    duration_minutes INT NOT NULL,

    CONSTRAINT CK_spa_service_Price CHECK (price >= 0),
    CONSTRAINT CK_spa_service_Duration CHECK (duration_minutes > 0)
);

-- Cấu hình giới hạn trị liệu miễn phí của gói
CREATE TABLE dbo.package_spa_limit
(
    package_spa_id INT IDENTITY(1,1) PRIMARY KEY,
    package_id INT NOT NULL,
    spa_id INT NOT NULL,
    quantity_included INT NOT NULL DEFAULT 1,

    CONSTRAINT CK_package_spa_limit_Qty CHECK (quantity_included >= 0),
    CONSTRAINT FK_package_spa_limit_package FOREIGN KEY (package_id) REFERENCES dbo.retreat_package(package_id) ON DELETE CASCADE,
    CONSTRAINT FK_package_spa_limit_spa FOREIGN KEY (spa_id) REFERENCES dbo.spa_service(spa_id) ON DELETE CASCADE
);

-- Bảng phòng trị liệu
CREATE TABLE dbo.treatment_room
(
    treatment_room_id INT IDENTITY(1,1) PRIMARY KEY,
    room_name NVARCHAR(255) NOT NULL,
    status VARCHAR(50) NOT NULL,

    CONSTRAINT CK_treatment_room_Status CHECK (status IN ('AVAILABLE', 'OCCUPIED', 'MAINTENANCE'))
);

-- Lịch đặt trị liệu Spa của khách
CREATE TABLE dbo.spa_booking
(
    spa_booking_id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT NOT NULL,
    room_booking_id INT NULL,
    spa_id INT NOT NULL,
    therapist_id INT NOT NULL,
    treatment_room_id INT NOT NULL,
    start_datetime DATETIME2 NOT NULL,
    end_datetime DATETIME2 NOT NULL,
    status VARCHAR(50) NOT NULL,
    price_at_booking DECIMAL(15,2) NOT NULL,
    is_package_included BIT NOT NULL DEFAULT 0,

    CONSTRAINT CK_spa_booking_Dates CHECK (end_datetime > start_datetime),
    CONSTRAINT CK_spa_booking_Status CHECK (status IN ('PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'NOSHOW')),
    CONSTRAINT CK_spa_booking_Price CHECK (price_at_booking >= 0),
    CONSTRAINT FK_spa_booking_User FOREIGN KEY (user_id) REFERENCES dbo.[User](user_id) ON DELETE NO ACTION,
    CONSTRAINT FK_spa_booking_room_booking FOREIGN KEY (room_booking_id) REFERENCES dbo.room_booking(booking_id) ON DELETE NO ACTION,
    CONSTRAINT FK_spa_booking_spa_service FOREIGN KEY (spa_id) REFERENCES dbo.spa_service(spa_id) ON DELETE NO ACTION,
    CONSTRAINT FK_spa_booking_therapist FOREIGN KEY (therapist_id) REFERENCES dbo.[User](user_id) ON DELETE NO ACTION,
    CONSTRAINT FK_spa_booking_treatment_room FOREIGN KEY (treatment_room_id) REFERENCES dbo.treatment_room(treatment_room_id) ON DELETE NO ACTION,
    CONSTRAINT CK_spa_booking_package CHECK (
        (is_package_included = 0) OR (is_package_included = 1 AND room_booking_id IS NOT NULL)
    )
);


-- ==========================================
-- 5. COMPONENT 5: DIETARY & FOOD ORDERING Bounded Context
-- ==========================================

-- Danh mục món ăn thực dưỡng
CREATE TABLE dbo.food_menu
(
    food_id INT IDENTITY(1,1) PRIMARY KEY,
    dish_name NVARCHAR(255) NOT NULL,
    description NVARCHAR(MAX) NOT NULL,
    price DECIMAL(15,2) NOT NULL,
    dietary_tags NVARCHAR(255) NOT NULL,

    CONSTRAINT CK_food_menu_Price CHECK (price >= 0)
);

-- Giỏ hàng tạm thời
CREATE TABLE dbo.cart_item
(
    cart_id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT NOT NULL,
    room_type_id INT NULL,
    spa_id INT NULL,
    food_id INT NULL,
    quantity INT NOT NULL DEFAULT 1,
    created_at DATETIME2 NOT NULL DEFAULT GETDATE(),

    CONSTRAINT CK_cart_item_Qty CHECK (quantity > 0),
    CONSTRAINT FK_cart_item_User FOREIGN KEY (user_id) REFERENCES dbo.[User](user_id) ON DELETE CASCADE,
    CONSTRAINT FK_cart_item_room_type FOREIGN KEY (room_type_id) REFERENCES dbo.room_type(room_type_id) ON DELETE CASCADE,
    CONSTRAINT FK_cart_item_spa FOREIGN KEY (spa_id) REFERENCES dbo.spa_service(spa_id) ON DELETE CASCADE,
    CONSTRAINT FK_cart_item_food FOREIGN KEY (food_id) REFERENCES dbo.food_menu(food_id) ON DELETE CASCADE,
    CONSTRAINT CK_cart_item_one_item CHECK (
        (room_type_id IS NOT NULL AND spa_id IS NULL AND food_id IS NULL) OR
        (room_type_id IS NULL AND spa_id IS NOT NULL AND food_id IS NULL) OR
        (room_type_id IS NULL AND spa_id IS NULL AND food_id IS NOT NULL)
    )
);

-- Định mức ẩm thực miễn phí hàng ngày của gói
CREATE TABLE dbo.package_food_limit
(
    package_food_id INT IDENTITY(1,1) PRIMARY KEY,
    package_id INT NOT NULL,
    food_id INT NOT NULL,
    quantity_per_day INT NOT NULL DEFAULT 1,

    CONSTRAINT CK_package_food_limit_Qty CHECK (quantity_per_day >= 0),
    CONSTRAINT FK_package_food_limit_package FOREIGN KEY (package_id) REFERENCES dbo.retreat_package(package_id) ON DELETE CASCADE,
    CONSTRAINT FK_package_food_limit_food FOREIGN KEY (food_id) REFERENCES dbo.food_menu(food_id) ON DELETE CASCADE
);

-- Hóa đơn đặt đồ ăn
CREATE TABLE dbo.food_order
(
    order_id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT NOT NULL,
    room_booking_id INT NULL,
    order_time DATETIME2 NOT NULL DEFAULT GETDATE(),
    status VARCHAR(50) NOT NULL,
    total_amount DECIMAL(15,2) NOT NULL DEFAULT 0.00,

    CONSTRAINT CK_food_order_Status CHECK (status IN ('PENDING', 'PREPARING', 'READY', 'DELIVERED', 'CANCELLED')),
    CONSTRAINT CK_food_order_Amount CHECK (total_amount >= 0),
    CONSTRAINT FK_food_order_User FOREIGN KEY (user_id) REFERENCES dbo.[User](user_id) ON DELETE NO ACTION,
    CONSTRAINT FK_food_order_room_booking FOREIGN KEY (room_booking_id) REFERENCES dbo.room_booking(booking_id) ON DELETE NO ACTION
);

-- Chi tiết món ăn trong đơn đặt
CREATE TABLE dbo.food_order_detail
(
    order_detail_id INT IDENTITY(1,1) PRIMARY KEY,
    order_id INT NOT NULL,
    food_id INT NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    price_at_order DECIMAL(15,2) NOT NULL,
    special_note NVARCHAR(255) NULL,
    is_package_included BIT NOT NULL DEFAULT 0,

    CONSTRAINT CK_food_order_detail_Qty CHECK (quantity > 0),
    CONSTRAINT CK_food_order_detail_Price CHECK (price_at_order >= 0),
    CONSTRAINT FK_food_order_detail_order FOREIGN KEY (order_id) REFERENCES dbo.food_order(order_id) ON DELETE CASCADE,
    CONSTRAINT FK_food_order_detail_food FOREIGN KEY (food_id) REFERENCES dbo.food_menu(food_id) ON DELETE NO ACTION
);


-- ==========================================
-- 6. COMPONENT 6: BILLING, BLOG & FEEDBACK Bounded Context
-- ==========================================

-- Hóa đơn hợp nhất check-out (AHLEI Guest Folio Standard)
CREATE TABLE dbo.invoice
(
    invoice_id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT NOT NULL,
    room_booking_id INT NOT NULL,
    room_subtotal DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    spa_subtotal DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    food_subtotal DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    tax_and_fees DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    final_amount DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    deposit_amount DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    amount_due DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    status VARCHAR(50) NOT NULL,
    vnpay_tran_id VARCHAR(100) NULL,
    payment_time DATETIME2 NULL,

    CONSTRAINT CK_invoice_Room CHECK (room_subtotal >= 0),
    CONSTRAINT CK_invoice_Spa CHECK (spa_subtotal >= 0),
    CONSTRAINT CK_invoice_Food CHECK (food_subtotal >= 0),
    CONSTRAINT CK_invoice_Tax CHECK (tax_and_fees >= 0),
    CONSTRAINT CK_invoice_Final CHECK (final_amount >= 0),
    CONSTRAINT CK_invoice_Deposit CHECK (deposit_amount >= 0),
    CONSTRAINT CK_invoice_Due CHECK (amount_due >= 0),
    CONSTRAINT CK_invoice_Deposit_Not_Over_Final CHECK (deposit_amount <= final_amount),
    CONSTRAINT CK_invoice_Due_Equals_Final_Minus_Deposit CHECK (amount_due = final_amount - deposit_amount),
    CONSTRAINT CK_invoice_Status CHECK (status IN ('UNPAID', 'PAID', 'CANCELLED')),
    CONSTRAINT UQ_invoice_room_booking UNIQUE (room_booking_id),
    CONSTRAINT FK_invoice_User FOREIGN KEY (user_id) REFERENCES dbo.[User](user_id) ON DELETE NO ACTION,
    CONSTRAINT FK_invoice_room_booking FOREIGN KEY (room_booking_id) REFERENCES dbo.room_booking(booking_id) ON DELETE NO ACTION
);

-- Trang tin tức / Khuyến mại dưỡng sinh
CREATE TABLE dbo.blog
(
    blog_id INT IDENTITY(1,1) PRIMARY KEY,
    author_id INT NOT NULL,
    title NVARCHAR(255) NOT NULL,
    content NVARCHAR(MAX) NOT NULL,
    status VARCHAR(50) NOT NULL,
    created_at DATETIME2 NOT NULL DEFAULT GETDATE(),

    CONSTRAINT CK_blog_Status CHECK (status IN ('DRAFT', 'PUBLISHED', 'ARCHIVED')),
    CONSTRAINT FK_blog_User FOREIGN KEY (author_id) REFERENCES dbo.[User](user_id) ON DELETE CASCADE
);

-- Phản hồi đánh giá dịch vụ của Khách hàng
CREATE TABLE dbo.feedback
(
    feedback_id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT NOT NULL,
    room_booking_id INT NOT NULL,
    rating INT NOT NULL,
    comment NVARCHAR(MAX) NULL,
    is_toxic BIT NOT NULL DEFAULT 0,
    created_at DATETIME2 NOT NULL DEFAULT GETDATE(),

    CONSTRAINT CK_feedback_Rating CHECK (rating BETWEEN 1 AND 5),
    CONSTRAINT FK_feedback_User FOREIGN KEY (user_id) REFERENCES dbo.[User](user_id) ON DELETE CASCADE,
    CONSTRAINT FK_feedback_room_booking FOREIGN KEY (room_booking_id) REFERENCES dbo.room_booking(booking_id) ON DELETE NO ACTION
);
GO
-- ==========================================
-- DATA INSERTION SCRIPT (Corrected & Complete)
-- ResortSpaDB
-- ==========================================

-- 4.1 Insert Users
INSERT INTO dbo.[User]
    (email, password_hash, full_name, phone, id_passport_encrypted, role, status)
VALUES
    ('manager@nguson.vn', '$2a$10$X8k2UvT4t0WqI9Z3mC7tOe/qRk1rN4y9qEwXp4e5o6b7c8d9e0f1a', N'Nguyễn Quản Lý', '0901234567', 'U2FsdGVkX194QTA1V2g3SjcrREJpZz09', 'MANAGER', 'ACTIVE'),
    ('reception@nguson.vn', '$2a$10$X8k2UvT4t0WqI9Z3mC7tOe/qRk1rN4y9qEwXp4e5o6b7c8d9e0f1a', N'Lê Lễ Tân', '0907654321', 'U2FsdGVkX1+2NzVhOGYzNWVlOTc4NmQ0', 'RECEPTIONIST', 'ACTIVE'),
    ('therapist1@nguson.vn', '$2a$10$X8k2UvT4t0WqI9Z3mC7tOe/qRk1rN4y9qEwXp4e5o6b7c8d9e0f1a', N'Bác Sĩ Hải - Trị Liệu', '0912345678', 'U2FsdGVkX19rN0g3YjhkOTM0OGRlM2Qx', 'THERAPIST', 'ACTIVE'),
    ('chef@nguson.vn', '$2a$10$X8k2UvT4t0WqI9Z3mC7tOe/qRk1rN4y9qEwXp4e5o6b7c8d9e0f1a', N'Phạm Bếp Trưởng', '0987654321', 'U2FsdGVkX1+zNTRjMmVkNDhjOGE5MmEx', 'CHEF', 'ACTIVE'),
    ('guest1@gmail.com', '$2a$10$X8k2UvT4t0WqI9Z3mC7tOe/qRk1rN4y9qEwXp4e5o6b7c8d9e0f1a', N'Trần Khách Hàng', '0933333333', 'U2FsdGVkX1+1MGZhYjI5ZGNkYThmMDEx', 'CUSTOMER', 'ACTIVE'),
    ('guest2@gmail.com', '$2a$10$X8k2UvT4t0WqI9Z3mC7tOe/qRk1rN4y9qEwXp4e5o6b7c8d9e0f1a', N'Lê Minh Châu', '0944444444', 'U2FsdGVkX1/bNzU0MDNkZWEwOGYxZTIz', 'CUSTOMER', 'ACTIVE'),
    ('guest3@gmail.com', '$2a$10$X8k2UvT4t0WqI9Z3mC7tOe/qRk1rN4y9qEwXp4e5o6b7c8d9e0f1a', N'Hoàng Nam Anh', '0955555555', NULL, 'CUSTOMER', 'ACTIVE');
-- IDs: manager=1, receptionist=2, therapist=3, chef=4, guest1=5, guest2=6, guest3=7

-- 4.2 Insert Medical Profiles
INSERT INTO dbo.medical_profile
    (user_id, physical_condition_encrypted, food_allergies_encrypted, explicit_consent_signed)
VALUES
    (5, 'U2FsdGVkX19oQ1Z0M2o0U1hVdk82UT09', 'U2FsdGVkX19MOG85TjBkNmJkWT09', 1),
    -- guest1: đau cột sống, dị ứng đậu phộng
    (6, 'U2FsdGVkX19hdmRjMTIzNGE4Zjk4ZDAw', 'U2FsdGVkX19zZGYzMjRhOGY5OGQwMDk4', 1);
-- guest2: căng thẳng, dị ứng hải sản

-- 4.3 Insert Refresh Token
INSERT INTO dbo.refresh_token
    (user_id, token, expires_at, used)
VALUES
    (5, 'd3b07384-d113-4f24-a5e2-63205728a562', DATEADD(day, 7, GETDATE()), 0);

-- 4.4 Insert Work Schedules
INSERT INTO dbo.work_schedule
    (staff_id, work_date, shift_start, shift_end, status)
VALUES
    (3, CAST(GETDATE() AS DATE), '08:00:00', '17:00:00', 'ACTIVE'),
    -- therapist
    (4, CAST(GETDATE() AS DATE), '06:00:00', '15:00:00', 'ACTIVE');
-- chef

-- 4.5 Insert Retreat Packages
INSERT INTO dbo.retreat_package
    (package_name, description, base_price, duration, goal, image_url)
VALUES
    (N'5-day Detox Journey', N'Gói giải độc cơ thể toàn diện 5 ngày 4 đêm, bao gồm ẩm thực dưỡng sinh riêng biệt và 3 buổi trị liệu chuyên sâu.', 12500000.00, N'5 ngày 4 đêm', N'Thải độc (Detox)', '/service_spa.png'),
    (N'Mindfulness & Yoga Weekend', N'Gói thiền định và yoga phục hồi tinh thần 3 ngày 2 đêm, hỗ trợ giảm stress và tái tạo năng lượng.', 7800000.00, N'3 ngày 2 đêm', N'Yoga & Thiền', '/service_yoga.png');
-- IDs: Detox=1, Yoga=2

-- 4.5.1 Insert Retreat Package Highlights
INSERT INTO dbo.retreat_package_highlights
    (package_id, highlight)
VALUES
    (1, N'Phác đồ thải độc riêng biệt'),
    (1, N'Ẩm thực dưỡng sinh cá nhân hóa'),
    (1, N'3 buổi trị liệu chuyên sâu'),
    (1, N'Tắm lá thuốc người Dao Đỏ'),
    (2, N'Thiền định đón bình minh'),
    (2, N'Lớp học Yoga riêng biệt'),
    (2, N'Tắm khoáng nóng trị liệu'),
    (2, N'Trà thảo mộc an thần');

-- 4.5.2 Insert Retreat Package Features
INSERT INTO dbo.retreat_package_features
    (package_id, feature)
VALUES
    (1, N'Bác sĩ chuyên khoa thăm khám đầu vào'),
    (1, N'Ăn sáng thực dưỡng hữu cơ hàng ngày'),
    (1, N'Nước kiềm giàu hydro miễn phí'),
    (1, N'Lớp học thiền & yoga miễn phí hàng ngày'),
    (2, N'Được hướng dẫn bởi Master Yoga'),
    (2, N'02 buổi Massage đá nóng 90 phút'),
    (2, N'Thực đơn chay thực dưỡng organic'),
    (2, N'Phòng nghỉ hướng núi yên tĩnh');

-- 4.6 Insert Room Types
INSERT INTO dbo.room_type
    (type_name, base_price, capacity)
VALUES
    (N'Standard Room 1 King Bed', 1800000.00, 2),
    (N'Vip Villa 1-Bedroom Pool', 4500000.00, 2),
    (N'Presidential Suite 2-Bedroom', 12000000.00, 4);
-- IDs: Standard=1, Villa=2, Presidential=3

-- 4.7 Insert Rooms
INSERT INTO dbo.room
    (room_type_id, room_number, status)
VALUES
    (1, 'Room-102', 'AVAILABLE'),
    (2, 'Villa-101', 'AVAILABLE'),
    (2, 'Villa-102', 'AVAILABLE'),
    (3, 'President-501', 'AVAILABLE');
-- IDs: Room-102=1, Villa-101=2, Villa-102=3, President-501=4

-- 4.8 Insert Room Bookings
-- Booking 1: guest1 (user_id=5) dùng gói Detox (package_id=1), 5 đêm, cọc 30% của 12.5M
-- Booking 2: guest2 (user_id=6) không gói, ở Villa 2 đêm, cọc 30% của 9M (4.5M x 2 đêm)
INSERT INTO dbo.room_booking
    (user_id, package_id, check_in_date, check_out_date, status, total_deposit)
VALUES
    (5, 1, DATEADD(day, 1, GETDATE()), DATEADD(day, 6, GETDATE()), 'CONFIRMED', 3750000.00),
    (6, NULL, DATEADD(day, 2, GETDATE()), DATEADD(day, 4, GETDATE()), 'CONFIRMED', 2700000.00);
-- IDs: booking_id=1, booking_id=2

-- 4.9 Insert Room Booking Details
INSERT INTO dbo.room_booking_detail
    (booking_id, room_id, price_at_booking)
VALUES
    (1, 2, 4500000.00),
    -- booking 1 → Villa-101
    (2, 3, 4500000.00);
-- booking 2 → Villa-102
-- IDs: detail_id=1, detail_id=2

-- 4.10 Insert Room Guest Declarations
INSERT INTO dbo.room_guest_declaration
    (booking_detail_id, guest_full_name, guest_id_passport_encrypted)
VALUES
    (1, N'Trần Khách Hàng', 'U2FsdGVkX1+1MGZhYjI5ZGNkYThmMDEx'),
    (2, N'Lê Minh Châu', 'U2FsdGVkX1/bNzU0MDNkZWEwOGYxZTIz');

-- 4.11 Insert Spa Services
INSERT INTO dbo.spa_service
    (service_name, description, price, duration_minutes)
VALUES
    (N'Hot Volcanic Stone Massage', N'Massage trị liệu toàn thân bằng đá núi lửa nóng giúp giảm đau mỏi cơ xương khớp.', 1200000.00, 90),
    (N'Dao Red Leaf Herbal Bath', N'Tắm lá thuốc người Dao Đỏ hỗ trợ lưu thông khí huyết và thư giãn ngủ ngon.', 600000.00, 45),
    (N'Spinal Adjustment Therapy', N'Liệu trình nắn chỉnh và kéo giãn cột sống thắt lưng chống đau mỏi thoái hóa.', 1500000.00, 60);
-- IDs: Volcanic=1, HerbalBath=2, Spinal=3

-- 4.12 Insert Package Spa Limits (Gói Detox bao gồm 2 buổi Volcanic Massage + 1 Herbal Bath)
INSERT INTO dbo.package_spa_limit
    (package_id, spa_id, quantity_included)
VALUES
    (1, 1, 2),
    -- Detox → 2 lần Volcanic Massage
    (1, 2, 1);
-- Detox → 1 lần Herbal Bath

-- 4.13 Insert Treatment Rooms
INSERT INTO dbo.treatment_room
    (room_name, status)
VALUES
    (N'Therapy Room A', 'AVAILABLE'),
    (N'Therapy Room B', 'AVAILABLE'),
    (N'Red Dao Bath Room 1', 'AVAILABLE');
-- IDs: treatment_room_id=1, 2, 3

-- 4.14 Insert Spa Bookings
-- [FIX] Sửa end_datetime booking 1: dùng DATEADD(minute,90,...) cho đúng với duration_minutes=90
INSERT INTO dbo.spa_booking
    (user_id, room_booking_id, spa_id, therapist_id, treatment_room_id, start_datetime, end_datetime, status, price_at_booking, is_package_included)
VALUES
    (5, 1, 1, 3, 1,
        DATEADD(hour, 14, DATEADD(day, 2, GETDATE())), -- 14:00 ngày 2
        DATEADD(minute, 90, DATEADD(hour, 14, DATEADD(day, 2, GETDATE()))), -- 15:30 ngày 2 (90 phút)
        'CONFIRMED', 1200000.00, 1),
    -- Included in Detox package

    (6, 2, 3, 3, 2,
        DATEADD(hour, 10, DATEADD(day, 3, GETDATE())), -- 10:00 ngày 3
        DATEADD(minute, 60, DATEADD(hour, 10, DATEADD(day, 3, GETDATE()))), -- 11:00 ngày 3 (60 phút)
        'CONFIRMED', 1500000.00, 0);
-- A-la-carte, tính phí

-- 4.15 Insert Food Menu
INSERT INTO dbo.food_menu
    (dish_name, description, price, dietary_tags)
VALUES
    (N'Organic Avocado Quinoa Salad', N'Salad diêm mạch hữu cơ với bơ sáp cắt lát, hạt bí ngô và sốt chanh mật ong.', 180000.00, 'Vegan, Gluten-Free'),
    (N'Ginseng Chicken Soup', N'Canh gà hầm sâm và táo đỏ bổ trung ích khí, hỗ trợ phục hồi sức khỏe.', 320000.00, 'Keto, Healthy'),
    (N'Green Detox Juice', N'Nước ép giải độc gan từ cần tây hữu cơ, táo xanh, cải xoăn và gừng.', 95000.00, 'Vegan, Detox');
-- IDs: Salad=1, ChickenSoup=2, DetoxJuice=3

-- 4.16 Insert Package Food Limits (Detox: 1 Detox Juice/ngày + 1 Salad/ngày)
INSERT INTO dbo.package_food_limit
    (package_id, food_id, quantity_per_day)
VALUES
    (1, 3, 1),
    -- Detox Juice
    (1, 1, 1);
-- Avocado Salad

-- 4.17 Insert Food Orders
INSERT INTO dbo.food_order
    (user_id, room_booking_id, order_time, status, total_amount)
VALUES
    (5, 1, DATEADD(hour, 18, DATEADD(day, 1, GETDATE())), 'DELIVERED', 595000.00),
    -- Salad+Soup+Juice
    (6, 2, DATEADD(hour,  8, DATEADD(day, 2, GETDATE())), 'DELIVERED', 415000.00);
-- Soup+Juice (A-la-carte)
-- IDs: order_id=1, order_id=2

-- 4.18 Insert Food Order Details
-- Order 1 (guest1): Salad(gói)=0đ, ChickenSoup(tính phí)=320K, DetoxJuice(gói)=0đ → phát sinh 320K
INSERT INTO dbo.food_order_detail
    (order_id, food_id, quantity, price_at_order, special_note, is_package_included)
VALUES
    (1, 1, 1, 180000.00, N'Dị ứng đậu phộng, không bỏ các loại hạt đậu khác', 1),
    -- Salad – gói bao
    (1, 2, 1, 320000.00, NULL, 0),
    -- ChickenSoup – tính thêm
    (1, 3, 1, 95000.00, NULL, 1),
    -- DetoxJuice – gói bao
    -- Order 2 (guest2): ChickenSoup+DetoxJuice đều A-la-carte → phát sinh 415K
    (2, 2, 1, 320000.00, N'Không bỏ bột ngọt', 0),
    -- ChickenSoup
    (2, 3, 1, 95000.00, NULL, 0);
-- DetoxJuice

-- 4.19 Insert Invoices
-- ============================================================
-- Booking 1 (guest1 – Gói Detox):
--   room  = 12,500,000 (base_price gói)
--   spa   =          0 (tất cả included in package)
--   food  =    320,000 (chỉ ChickenSoup tính phí)
--   tax   =  1,282,000 (10% × 12,820,000)
--   final = 14,102,000
--   cọc   =  3,750,000
--   due   = 10,352,000  → CHECK: 14,102,000 - 3,750,000 = 10,352,000 ✓
-- ============================================================
-- Booking 2 (guest2 – A-la-carte):
--   room  =  9,000,000 (Villa 4.5M × 2 đêm)
--   spa   =  1,500,000 (Spinal Adjustment, tính phí)
--   food  =    415,000 (Soup 320K + Juice 95K, tính phí)
--   tax   =  1,091,500 (10% × 10,915,000)
--   final = 12,006,500
--   cọc   =  2,700,000
--   due   =  9,306,500  → CHECK: 12,006,500 - 2,700,000 = 9,306,500 ✓
-- ============================================================
INSERT INTO dbo.invoice
    (user_id, room_booking_id, room_subtotal, spa_subtotal, food_subtotal, tax_and_fees, final_amount, deposit_amount, amount_due, status, vnpay_tran_id, payment_time)
VALUES
    (5, 1, 12500000.00, 0.00, 320000.00, 1282000.00, 14102000.00, 3750000.00, 10352000.00, 'UNPAID', NULL, NULL),
    (6, 2, 9000000.00, 1500000.00, 415000.00, 1091500.00, 12006500.00, 2700000.00, 9306500.00, 'UNPAID', NULL, NULL);
-- [NEW] Thêm invoice cho booking 2

-- 4.20 Insert Blogs
INSERT INTO dbo.blog
    (author_id, title, content, status)
VALUES
    (1, N'Lợi ích trị liệu của việc tắm lá thuốc Dao Đỏ',
        N'Tắm lá thuốc người Dao Đỏ là một nét văn hóa y học bản địa đặc sắc, giúp lưu thông tuần hoàn máu, hỗ trợ điều trị đau nhức xương khớp và hồi phục sức khỏe nhanh chóng...',
        'PUBLISHED');

-- 4.21 Insert Cart Items (polymorphic – mỗi row chỉ được có 1 loại item)
INSERT INTO dbo.cart_item
    (user_id, room_type_id, spa_id, food_id, quantity)
VALUES
    (5, 2, NULL, NULL, 1),
    -- guest1 thêm Vip Villa vào giỏ
    (5, NULL, 1, NULL, 1),
    -- guest1 thêm Volcanic Massage vào giỏ
    (5, NULL, NULL, 2, 2);
-- guest1 thêm 2 phần Ginseng Chicken Soup vào giỏ

-- 4.22 Insert Feedback
INSERT INTO dbo.feedback
    (user_id, room_booking_id, rating, comment, is_toxic)
VALUES
    (5, 1, 5, N'Dịch vụ nghỉ dưỡng trị liệu tuyệt vời! Đội ngũ nhân viên y tế chu đáo, thực đơn sạch sẽ và chuyên sâu.', 0);

-- =========================================================================
-- END OF DATA INSERTION SCRIPT
-- =========================================================================
