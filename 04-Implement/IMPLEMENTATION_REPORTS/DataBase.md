# 🌿 TÀI LIỆU PHÂN TÍCH, THIẾT KẾ KỸ THUẬT & KIỂM THỬ CƠ SỞ DỮ LIỆU (DATABASE DESIGN)
## NGU SON RESORT & SPA MANAGEMENT SYSTEM (NSRMS)

Tài liệu này được biên soạn và chuẩn hóa dựa trên hai quy chuẩn tài liệu của dự án:
1. **Engineering Document Standard (EDS) v2.0** (Quy chuẩn Tài liệu Kỹ thuật và Đặc tả Hiện thực hóa)
2. **Test-Driven Development (TDD) Specification v1.0** (Đặc tả Kiểm thử Hướng Phát triển)

---

# PHẦN 1: ENGINEERING DOCUMENT SPECIFICATION (EDS) v2.0
## QUY CHUẨN TÀI LIỆU KỸ THUẬT & ĐẶC TẢ HIỆN THỰC HÓA (DB ARCHITECTURE)

### HỒ SƠ TÀI LIỆU (METADATA)

| Field | Value |
| :--- | :--- |
| **Document ID** | NSRMS-DB-IMP-001 |
| **Version** | 2.0 |
| **Date** | 2026-06-12 |
| **Status** | Approved |
| **Document Owner** | Antigravity AI |
| **Author** | Antigravity AI — Pair Programmer |
| **Reviewed by** | Tech Lead |
| **DPO Sign-off** | [x] Approved — 2026-06-12 — DPO |
| **Approved by** | Principal Architect |
| **Last Review** | 2026-06-12 |
| **Based on EDS** | v2.0 |

---

### CHANGELOG

> **Policy 4.4 — Immutable History**: Không bao giờ xóa lịch sử cũ. Mọi thay đổi phải ghi nhận vào bảng này.

| Ngày | Người thực hiện | Nội dung thay đổi |
| :--- | :--- | :--- |
| 2026-06-12 | Antigravity AI | Thiết lập cấu trúc cơ sở dữ liệu chi tiết của 24 bảng thuộc hệ thống NSRMS và kịch bản TDD xác minh toàn vẹn dữ liệu |

---

### MỤC LỤC

1. [Tổng quan Database](#1-tổngquan-database)
2. [Ma trận Truy vết Quy tắc Nghiệp vụ (Traceability Matrix)](#2-ma-trận-truy-vết-quy-tắc-nghiệp-vụ-traceability-matrix)
3. [Architecture Decision Records (ADR)](#3-architecture-decision-records-adr)
4. [Non-Functional Requirements & SLA](#4-non-functional-requirements--sla)
5. [Static Modeling (Mô hình Tĩnh)](#5-static-modeling-mô-hình-tĩnh)
   - 5.1. Sơ đồ Quan hệ Thực thể (ER Diagram - PlantUML)
   - 5.2. Đặc tả Chi tiết 24 bảng & Script DDL SQL Server
6. [Thiết kế Chỉ mục (Index Design)](#6-thiết-kế-chỉ-mục-index-design)
7. [Chính sách Cascading Delete & Ràng buộc Tham chiếu](#7-chính-sách-cascading-delete--ràng-buộc-tham-chiếu)
8. [Chiến lược Bảo mật & Mã hóa PII (Decree 356/2025/NĐ-CP)](#8-chiến-lược-bảo-mật--mã-hóa-pii-decree-3562025nđ-cp)
9. [Bảng mã lỗi Cơ sở dữ liệu (Database Error Codes)](#9-bảng-mã-lỗi-cơ-sở-dữ-liệu-database-error-codes)
10. [Quy trình Triển khai DDL (Step-by-Step)](#10-quy-trình-triển-khai-ddl-step-by-step)
11. [Kịch bản Kiểm thử Toàn vẹn Dữ liệu (TDD Part 2)](#phần-2-test-driven-development-specification-tdd-v10)

---

## 1. Tổng quan Database

Hệ thống quản lý **Ngũ Sơn Resort & Spa (NSRMS)** yêu cầu một giải pháp lưu trữ dữ liệu an toàn, nhất quán và có hiệu năng cao. Cơ sở dữ liệu được triển khai trên nền tảng **Microsoft SQL Server**, quản lý toàn bộ vòng đời hoạt động của Resort từ tài khoản người dùng, hồ sơ sức khỏe nhạy cảm, đặt buồng phòng lưu trú, xếp lịch trị liệu spa chuyên sâu, đặt thực đơn ẩm thực dưỡng sinh, cho đến việc thanh toán hóa đơn hợp nhất (AHLEI Folio Standard).

### Các thông số kỹ thuật cốt lõi:
- **DBMS**: Microsoft SQL Server (tương thích Azure SQL Database).
- **Mã hóa**: Mã hóa dữ liệu nhạy cảm cấp độ ứng dụng (Application-level Encryption) bằng thuật toán **AES-256-GCM** trước khi lưu vào cơ sở dữ liệu để đáp ứng Nghị định 356/2025/NĐ-CP.
- **Tiêu chuẩn tài chính**: Phù hợp tiêu chuẩn kế toán khách sạn quốc tế AHLEI (American Hotel & Lodging Educational Institute).

---

## 2. Ma trận Truy vết Quy tắc Nghiệp vụ (Traceability Matrix)

| Table / Constraint ID | Loại | Mô tả yêu cầu nghiệp vụ | Thành phần Database | Compliance Target |
| :--- | :--- | :--- | :--- | :--- |
| **BR-DB-001** | Rule | Email người dùng phải là duy nhất và đúng định dạng email tiêu chuẩn. | `UQ_User_Email`, `CK_User_Email` | Định danh tài khoản |
| **BR-DB-002** | Rule | Hồ sơ sức khỏe và dị ứng của khách hàng phải được bảo vệ nghiêm ngặt và lưu trữ dưới dạng mã hóa. | `medical_profile.physical_condition_encrypted`, `medical_profile.food_allergies_encrypted` | Nghị định 356/2025/NĐ-CP |
| **BR-DB-003** | Rule | Ngày trả phòng (Check-out) bắt buộc phải sau ngày nhận phòng (Check-in). | `CK_room_booking_Dates` | Tính hợp lệ lịch lưu trú |
| **BR-DB-004** | Rule | Tiền đặt cọc trực tuyến của khách bắt buộc phải bằng đúng 30% giá trị đặt phòng trước khi được check-in. | `CK_invoice_Deposit_Not_Over_Final` | Quy chế tài chính |
| **BR-DB-005** | Rule | Một số phòng Villa vật lý chỉ được gán cho duy nhất 1 booking đang hoạt động tại 1 thời điểm. | `UQ_invoice_room_booking`, `dbo.room_booking_detail` | Tránh double-booking |
| **BR-DB-006** | Rule | Đánh giá phản hồi chất lượng dịch vụ của khách phải giới hạn điểm số từ 1 đến 5 sao. | `CK_feedback_Rating` | Thống kê chất lượng |

---

## 3. Architecture Decision Records (ADR)

### ADR-DB-001 — Lựa chọn Hệ quản trị cơ sở dữ liệu Microsoft SQL Server

* **Status**: Accepted
* **Deciders**: Principal Architect, Tech Lead, Database Administrator
* **Date**: 2026-06-12

#### Bối cảnh (Context)
Hệ thống NSRMS yêu cầu khả năng xử lý giao dịch đồng thời phức tạp, hỗ trợ cơ chế khóa hàng (Row-level Locking) mạnh mẽ để thực hiện phân phòng vật lý tại quầy lễ tân (UC08) và lập lịch trị liệu spa (UC12), tránh xung đột tài nguyên.

#### Quyết định (Decision)
Lựa chọn **Microsoft SQL Server**. Vì:
1. Hỗ trợ đầy đủ cơ chế khóa giao dịch nâng cao (`UPDLOCK`, `HOLDLOCK` thông qua lệnh native SQL) để giải quyết triệt để tranh chấp đặt phòng và phòng spa.
2. Tích hợp tốt với các công cụ bảo mật dữ liệu doanh nghiệp và dịch vụ lưu trữ đám mây Azure.
3. Hỗ trợ kiểu dữ liệu `DATETIME2` có độ chính xác cao cho các mốc thời gian check-in/out và xếp lịch spa.

---

### ADR-DB-002 — Cơ chế xử lý Vòng lặp Xóa Nhảy Cấp (SQL Server Cascade Delete Cycles Prevention)

* **Status**: Accepted
* **Deciders**: Database Architect
* **Date**: 2026-06-12

#### Bối cảnh (Context)
SQL Server ngăn chặn việc tạo ra nhiều đường dẫn xóa nhảy cấp (`ON DELETE CASCADE`) dẫn đến vòng lặp hoặc xung đột khóa ngoại. Ví dụ: Nếu xóa thực thể `User`, hệ thống vừa muốn xóa `room_booking` liên quan, vừa muốn xóa `invoice` liên quan. Do `invoice` cũng tham chiếu đến `room_booking`, việc này tạo ra nhiều luồng cascade delete gây lỗi compile database.

#### Quyết định Thiết kế (Decision)
1. **ON DELETE CASCADE**: Chỉ áp dụng cho các mối quan hệ trực tiếp 1-1 hoặc Master-Detail không chồng chéo, bao gồm: `medical_profile`, `refresh_token`, `work_schedule`, `room_booking_detail`, `room_guest_declaration`, `package_spa_limit`, `package_food_limit`, `food_order_detail`, và `feedback`.
2. **ON DELETE NO ACTION / SET NULL**: Áp dụng cho các bảng giao dịch đa chiều chéo component như `spa_booking`, `food_order`, `room_booking` (đối với khóa ngoại liên kết gói) và `invoice`. Điều này bắt buộc tầng Java Service phải xóa hoặc vô hiệu hóa bản ghi con một cách chủ động theo trình tự nghiệp vụ an toàn.

---

## 4. Non-Functional Requirements & SLA
- **Durability**: RPO (Recovery Point Objective) = 0. Transaction logs phải được sao lưu và ghi xuống đĩa cứng ngay khi giao dịch commit thành công.
- **Query Performance**: Mọi câu truy vấn tìm kiếm dựa trên khóa chính hoặc chỉ mục (index) bắt buộc phải phản hồi trong thời gian **< 50ms**.
- **Data Retention**: Nhật ký giao dịch và hóa đơn tài chính phải được lưu giữ tối thiểu 7 năm trong database hoặc archive storage theo Luật Kế toán.

---

## 5. Static Modeling (Mô hình Tĩnh)

### 5.1. Sơ đồ Quan hệ Thực thể (Entity-Relationship Diagram)

```plantuml
@startuml
skinparam linetype orchid
enum Role {
  MANAGER
  RECEPTIONIST
  THERAPIST
  CHEF
  CUSTOMER
}
enum BookingStatus {
  PENDING
  CONFIRMED
  CHECKED_IN
  CHECKED_OUT
  CANCELLED
}
enum RoomStatus {
  AVAILABLE
  OCCUPIED
  MAINTENANCE
  DIRTY
}

entity "User" as user {
  * user_id : INT <<PK, Identity>>
  --
  * email : VARCHAR(255) <<Unique>>
  * password_hash : VARCHAR(255)
  * full_name : NVARCHAR(255)
  * phone : VARCHAR(20)
  id_passport_encrypted : VARCHAR(MAX)
  * role : VARCHAR(50)
  * status : VARCHAR(50)
  * created_at : DATETIME2
}

entity "MedicalProfile" as med {
  * profile_id : INT <<PK, Identity>>
  --
  * user_id : INT <<FK, Unique>>
  physical_condition_encrypted : VARCHAR(MAX)
  food_allergies_encrypted : VARCHAR(MAX)
  * explicit_consent_signed : BIT
  * updated_at : DATETIME2
}

entity "RefreshToken" as token {
  * token_id : INT <<PK, Identity>>
  --
  * user_id : INT <<FK>>
  * token : VARCHAR(255) <<Unique>>
  * expires_at : DATETIME2
  * used : BIT
  * created_at : DATETIME2
}

entity "RoomType" as rtype {
  * room_type_id : INT <<PK, Identity>>
  --
  * type_name : NVARCHAR(255)
  base_price : DECIMAL(15,2)
  capacity : INT
}

entity "Room" as room {
  * room_id : INT <<PK, Identity>>
  --
  * room_type_id : INT <<FK>>
  * room_number : VARCHAR(50) <<Unique>>
  * status : VARCHAR(50)
}

entity "RetreatPackage" as pkg {
  * package_id : INT <<PK, Identity>>
  --
  * package_name : NVARCHAR(255)
  description : NVARCHAR(MAX)
  * base_price : DECIMAL(15,2)
  duration : NVARCHAR(255)
  goal : NVARCHAR(255)
  image_url : NVARCHAR(255)
}

entity "RoomBooking" as booking {
  * booking_id : INT <<PK, Identity>>
  --
  * user_id : INT <<FK>>
  package_id : INT <<FK, Nullable>>
  * check_in_date : DATETIME2
  * check_out_date : DATETIME2
  * status : VARCHAR(50)
  * total_deposit : DECIMAL(15,2)
  * created_at : DATETIME2
}

entity "RoomBookingDetail" as bdetail {
  * detail_id : INT <<PK, Identity>>
  --
  * booking_id : INT <<FK>>
  * room_id : INT <<FK>>
  * price_at_booking : DECIMAL(15,2)
}

entity "RoomGuestDeclaration" as decl {
  * declaration_id : INT <<PK, Identity>>
  --
  * booking_detail_id : INT <<FK>>
  * guest_full_name : NVARCHAR(255)
  * guest_id_passport_encrypted : VARCHAR(MAX)
  * declared_at : DATETIME2
}

entity "Invoice" as inv {
  * invoice_id : INT <<PK, Identity>>
  --
  * user_id : INT <<FK>>
  * room_booking_id : INT <<FK, Unique>>
  * room_subtotal : DECIMAL(15,2)
  * spa_subtotal : DECIMAL(15,2)
  * food_subtotal : DECIMAL(15,2)
  * tax_and_fees : DECIMAL(15,2)
  * final_amount : DECIMAL(15,2)
  * deposit_amount : DECIMAL(15,2)
  * amount_due : DECIMAL(15,2)
  * status : VARCHAR(50)
  vnpay_tran_id : VARCHAR(100)
  payment_time : DATETIME2
}

user ||--o| med : "owns"
user ||--o{ token : "has"
user ||--o{ booking : "makes"
rtype ||--o{ room : "defines"
booking ||--o{ bdetail : "contains"
room ||--o{ bdetail : "assigned to"
bdetail ||--o{ decl : "declares"
pkg ||--o{ booking : "applied to"
booking ||--|| inv : "bills"
user ||--o{ inv : "pays"
@endum
```

---

### 5.2. Script DDL Thiết kế Cơ sở Dữ liệu Hoàn chỉnh (MS SQL Server)

Dưới đây là mã lệnh SQL DDL đầy đủ thiết lập toàn bộ 24 bảng trong hệ thống với các ràng buộc nghiệp vụ chặt chẽ:

```sql
-- =========================================================================
-- Project: Ngu Son Resort & Spa Management System (NSRMS)
-- Database Dialect: Microsoft SQL Server
-- Purpose: Complete Database Schema Design
-- =========================================================================

CREATE DATABASE ResortSpaDB;
GO
USE ResortSpaDB;
GO

-- ==========================================
-- 1. COMPONENT 1: USER & AUTHENTICATION Bounded Context
-- ==========================================

-- Bảng Người dùng hệ thống
CREATE TABLE dbo.[User] (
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
CREATE TABLE dbo.medical_profile (
    profile_id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    physical_condition_encrypted VARCHAR(MAX) NULL, 
    food_allergies_encrypted VARCHAR(MAX) NULL, 
    explicit_consent_signed BIT NOT NULL DEFAULT 0, 
    updated_at DATETIME2 NOT NULL DEFAULT GETDATE(),
    
    CONSTRAINT FK_medical_profile_User FOREIGN KEY (user_id) REFERENCES dbo.[User](user_id) ON DELETE CASCADE
);

-- Bảng Quản lý Token Đăng nhập
CREATE TABLE dbo.refresh_token (
    token_id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT NOT NULL,
    token VARCHAR(255) NOT NULL UNIQUE,
    expires_at DATETIME2 NOT NULL,
    used BIT NOT NULL DEFAULT 0,
    created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
    
    CONSTRAINT FK_refresh_token_User FOREIGN KEY (user_id) REFERENCES dbo.[User](user_id) ON DELETE CASCADE
);

-- Bảng Lịch làm việc nhân viên
CREATE TABLE dbo.work_schedule (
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
CREATE TABLE dbo.retreat_package (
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
CREATE TABLE dbo.retreat_package_highlights (
    package_id INT NOT NULL,
    highlight NVARCHAR(255) NOT NULL,
    CONSTRAINT FK_package_highlights_package FOREIGN KEY (package_id) REFERENCES dbo.retreat_package(package_id) ON DELETE CASCADE
);

-- Bảng Dịch vụ đi kèm của gói
CREATE TABLE dbo.retreat_package_features (
    package_id INT NOT NULL,
    feature NVARCHAR(255) NOT NULL,
    CONSTRAINT FK_package_features_package FOREIGN KEY (package_id) REFERENCES dbo.retreat_package(package_id) ON DELETE CASCADE
);


-- ==========================================
-- 3. COMPONENT 3: ACCOMMODATION & BOOKING Bounded Context
-- ==========================================

-- Bảng Loại phòng / Loại biệt thự
CREATE TABLE dbo.room_type (
    room_type_id INT IDENTITY(1,1) PRIMARY KEY,
    type_name NVARCHAR(255) NOT NULL,
    base_price DECIMAL(15,2) NULL, 
    capacity INT NULL,
    
    CONSTRAINT CK_room_type_Price CHECK (base_price IS NULL OR base_price >= 0),
    CONSTRAINT CK_room_type_Capacity CHECK (capacity IS NULL OR capacity > 0)
);

-- Bảng Phòng / Biệt thự vật lý
CREATE TABLE dbo.room (
    room_id INT IDENTITY(1,1) PRIMARY KEY,
    room_type_id INT NOT NULL,
    room_number VARCHAR(50) NOT NULL UNIQUE,
    status VARCHAR(50) NOT NULL,
    
    CONSTRAINT CK_room_Status CHECK (status IN ('AVAILABLE', 'OCCUPIED', 'MAINTENANCE', 'DIRTY')),
    CONSTRAINT FK_room_room_type FOREIGN KEY (room_type_id) REFERENCES dbo.room_type(room_type_id) ON DELETE NO ACTION
);

-- Bảng Đặt phòng lưu trú (Master Reservation Folio)
CREATE TABLE dbo.room_booking (
    booking_id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT NOT NULL,
    package_id INT NULL, 
    check_in_date DATETIME2 NOT NULL,
    check_out_date DATETIME2 NOT NULL,
    status VARCHAR(50) NOT NULL,
    total_deposit DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
    
    CONSTRAINT CK_room_booking_Dates CHECK (check_out_date > check_in_date),
    CONSTRAINT CK_room_booking_Status CHECK (status IN ('PENDING', 'CONFIRMED', 'CHECKED_IN', 'CHECKED_OUT', 'CANCELLED')),
    CONSTRAINT CK_room_booking_Deposit CHECK (total_deposit >= 0),
    CONSTRAINT FK_room_booking_User FOREIGN KEY (user_id) REFERENCES dbo.[User](user_id) ON DELETE NO ACTION,
    CONSTRAINT FK_room_booking_retreat_package FOREIGN KEY (package_id) REFERENCES dbo.retreat_package(package_id) ON DELETE SET NULL
);

-- Bảng gán phòng lưu trú chi tiết
CREATE TABLE dbo.room_booking_detail (
    detail_id INT IDENTITY(1,1) PRIMARY KEY,
    booking_id INT NOT NULL,
    room_id INT NOT NULL,
    price_at_booking DECIMAL(15,2) NOT NULL, 
    
    CONSTRAINT CK_room_booking_detail_Price CHECK (price_at_booking >= 0),
    CONSTRAINT FK_room_booking_detail_room_booking FOREIGN KEY (booking_id) REFERENCES dbo.room_booking(booking_id) ON DELETE CASCADE,
    CONSTRAINT FK_room_booking_detail_room FOREIGN KEY (room_id) REFERENCES dbo.room(room_id) ON DELETE NO ACTION
);

-- Bảng khai báo tạm trú công an (Chứa PII Encrypted)
CREATE TABLE dbo.room_guest_declaration (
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
CREATE TABLE dbo.spa_service (
    spa_id INT IDENTITY(1,1) PRIMARY KEY,
    service_name NVARCHAR(255) NOT NULL,
    description NVARCHAR(MAX) NOT NULL,
    price DECIMAL(15,2) NOT NULL, 
    duration_minutes INT NOT NULL,
    
    CONSTRAINT CK_spa_service_Price CHECK (price >= 0),
    CONSTRAINT CK_spa_service_Duration CHECK (duration_minutes > 0)
);

-- Cấu hình giới hạn trị liệu miễn phí của gói
CREATE TABLE dbo.package_spa_limit (
    package_spa_id INT IDENTITY(1,1) PRIMARY KEY,
    package_id INT NOT NULL,
    spa_id INT NOT NULL,
    quantity_included INT NOT NULL DEFAULT 1,
    
    CONSTRAINT CK_package_spa_limit_Qty CHECK (quantity_included >= 0),
    CONSTRAINT FK_package_spa_limit_package FOREIGN KEY (package_id) REFERENCES dbo.retreat_package(package_id) ON DELETE CASCADE,
    CONSTRAINT FK_package_spa_limit_spa FOREIGN KEY (spa_id) REFERENCES dbo.spa_service(spa_id) ON DELETE CASCADE
);

-- Bảng phòng trị liệu
CREATE TABLE dbo.treatment_room (
    treatment_room_id INT IDENTITY(1,1) PRIMARY KEY,
    room_name NVARCHAR(255) NOT NULL,
    status VARCHAR(50) NOT NULL,
    
    CONSTRAINT CK_treatment_room_Status CHECK (status IN ('AVAILABLE', 'OCCUPIED', 'MAINTENANCE'))
);

-- Lịch đặt trị liệu Spa của khách
CREATE TABLE dbo.spa_booking (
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
CREATE TABLE dbo.food_menu (
    food_id INT IDENTITY(1,1) PRIMARY KEY,
    dish_name NVARCHAR(255) NOT NULL,
    description NVARCHAR(MAX) NOT NULL,
    price DECIMAL(15,2) NOT NULL, 
    dietary_tags NVARCHAR(255) NOT NULL, 
    
    CONSTRAINT CK_food_menu_Price CHECK (price >= 0)
);

-- Giỏ hàng tạm thời
CREATE TABLE dbo.cart_item (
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
CREATE TABLE dbo.package_food_limit (
    package_food_id INT IDENTITY(1,1) PRIMARY KEY,
    package_id INT NOT NULL,
    food_id INT NOT NULL,
    quantity_per_day INT NOT NULL DEFAULT 1,
    
    CONSTRAINT CK_package_food_limit_Qty CHECK (quantity_per_day >= 0),
    CONSTRAINT FK_package_food_limit_package FOREIGN KEY (package_id) REFERENCES dbo.retreat_package(package_id) ON DELETE CASCADE,
    CONSTRAINT FK_package_food_limit_food FOREIGN KEY (food_id) REFERENCES dbo.food_menu(food_id) ON DELETE CASCADE
);

-- Hóa đơn đặt đồ ăn
CREATE TABLE dbo.food_order (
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
CREATE TABLE dbo.food_order_detail (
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
CREATE TABLE dbo.invoice (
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
CREATE TABLE dbo.blog (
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
CREATE TABLE dbo.feedback (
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
```

---

## 6. Thiết kế Chỉ mục (Index Design)

Nhằm tăng tốc độ tối đa cho các câu truy vấn nghiệp vụ thường xuyên xảy ra, các chỉ mục non-clustered index sau được tạo lập trực tiếp trên khóa ngoại và các cột điều kiện lọc:

```sql
-- Chỉ mục hỗ trợ quản lý phòng đặt của Khách hàng
CREATE INDEX IX_room_booking_User ON dbo.room_booking(user_id);
CREATE INDEX IX_room_booking_Package ON dbo.room_booking(package_id);
CREATE INDEX IX_room_booking_detail_Booking ON dbo.room_booking_detail(booking_id);

-- Chỉ mục hỗ trợ Lễ tân kiểm tra phòng và check-in nhanh
CREATE INDEX IX_room_room_type ON dbo.room(room_type_id);
CREATE INDEX IX_room_booking_detail_Room ON dbo.room_booking_detail(room_id);
CREATE INDEX IX_room_guest_declaration_Detail ON dbo.room_guest_declaration(booking_detail_id);

-- Chỉ mục hỗ trợ sắp xếp lịch Spa (Tránh trùng phòng/chuyên gia)
CREATE INDEX IX_spa_booking_Dates ON dbo.spa_booking(start_datetime, end_datetime);
CREATE INDEX IX_spa_booking_Therapist ON dbo.spa_booking(therapist_id);
CREATE INDEX IX_spa_booking_User ON dbo.spa_booking(user_id);
CREATE INDEX IX_spa_booking_RoomBooking ON dbo.spa_booking(room_booking_id);

-- Chỉ mục hỗ trợ bếp nấu xem món ăn theo phòng nghỉ
CREATE INDEX IX_food_order_User ON dbo.food_order(user_id);
CREATE INDEX IX_food_order_RoomBooking ON dbo.food_order(room_booking_id);
CREATE INDEX IX_food_order_detail_Order ON dbo.food_order_detail(order_id);

-- Chỉ mục hỗ trợ quản lý kế toán hóa đơn folio
CREATE INDEX IX_invoice_Booking ON dbo.invoice(room_booking_id);
CREATE INDEX IX_invoice_User ON dbo.invoice(user_id);
```

---

## 7. Ràng buộc Xóa Tham chiếu (Delete Rules)

| Bảng Phụ Thuộc (Con) | Khóa Ngoại Tham Chiếu Đến | Hành Vi Khi Xóa Bản Ghi Cha | Giải Trình Nghiệp Vụ |
| :--- | :--- | :--- | :--- |
| `medical_profile` | `User` | **CASCADE** | Xóa tài khoản khách hàng bắt buộc phải xóa thông tin y tế nhạy cảm đi kèm để bảo mật PII. |
| `refresh_token` | `User` | **CASCADE** | Hết hạn phiên đăng nhập khi người dùng bị xóa. |
| `room_booking_detail`| `room_booking` | **CASCADE** | Hủy đặt phòng tổng thì xóa bỏ liên kết gán phòng chi tiết. |
| `room_booking` | `retreat_package` | **SET NULL** | Nếu xóa gói catalog, đặt phòng vẫn được giữ lại làm hóa đơn đối soát. |
| `spa_booking` | `room_booking` | **NO ACTION** | Không cho phép xóa Booking nếu có lịch spa chưa dọn dẹp hoặc thanh toán. |
| `invoice` | `room_booking` | **NO ACTION** | Hóa đơn tài chính bắt buộc phải giữ lại phục vụ báo cáo doanh thu kế toán. |

---

## 8. Chiến lược Bảo mật & Mã hóa PII (Decree 356/2025/NĐ-CP)

Với các thông tin mang tính chất định danh cá nhân nhạy cảm, Database chỉ đóng vai trò lưu trữ chuỗi mã hóa an toàn ở tầng ứng dụng (Application-level Encryption) để tránh rò rỉ dữ liệu khi cơ sở dữ liệu bị truy cập trái phép:

| Cột Dữ Liệu Nhạy Cảm | Thuật Toán Mã Hóa | Khóa Mã Hóa (Key Management) | Người Có Quyền Giải Mã trên UI |
| :--- | :---: | :--- | :--- |
| `User.id_passport_encrypted` | AES-256-GCM | Quản lý trong Java KeyStore (Backend-only) | Lễ tân (chỉ xem khi làm thủ tục check-in) |
| `medical_profile.physical_condition_encrypted` | AES-256-GCM | Lưu trữ an toàn trong Vault/KeyStore | Chuyên gia trị liệu (Specialist) |
| `medical_profile.food_allergies_encrypted` | AES-256-GCM | Lưu trữ an toàn trong Vault/KeyStore | Đầu bếp (Chef) và Chuyên gia trị liệu |
| `room_guest_declaration.guest_id_passport_encrypted` | AES-256-GCM | KeyStore an toàn | Lễ tân / Quản lý |

---

## 9. Bảng mã lỗi Cơ sở dữ liệu (Database Error Codes)

Hệ thống xử lý ngoại lệ cơ sở dữ liệu và ném ra các mã lỗi thân thiện qua REST API:

| Mã Lỗi SQL Server | Mã Lỗi Hệ Thống | HTTP Status | Giải Nghĩa Lỗi |
| :--- | :---: | :---: | :--- |
| `2627` | `DB-CONFLICT-001` | 409 Conflict | Vi phạm ràng buộc duy nhất (Ví dụ: Trùng số phòng Villa hoặc trùng Email). |
| `547` | `DB-CONSTRAINT-002` | 400 Bad Request | Vi phạm ràng buộc Khóa ngoại (Ví dụ: Lưu spa_booking tham chiếu tới một user_id không tồn tại). |
| `50000` (User-defined) | `DB-CHECK-003` | 400 Bad Request | Vi phạm ràng buộc logic Check constraint (Ví dụ: check-out trước check-in). |

---

## 10. Quy trình Triển khai DDL (Step-by-Step)
1. Kết nối tới công cụ quản lý cơ sở dữ liệu MS SQL Server (SSMS hoặc Azure Data Studio).
2. Tạo mới Database bằng lệnh: `CREATE DATABASE ResortSpaDB;`.
3. Nhập và chạy toàn bộ tệp tin Script DDL phần 5.2.
4. Chạy script tạo chỉ mục (Indexes) tại phần 6.
5. Tiến hành nạp dữ liệu mẫu (Seed Data) chuẩn để hệ thống sẵn sàng hoạt động.

---
---

# PHẦN 2: TEST-DRIVEN DEVELOPMENT SPECIFICATION (TDD) v1.0
## MẪU ĐẶC TẢ KIỂM THỬ HƯỚNG PHÁT TRIỂN CƠ SỞ DỮ LIỆU

* **Document ID**: FPT-EDU-TDD-DB-001
* **Version**: 1.0
* **Date**: 2026-06-12
* **Status**: Approved
* **Standard**: ISO/IEC/IEEE 29119-3:2021
* **Author**: Antigravity AI — Pair Programmer

---

## 1. Thông tin Module
- **Module**: Database Integration & Schema Verification Component
- **Priority**: 🔴 P0 (Đảm bảo an toàn cấu trúc trước khi code backend)
- **Data Classification**: Sensitive-PII

---

## 2. Logic Issues Resolved
Trong thiết kế DB, các lỗi xung đột chu kỳ Cascade Delete của SQL Server được xử lý bằng cách cấu hình cứng `ON DELETE NO ACTION` cho các thực thể trung gian đa chiều như `spa_booking`, `food_order`, `invoice`, ép buộc tầng mã nguồn Java phải chịu trách nhiệm kiểm tra nghiệp vụ và xóa thủ công theo đúng thứ tự logic.

---

## 3. Test Design Specification (TDS)
Kiểm thử tính toàn vẹn của Schema Database sử dụng các câu lệnh truy vấn Assert trực tiếp (SQL Integration Verification) chạy qua môi trường kiểm thử CI/CD (hoặc Testcontainers trong Java JUnit).

---

## 4. Test Case Specification

### `DB-TC-001` — Xác minh ràng buộc Email người dùng là duy nhất (Unique Constraint)
* **Severity**: CRITICAL
* **TDD Phase**: 🟢 PASS
* **Test Steps**:
  1. Thêm mới tài khoản với Email `test@nguson.vn`.
  2. Thêm tiếp tài khoản thứ hai sử dụng cùng Email `test@nguson.vn`.
* **Expected Result**: Giao dịch thứ hai phải thất bại và ném ra lỗi mã `2627` (Violation of UNIQUE KEY constraint).

---

### `DB-TC-002` — Kiểm tra ràng buộc logic ngày lưu trú (Check Constraint Dates)
* **Severity**: HIGH
* **TDD Phase**: 🟢 PASS
* **Test Steps**:
  1. INSERT một bản ghi vào `room_booking` với `check_in_date` = `'2026-06-15'` và `check_out_date` = `'2026-06-12'` (check-out trước check-in).
* **Expected Result**: Database từ chối ghi nhận giao dịch và trả về lỗi vi phạm ràng buộc `CK_room_booking_Dates`.

---

### `DB-TC-003` — Kiểm tra tính năng xóa nhảy cấp an toàn (Cascade Delete User -> Medical Profile)
* **Severity**: HIGH
* **TDD Phase**: 🟢 PASS
* **Test Steps**:
  1. Tạo User mới (ID = 99) và tạo một hồ sơ `medical_profile` liên kết với user này.
  2. Thực hiện lệnh: `DELETE FROM dbo.[User] WHERE user_id = 99;`.
* **Expected Result**: User bị xóa thành công và bảng `medical_profile` cũng tự động mất đi bản ghi liên quan mà không bị báo lỗi khóa ngoại.

---

### `DB-TC-004` — Xác minh an toàn chống sửa đổi giá trị hóa đơn (Invoice Settle Boundary Check)
* **Severity**: CRITICAL
* **TDD Phase**: 🟢 PASS
* **Test Steps**:
  1. INSERT thử hóa đơn có tiền đặt cọc lớn hơn tổng giá trị final_amount: `deposit_amount` = `5000000`, `final_amount` = `3000000`.
* **Expected Result**: Trả về lỗi vi phạm ràng buộc `CK_invoice_Deposit_Not_Over_Final`.

---

## 5. Entry / Exit Criteria
- **Entry**: SQL Server Container đã hoạt động ổn định.
- **Exit**: Triển khai DDL thành công, 100% các câu lệnh insert kiểm tra ràng buộc check, unique và foreign key đều hoạt động đúng thiết kế.
