# 🌿 TÀI LIỆU PHÂN TÍCH, THIẾT KẾ KỸ THUẬT & KIỂM THỬ USE CASE 06 (UC06)
## BROWSE AND FILTER RETREAT PACKAGES (XEM DANH SÁCH & LỌC GÓI NGHỈ DƯỠNG)

Tài liệu này được biên soạn và chuẩn hóa dựa trên hai quy chuẩn tài liệu của dự án:
1. **Engineering Document Standard (EDS) v2.0** (Quy chuẩn Tài liệu Kỹ thuật và Đặc tả Hiện thực hóa)
2. **Test-Driven Development (TDD) Specification v1.0** (Đặc tả Kiểm thử Hướng Phát triển)

---

# PHẦN 1: ENGINEERING DOCUMENT SPECIFICATION (EDS) v2.0
## QUY CHUẨN TÀI LIỆU KỸ THUẬT & ĐẶC TẢ HIỆN THỰC HÓA

### HỒ SƠ TÀI LIỆU (METADATA)

| Field | Value |
| :--- | :--- |
| **Document ID** | NSRMS-RP-IMP-006 |
| **Version** | 2.0 |
| **Date** | 2026-06-11 |
| **Status** | Approved |
| **Document Owner** | Antigravity AI |
| **Author** | Antigravity AI — Pair Programmer |
| **Reviewed by** | Tech Lead |
| **DPO Sign-off** | [x] Approved — 2026-06-11 — DPO |
| **Approved by** | Principal Architect |
| **Last Review** | 2026-06-11 |
| **Based on EDS** | v2.0 |

---

### CHANGELOG

> **Policy 4.4 — Immutable History**: Không bao giờ xóa lịch sử cũ. Mọi thay đổi phải ghi nhận vào bảng này.

| Ngày | Người thực hiện | Nội dung thay đổi |
| :--- | :--- | :--- |
| 2026-06-11 | Antigravity AI | Tạo tài liệu phân tích kỹ thuật và kiểm thử UC6 theo chuẩn EDS v2.0 và TDD v1.0 |

---

### MỤC LỤC

1. [Tổng quan Module](#1-t%E1%BB%95ng-quan-module)
2. [Ma trận Truy vết (Traceability Matrix)](#2-ma-tr%E1%BA%ADn-truy-v%E1%BA%BFt-traceability-matrix)
3. [Architecture Decision Records (ADR)](#3-architecture-decision-records-adr)
4. [Non-Functional Requirements & SLA](#4-non-functional-requirements--sla)
5. [Static Modeling (Mô hình Tĩnh)](#5-static-modeling-m%C3%B4-h%C3%ACnh-t%C4%A9nh)
6. [Dynamic Modeling (Mô hình Động)](#6-dynamic-modeling-m%C3%B4-h%C3%ACnh-%C4%91%E1%BB%99ng)
7. [Domain Event Catalog](#7-domain-event-catalog)
8. [Interface Specification (Đặc tả Giao diện)](#8-interface-specification-%C4%91%E1%BA%B7c-t%E1%BA%A3-giao-di%E1%BB%87n)
9. [API Specification](#9-api-specification)
10. [Bảng mã lỗi (Error Codes)](#10-b%E1%BA%A3ng-m%C3%A3-l%E1%BB%97i-error-codes)
11. [Quy trình Triển khai (Step-by-Step)](#11-quy-tr%C3%ACnh-tri%E1%BB%83n-khai-step-by-step)
12. [Rollback & Incident Runbook](#12-rollback--incident-runbook)
13. [Phương pháp Xác minh](#13-ph%C6%B0%C6%A1ng-ph%C3%A1p-x%C3%A1c-minh)
14. [Mẫu thử thực tế (API Verification Samples)](#14-m%E1%BA%ABu-th%E1%BB%AF-th%E1%BB%B1c-t%E1%BA%BF-api-verification-samples)
15. [Bảng tổng hợp phân quyền (Authorization Matrix)](#15-b%E1%BA%A3ng-t%E1%BB%95ng-h%E1%BB%A3p-ph%C3%A2n-quy%E1%BB%81n-authorization-matrix)
16. [Phần 2: TDD Specification (TDD)](#ph%E1%BA%A7n-2-test-driven-development-specification-tdd-v10)

---

## 1. Tổng quan Module

Module **Retreat Package (Gói nghỉ dưỡng)** chịu trách nhiệm quản lý thông tin của các gói trị liệu dưỡng sinh tích hợp dịch vụ lưu trú, ẩm thực, và trị liệu spa chuyên sâu. Use Case 06 cung cấp khả năng tìm kiếm, xem danh sách và lọc các gói này theo mục tiêu sức khỏe của khách hàng (goals).

| Field | Value |
| :--- | :--- |
| **Module Name** | Retreat Package Module |
| **Bounded Context** | Wellness & Accommodations Management |
| **Data Classification** | Public (Dữ liệu danh mục công khai) |
| **Compliance Scope** | N/A (Không trực tiếp xử lý dữ liệu PII nhạy cảm tại API xem/lọc danh mục) |
| **Upstream Dependencies** | MS SQL Server Database |
| **Downstream Consumers** | Room Booking Module (Đặt phòng theo gói nghỉ dưỡng), Folio & Invoice Billing, Frontend React Client |

---

## 2. Ma trận Truy vết (Traceability Matrix)

| Requirement ID | Loại (BR/ADR/US) | Mô tả yêu cầu | Thành phần Code | Compliance Target | ADR liên quan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **US-RP-001** | User Story | Khách hàng có thể duyệt toàn bộ danh sách gói nghỉ dưỡng kèm hình ảnh, giá cả, thời gian, và các highlights/features đi kèm. | `RetreatPackageController.getPackages()`, `RetreatPackageServiceImpl.getAllPackages()` | Trải nghiệm người dùng đồng bộ | ADR-006 |
| **US-RP-002** | User Story | Khách hàng có thể lọc danh sách các gói nghỉ dưỡng dựa trên mục tiêu sức khỏe (goal) như Detox, Yoga & Thiền. | `RetreatPackageController.getPackages(goal)`, `RetreatPackageServiceImpl.getPackagesByGoal()` | Tìm kiếm chuyên sâu cá nhân hóa | — |
| **US-RP-003** | User Story | Khách hàng có thể xem chi tiết thông tin của một gói cụ thể bằng ID gói. | `RetreatPackageController.getPackageById()`, `RetreatPackageServiceImpl.getPackageById()` | Chi tiết sản phẩm | — |
| **US-RP-004** | User Story | Quản lý có thể tạo mới gói nghỉ dưỡng. | `RetreatPackageController.createPackage()`, `RetreatPackageServiceImpl.createPackage()` | Quản lý dữ liệu hệ thống | — |
| **ADR-006** | Architecture | Ánh xạ danh sách highlights và features của gói nghỉ dưỡng trực tiếp vào thực thể mà không tạo thực thể liên kết phức tạp. | `RetreatPackage.highlights`, `RetreatPackage.features` (ElementCollection) | Tối ưu hóa Database Schema & giảm thiểu Join | ADR-006 |

---

## 3. Architecture Decision Records (ADR)

### ADR-006 — Sử dụng @ElementCollection cho danh sách highlights và features của Gói nghỉ dưỡng

| Field | Value |
| :--- | :--- |
| **Status** | Accepted |
| **Deciders** | Antigravity AI, Tech Lead |
| **Date** | 2026-06-11 |
| **Supersedes** | N/A |

#### Bối cảnh (Context)
Mỗi gói nghỉ dưỡng chứa một danh sách các đặc điểm nổi bật (highlights) và các dịch vụ bao gồm (features). Đây chỉ là danh sách các chuỗi văn bản (List of Strings) đơn giản, dùng để hiển thị trên UI. Việc tạo các thực thể Java đầy đủ (như `HighlightEntity` hoặc `FeatureEntity`) sẽ tạo ra mối quan hệ 1-nhiều phức tạp, đòi hỏi viết code Boilerplate lớn và thực hiện nhiều truy vấn JOIN không cần thiết.

#### Các phương án đã xem xét (Options Considered)

| Phương án | Mô tả | Ưu điểm | Nhược điểm |
| :--- | :--- | :--- | :--- |
| **Phương án A** | Tạo các thực thể Entity đầy đủ (`RetreatPackageHighlight`, `RetreatPackageFeature`) liên kết `@OneToMany`. | Chuẩn hóa CSDL hoàn toàn; cho phép lưu thêm metadata cho từng highlight/feature sau này nếu cần. | + Quá phức tạp cho nhu cầu hiện tại.<br/>+ Tốn thêm tài nguyên truy vấn, code dài dòng. |
| **Phương án B** (Được chọn) | Sử dụng `@ElementCollection` và `@CollectionTable` của JPA/Hibernate để ánh xạ trực tiếp List<String> vào bảng phụ. | + Cực kỳ đơn giản và nhanh gọn.<br/>+ Không cần tạo thêm Entity class.<br/>+ Hibernate tự động quản lý vòng đời (Cascade All). | - Khó mở rộng nếu sau này mỗi highlight/feature cần thêm các trường thuộc tính khác (ví dụ: Icon, IsActive, v.v.). |

#### Quyết định (Decision)
Chọn **Phương án B**. Vì highlights và features hiện tại chỉ đơn thuần là các nhãn văn bản hiển thị lên giao diện Frontend, không tham gia vào logic nghiệp vụ phức tạp nào khác.

#### Hệ quả (Consequences)
##### Tích cực:
* Giúp tối giản cấu trúc mã nguồn.
* Sử dụng `FetchType.EAGER` đảm bảo thông tin highlights và features luôn được tải cùng lúc với gói nghỉ dưỡng, tránh lỗi `LazyInitializationException` khi chuyển đổi sang DTO ở tầng Service.

##### Tiêu cực / Trade-offs:
* Các bảng phụ `retreat_package_highlights` và `retreat_package_features` sẽ tự động được Hibernate truy vấn mỗi khi thực thể được nạp. Tuy nhiên, do số lượng phần tử nhỏ (thường < 10 dòng mỗi gói) nên ảnh hưởng hiệu năng là không đáng kể.

---

## 4. Non-Functional Requirements & SLA

### 4.1. Performance & Availability

| Category | Requirement | Target SLA | Measurement Method | Compliance Basis |
| :--- | :--- | :--- | :--- | :--- |
| Latency | API response duyệt danh sách (p99) | < 150ms | Apache JMeter / k6 load test | Tải trang tức thì cho Khách hàng |
| Availability | Hệ thống hoạt động liên tục | 99.9% | Uptime Monitor | Đảm bảo khách xem được dịch vụ |
| Throughput | Khả năng đáp ứng đồng thời | 1000 req/s | Load testing | Đợt cao điểm khuyến mãi |

### 4.2. Security

Do API duyệt danh mục gói nghỉ dưỡng là công khai (`GET /api/packages/**` được cấu hình `permitAll()` trong `SecurityConfig.java`), các yêu cầu không đòi hỏi đính kèm JWT Token. Riêng API tạo gói nghỉ dưỡng (`POST /api/packages`) trong thực tế cần được bảo vệ bằng quyền `ROLE_MANAGER`, hiện tại để chế độ phát triển thử nghiệm nên đang mở public.

---

## 5. Static Modeling (Mô hình Tĩnh)

### 5.1. Class Diagram (PlantUML)

```plantuml
@startuml
package "fu.se.smms" {
    package "entity" {
        class RetreatPackage {
            - packageId: Integer
            - packageName: String
            - description: String
            - basePrice: BigDecimal
            - duration: String
            - goal: String
            - imageUrl: String
            - highlights: List<String>
            - features: List<String>
        }
    }

    package "dto" {
        class RetreatPackageDTO {
            - id: Integer
            - name: String
            - description: String
            - basePrice: BigDecimal
            - duration: String
            - goal: String
            - image: String
            - highlights: List<String>
            - features: List<String>
        }
    }

    package "repository" {
        interface RetreatPackageRepository {
            + findByGoal(goal: String): List<RetreatPackage>
        }
    }

    package "service" {
        interface RetreatPackageService {
            + getAllPackages(): List<RetreatPackageDTO>
            + getPackagesByGoal(goal: String): List<RetreatPackageDTO>
            + getPackageById(id: Integer): RetreatPackageDTO
            + createPackage(dto: RetreatPackageDTO): RetreatPackageDTO
        }
        
        class RetreatPackageServiceImpl {
            - retreatPackageRepository: RetreatPackageRepository
            + convertToDTO(entity: RetreatPackage): RetreatPackageDTO
            + convertToEntity(dto: RetreatPackageDTO): RetreatPackage
        }
    }

    package "controller" {
        class RetreatPackageController {
            - retreatPackageService: RetreatPackageService
            + getPackages(goal: String): ResponseEntity<List<RetreatPackageDTO>>
            + getPackageById(id: Integer): ResponseEntity<RetreatPackageDTO>
            + createPackage(packageDTO: RetreatPackageDTO): ResponseEntity<RetreatPackageDTO>
        }
    }
}

RetreatPackageService <|.. RetreatPackageServiceImpl
RetreatPackageServiceImpl --> RetreatPackageRepository
RetreatPackageController --> RetreatPackageService
RetreatPackageServiceImpl ..> RetreatPackage
RetreatPackageServiceImpl ..> RetreatPackageDTO
@endum
```

### 5.2. Data Structure (Database Tables in MS SQL Server)

Dưới đây là cấu trúc bảng thực tế trong cơ sở dữ liệu `ResortSpaDB` dành cho thực thể `RetreatPackage`:

```sql
-- Bảng chính chứa thông tin gói nghỉ dưỡng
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

-- Bảng phụ lưu danh sách đặc quyền nổi bật (highlights)
CREATE TABLE dbo.retreat_package_highlights (
    package_id INT NOT NULL,
    highlight NVARCHAR(255) NOT NULL,
    CONSTRAINT FK_package_highlights_package FOREIGN KEY (package_id) REFERENCES dbo.retreat_package(package_id) ON DELETE CASCADE
);

-- Bảng phụ lưu danh sách dịch vụ đi kèm (features)
CREATE TABLE dbo.retreat_package_features (
    package_id INT NOT NULL,
    feature NVARCHAR(255) NOT NULL,
    CONSTRAINT FK_package_features_package FOREIGN KEY (package_id) REFERENCES dbo.retreat_package(package_id) ON DELETE CASCADE
);
```

---

## 6. Dynamic Modeling (Mô hình Động)

### 6.1. Sequence Diagram — Happy Path: GET /api/packages (Lấy toàn bộ)

```mermaid
sequenceDiagram
    autonumber
    actor Guest as Khách hàng (Frontend)
    participant Controller as RetreatPackageController
    participant Service as RetreatPackageServiceImpl
    participant Repo as RetreatPackageRepository
    participant DB as MS SQL Server (Database)

    Guest->>Controller: GET /api/packages
    activate Controller
    Controller->>Service: getAllPackages()
    activate Service
    Service->>Repo: findAll()
    activate Repo
    Repo->>DB: SELECT * FROM retreat_package
    activate DB
    DB-->>Repo: Danh sách bản ghi dữ liệu (Records)
    deactivate DB
    
    Note over Repo, DB: Tự động nạp thêm bảng phụ (EAGER fetch highlights/features)
    Repo->>DB: SELECT * FROM retreat_package_highlights WHERE package_id IN (...)
    DB-->>Repo: Dữ liệu Highlights
    Repo->>DB: SELECT * FROM retreat_package_features WHERE package_id IN (...)
    DB-->>Repo: Dữ liệu Features
    
    Repo-->>Service: List<RetreatPackage> (Entities)
    deactivate Repo
    
    Service->>Service: Chuyển đổi Entity sang DTO (convertToDTO)
    Service-->>Controller: List<RetreatPackageDTO> (DTOs)
    deactivate Service
    
    Controller-->>Guest: HTTP 200 OK + JSON Payload
    deactivate Controller
```

### 6.2. Sequence Diagram — Happy Path: GET /api/packages?goal=... (Lọc theo goal)

```mermaid
sequenceDiagram
    autonumber
    actor Guest as Khách hàng (Frontend)
    participant Controller as RetreatPackageController
    participant Service as RetreatPackageServiceImpl
    participant Repo as RetreatPackageRepository
    participant DB as MS SQL Server (Database)

    Guest->>Controller: GET /api/packages?goal=Yoga%20%26%20Thi%E1%BB%81n
    activate Controller
    Note over Controller: Nhận diện tham số goal = "Yoga & Thiền"
    Controller->>Service: getPackagesByGoal("Yoga & Thiền")
    activate Service
    Service->>Repo: findByGoal("Yoga & Thiền")
    activate Repo
    Repo->>DB: SELECT * FROM retreat_package WHERE goal = N'Yoga & Thiền'
    activate DB
    DB-->>Repo: Các bản ghi phù hợp
    deactivate DB
    
    Repo-->>Service: List<RetreatPackage>
    deactivate Repo
    
    Service->>Service: Chuyển đổi Entity sang DTO
    Service-->>Controller: List<RetreatPackageDTO>
    deactivate Service
    
    Controller-->>Guest: HTTP 200 OK + JSON Payload
    deactivate Controller
```

### 6.3. Sequence Diagram — Error Path: GET /api/packages/{id} (Không tìm thấy Gói)

```mermaid
sequenceDiagram
    autonumber
    actor Guest as Khách hàng (Frontend)
    participant Controller as RetreatPackageController
    participant Service as RetreatPackageServiceImpl
    participant Repo as RetreatPackageRepository

    Guest->>Controller: GET /api/packages/999
    activate Controller
    Controller->>Service: getPackageById(999)
    activate Service
    Service->>Repo: findById(999)
    activate Repo
    Repo-->>Service: Optional.empty()
    deactivate Repo
    Service-->>Controller: null
    deactivate Service
    Controller-->>Guest: HTTP 404 Not Found
    deactivate Controller
```

---

## 7. Domain Event Catalog

Do Use Case 06 là luồng truy vấn dữ liệu thuần túy (Read-only query flow), hệ thống không thực hiện bất kỳ hoạt động thay đổi trạng thái dữ liệu nào. Vì vậy, **không có Domain Events nào được sinh ra hay tiêu thụ** trong luồng nghiệp vụ này.

---

## 8. Interface Specification (Đặc tả Giao diện)

### 8.1. Service Interface

```java
package fu.se.smms.service;

import fu.se.smms.dto.RetreatPackageDTO;
import java.util.List;

/**
 * @version 1.0
 * Định nghĩa hợp đồng nghiệp vụ cho Gói nghỉ dưỡng dưỡng sinh
 */
public interface RetreatPackageService {

    /**
     * Lấy toàn bộ danh sách gói nghỉ dưỡng trong hệ thống
     * @return Danh sách DTO các gói nghỉ dưỡng
     */
    List<RetreatPackageDTO> getAllPackages();

    /**
     * Lọc danh sách gói nghỉ dưỡng theo mục tiêu sức khỏe (goal)
     * @param goal Tên mục tiêu cần lọc (ví dụ: 'Yoga & Thiền', 'Thải độc (Detox)')
     * @return Danh sách gói nghỉ dưỡng thỏa mãn điều kiện lọc
     */
    List<RetreatPackageDTO> getPackagesByGoal(String goal);

    /**
     * Lấy thông tin chi tiết một gói nghỉ dưỡng bằng ID
     * @param id Khóa chính của gói nghỉ dưỡng
     * @return DTO gói nghỉ dưỡng hoặc null nếu không tồn tại
     */
    RetreatPackageDTO getPackageById(Integer id);

    /**
     * Tạo mới một gói nghỉ dưỡng trong hệ thống
     * @param dto DTO chứa thông tin gói nghỉ dưỡng cần tạo
     * @return DTO gói nghỉ dưỡng sau khi lưu thành công (kèm ID tự sinh)
     */
    RetreatPackageDTO createPackage(RetreatPackageDTO dto);
}
```

### 8.2. Repository Interface

```java
package fu.se.smms.repository;

import fu.se.smms.entity.RetreatPackage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

/**
 * @version 1.0
 * Interface truy xuất dữ liệu gói nghỉ dưỡng từ cơ sở dữ liệu
 */
@Repository
public interface RetreatPackageRepository extends JpaRepository<RetreatPackage, Integer> {

    /**
     * Tìm kiếm danh sách gói nghỉ dưỡng có thuộc tính goal khớp chính xác với tham số truyền vào
     * @param goal Mục tiêu sức khỏe cần tìm
     * @return Danh sách các thực thể RetreatPackage phù hợp
     */
    List<RetreatPackage> findByGoal(String goal);
}
```

---

## 9. API Specification

### 9.1. Endpoints Table

| Method | Path | Auth Level | Required Roles | Rate Limit | Idempotent? |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **GET** | `/api/packages` | Public | None | 300/min | Yes |
| **GET** | `/api/packages/{id}` | Public | None | 300/min | Yes |
| **POST** | `/api/packages` | Public *(Dev)* | None | 60/min | No |

### 9.2. Request / Response Schemas

#### GET `/api/packages` (Lấy toàn bộ hoặc lọc theo goal)

##### Query Parameters:
* `goal` (String, Optional): Mục tiêu lọc (ví dụ: `Yoga & Thiền`).

##### Response — 200 OK (Happy Path):
```json
[
  {
    "id": 1,
    "name": "5-day Detox Journey",
    "description": "Gói giải độc cơ thể toàn diện 5 ngày 4 đêm...",
    "basePrice": 12500000.00,
    "duration": "5 ngày 4 đêm",
    "goal": "Thải độc (Detox)",
    "image": "/service_spa.png",
    "highlights": [
      "Phác đồ thải độc riêng biệt",
      "Ẩm thực dưỡng sinh cá nhân hóa",
      "3 buổi trị liệu chuyên sâu"
    ],
    "features": [
      "Bác sĩ chuyên khoa thăm khám đầu vào",
      "Ăn sáng thực dưỡng hữu cơ hàng ngày",
      "Nước kiềm giàu hydro miễn phí"
    ]
  },
  {
    "id": 2,
    "name": "Mindfulness & Yoga Weekend",
    "description": "Gói thiền định và yoga phục hồi tinh thần 3 ngày 2 đêm...",
    "basePrice": 7800000.00,
    "duration": "3 ngày 2 đêm",
    "goal": "Yoga & Thiền",
    "image": "/service_yoga.png",
    "highlights": [
      "Thiền định đón bình minh",
      "Lớp học Yoga riêng biệt"
    ],
    "features": [
      "Được hướng dẫn bởi Master Yoga",
      "02 buổi Massage đá nóng 90 phút"
    ]
  }
]
```

---

#### GET `/api/packages/{id}` (Lấy chi tiết một gói)

##### Response — 200 OK (Happy Path):
```json
{
  "id": 2,
  "name": "Mindfulness & Yoga Weekend",
  "description": "Gói thiền định và yoga phục hồi tinh thần 3 ngày 2 đêm...",
  "basePrice": 7800000.00,
  "duration": "3 ngày 2 đêm",
  "goal": "Yoga & Thiền",
  "image": "/service_yoga.png",
  "highlights": [
    "Thiền định đón bình minh",
    "Lớp học Yoga riêng biệt"
  ],
  "features": [
    "Được hướng dẫn bởi Master Yoga",
    "02 buổi Massage đá nóng 90 phút"
  ]
}
```

##### Response — 404 Not Found (Không tìm thấy gói):
*Trả về HTTP Status Code 404 với Body rỗng.*

---

#### POST `/api/packages` (Tạo mới gói nghỉ dưỡng)

##### Request Body:
```json
{
  "name": "New Wellness Package",
  "description": "Mô tả gói nghỉ dưỡng sức khỏe mới của resort...",
  "basePrice": 9900000.00,
  "duration": "4 ngày 3 đêm",
  "goal": "Trị liệu cột sống",
  "image": "/images/new_package.png",
  "highlights": [
    "Trị liệu kéo giãn cột sống",
    "Khám trực tiếp cùng bác sĩ chuyên khoa"
  ],
  "features": [
    "Thực đơn ăn uống chuẩn Y khoa",
    "Phòng Deluxe Vip hướng biển"
  ]
}
```

##### Response — 200 OK (Tạo thành công):
```json
{
  "id": 3,
  "name": "New Wellness Package",
  "description": "Mô tả gói nghỉ dưỡng sức khỏe mới của resort...",
  "basePrice": 9900000.00,
  "duration": "4 ngày 3 đêm",
  "goal": "Trị liệu cột sống",
  "image": "/images/new_package.png",
  "highlights": [
    "Trị liệu kéo giãn cột sống",
    "Khám trực tiếp cùng bác sĩ chuyên khoa"
  ],
  "features": [
    "Thực đơn ăn uống chuẩn Y khoa",
    "Phòng Deluxe Vip hướng biển"
  ]
}
```

---

## 10. Bảng mã lỗi (Error Codes)

Do API xem danh sách gói chủ yếu trả về kết quả rỗng (mảng trống) hoặc HTTP 404 Not Found khi không tìm thấy thực thể chi tiết, các mã lỗi được quy định như sau:

| Code | HTTP Status | Message (EN) | Message (VI) | Trigger Condition |
| :--- | :---: | :--- | :--- | :--- |
| `PKG-001` | 404 | Package not found | Gói nghỉ dưỡng không tồn tại | Khi tìm chi tiết gói theo ID không khớp bản ghi nào trong DB. |
| `PKG-002` | 400 | Invalid parameter goal | Tham số mục tiêu không hợp lệ | Khi giá trị truyền vào lọc bị sai kiểu hoặc chứa mã độc. |
| `PKG-003` | 500 | Internal database error | Lỗi kết nối cơ sở dữ liệu | Khi hệ thống mất kết nối tới cơ sở dữ liệu MS SQL Server. |

---

## 11. Quy trình Triển khai (Step-by-Step)

### 11.1. Prerequisites (Yêu cầu trước khi chạy)
* Đã cấu hình và chạy dịch vụ MS SQL Server trên cổng `1433`.
* Đã tạo cơ sở dữ liệu tên `ResortSpaDB` và chạy đầy đủ tệp khởi tạo schema [resort_spa_db.sql](file:///d:/ResortProject/su26-swp391-se2023-g3/Backend/src/main/resources/resort_spa_db.sql) để tạo bảng `retreat_package`, `retreat_package_highlights`, và `retreat_package_features`.
* Đã cấu hình đúng chuỗi kết nối cơ sở dữ liệu trong file `application.properties` (User: `sa`, Pass: `123`).

### 11.2. Seed Data Script
Hệ thống tự động nạp các bản ghi thử nghiệm thông qua file SQL khởi tạo:
```sql
-- Thêm các gói nghỉ dưỡng mẫu
INSERT INTO dbo.retreat_package (package_name, description, base_price, duration, goal, image_url) VALUES
(N'5-day Detox Journey', N'Gói giải độc cơ thể toàn diện 5 ngày 4 đêm...', 12500000.00, N'5 ngày 4 đêm', N'Thải độc (Detox)', '/service_spa.png'),
(N'Mindfulness & Yoga Weekend', N'Gói thiền định và yoga phục hồi tinh thần 3 ngày 2 đêm...', 7800000.00, N'3 ngày 2 đêm', N'Yoga & Thiền', '/service_yoga.png');

-- Thêm các highlights
INSERT INTO dbo.retreat_package_highlights (package_id, highlight) VALUES
(1, N'Phác đồ thải độc riêng biệt'),
(1, N'Ẩm thực dưỡng sinh cá nhân hóa'),
(2, N'Thiền định đón bình minh'),
(2, N'Lớp học Yoga riêng biệt');

-- Thêm các features
INSERT INTO dbo.retreat_package_features (package_id, feature) VALUES
(1, N'Bác sĩ chuyên khoa thăm khám đầu vào'),
(1, N'Ăn sáng thực dưỡng hữu cơ hàng ngày'),
(2, N'Được hướng dẫn bởi Master Yoga'),
(2, N'02 buổi Massage đá nóng 90 phút');
```

---

## 12. Rollback & Incident Runbook

### 12.1. Điều kiện kích hoạt Rollback (Trigger Conditions)
* Khi khởi động máy chủ Backend báo lỗi Bean Creation Error đối với `retreatPackageRepository` hoặc `retreatPackageController` dẫn đến sập ứng dụng.
* Khi tỷ lệ phản hồi lỗi HTTP 500 trên Endpoint `/api/packages` vượt quá `1%` trong vòng 5 phút chạy thử nghiệm.

### 12.2. Quy trình Rollback cơ sở dữ liệu (Dev Only)
Nếu cấu trúc dữ liệu bị lỗi, thực hiện hoàn trả trạng thái ban đầu:
```sql
DROP TABLE IF EXISTS dbo.retreat_package_highlights;
DROP TABLE IF EXISTS dbo.retreat_package_features;
DROP TABLE IF EXISTS dbo.retreat_package;
```

---

## 13. Phương pháp Xác minh

### 13.1. Database Inspection
Sử dụng các câu lệnh SQL dưới đây để xác nhận dữ liệu đã được lưu trữ chính xác trong MS SQL Server:

```sql
-- Kiểm tra các gói nghỉ dưỡng đang có
SELECT package_id, package_name, base_price, goal, duration 
FROM dbo.retreat_package;

-- Kiểm tra danh sách Highlights của gói số 1
SELECT * FROM dbo.retreat_package_highlights WHERE package_id = 1;

-- Kiểm tra danh sách Features của gói số 2
SELECT * FROM dbo.retreat_package_features WHERE package_id = 2;
```

### 13.2. Log Verification
Bật log SQL của Hibernate để theo dõi quá trình sinh câu truy vấn lọc theo mục tiêu (goal) tại console:
```text
# Console output hiển thị khi Client gọi: GET /api/packages?goal=Yoga & Thiền
2026-06-11 10:45:00 [http-nio-8080-exec-1] DEBUG org.hibernate.SQL - 
    select
        rp1_0.package_id,
        rp1_0.base_price,
        rp1_0.description,
        rp1_0.duration,
        rp1_0.goal,
        rp1_0.image_url,
        rp1_0.package_name 
    from
        retreat_package rp1_0 
    where
        rp1_0.goal=?
```

---

## 14. Mẫu thử thực tế (API Verification Samples)

### 14.1. Lấy toàn bộ gói nghỉ dưỡng
```bash
curl -X GET http://localhost:8080/api/packages
```
*Kết quả kỳ vọng (200 OK): Trả về mảng JSON chứa 2 gói nghỉ dưỡng chính.*

### 14.2. Lọc theo mục tiêu "Yoga & Thiền"
```bash
curl -X GET "http://localhost:8080/api/packages?goal=Yoga%20%26%20Thi%E1%BB%81n"
```
*Kết quả kỳ vọng (200 OK): Mảng JSON chỉ chứa gói "Mindfulness & Yoga Weekend" (ID 2).*

### 14.3. Truy cập gói không tồn tại
```bash
curl -X GET http://localhost:8080/api/packages/999
```
*Kết quả kỳ vọng (404 Not Found).*

---

## 15. Bảng tổng hợp phân quyền (Authorization Matrix)

| Endpoint | GUEST | CUSTOMER | RECEPTIONIST | THERAPIST | CHEF | MANAGER |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| `GET /api/packages` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `GET /api/packages/:id` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `POST /api/packages` | ✅ *(Dev)* | ✅ *(Dev)* | ✅ *(Dev)* | ✅ *(Dev)* | ✅ *(Dev)* | ✅ |

*Chú thích:*
* ✅ = Được phép truy cập trực tiếp.
* *(Dev)* = Trong môi trường phát triển thử nghiệm, API được mở tự do. Khi lên Production cần chuyển cấu hình thành phân quyền cho riêng `MANAGER`.

---
---

# PHẦN 2: TEST-DRIVEN DEVELOPMENT SPECIFICATION (TDD) v1.0
## MẪU ĐẶC TẢ KIỂM THỬ HƯỚNG PHÁT TRIỂN

* **Document ID**: FPT-EDU-TDD-UC06-001
* **Version**: 1.0
* **Date**: 2026-06-11
* **Status**: Approved
* **Standard**: ISO/IEC/IEEE 29119-3:2021
* **Author**: Antigravity AI — Pair Programmer

---

### MỤC LỤC TDD

1. [Thông tin Module](#1-th%C3%B4ng-tin-module-1)
2. [Logic Issues Resolved](#2-logic-issues-resolved-1)
3. [Test Design Specification (TDS)](#3-test-design-specification-tds)
4. [Test Case Specification](#4-test-case-specification-1)
5. [Red-Green-Refactor Tracker](#5-red-green-refactor-tracker-1)
6. [Entry / Exit Criteria](#6-entry--exit-criteria-1)
7. [Rollback Plan](#7-rollback-plan-1)

---

## 1. Thông tin Module

| Field | Value |
| :--- | :--- |
| **Feature / Gap ID** | GAP-UC06 |
| **Module** | Retreat Package Module |
| **Spec gốc** | NSRMS-RP-IMP-006 (EDS v2.0) |
| **Priority** | 🔴 P0 (Tính năng cốt lõi cho trang chủ giới thiệu resort) |
| **Sprint** | S1 |
| **Milestone** | M1 Alpha |
| **Data Classification** | Public |
| **Compliance Scope** | N/A |
| **Upstream Dependencies** | Spring Security Config |
| **Downstream Consumers** | Frontend React Client |

---

## 2. Logic Issues Resolved

Trong quá trình phân tích và thiết kế kiểm thử, một số vấn đề bất đồng bộ giữa Spec thiết kế ban đầu và mã nguồn thực tế đã được phát hiện và giải quyết trong tài liệu test này:

| # | Spec gốc / Thiết kế ban đầu | Thực tế Codebase / Schema | Cách xử lý trong Test Cases |
| :--- | :--- | :--- | :--- |
| **L1** | Thực thể `RetreatPackage` lưu trường ảnh là `image_url` còn DTO ở client sử dụng `image`. | Thực thể và DTO có sự không khớp tên biến (`imageUrl` vs `image`), dẫn đến nguy cơ mất dữ liệu ảnh khi serialize/deserialize. | Sử dụng tầng ánh xạ Mapper `convertToDTO` và `convertToEntity` trong `RetreatPackageServiceImpl` để đảm bảo chuyển đổi chuẩn xác. Viết test case xác minh trường ảnh được truyền tải đúng tên `image`. |
| **L2** | Tải danh sách các đặc quyền highlights và features theo dạng Lazy Loading. | Gây ra lỗi `LazyInitializationException` khi Service thực hiện chuyển đổi sang DTO ngoài vùng giao dịch (outside transaction context). | Sử dụng `@ElementCollection(fetch = FetchType.EAGER)` trong Entity `RetreatPackage` để ép buộc Hibernate luôn tải dữ liệu ngay từ đầu. Test case kiểm tra mảng highlights/features trả về khác null và không bị rỗng. |

---

## 3. Test Design Specification (TDS)

### TDS-01 — Scope / Phạm vi kiểm thử
Kiểm thử tập trung vào tính đúng đắn của việc truyền nhận dữ liệu qua tầng REST API Controller (`RetreatPackageController`), kiểm thử Mock các dịch vụ nghiệp vụ liên quan thông qua `@WebMvcTest` kết hợp Mockito.

Các tầng bao phủ:
```text
├── Controller (Sử dụng MockMvc để gọi API kiểm thử và assert JSON trả về)
└── Service & Repository (Sử dụng mock beans của RetreatPackageService để cô lập logic tầng Web)
```

### TDS-02 — Test Basis / Cơ sở kiểm thử
* Yêu cầu nghiệp vụ xem danh sách và lọc gói trị liệu từ tệp SRS.
* Thiết kế API endpoint và DTO cấu hình từ EDS v2.0.

### TDS-03 — Test Conditions and Coverage Items

| Condition ID | Test Condition | Coverage Item | Test Cases |
| :--- | :--- | :--- | :--- |
| **TC-COND-01** | Truy xuất tất cả gói nghỉ dưỡng khi không cung cấp bộ lọc mục tiêu (goal = null). | `RetreatPackageController.getPackages(null)` | `RP-TC-001` |
| **TC-COND-02** | Truy xuất các gói nghỉ dưỡng được lọc theo mục tiêu cụ thể (goal = "Yoga & Thiền"). | `RetreatPackageController.getPackages("Yoga & Thiền")` | `RP-TC-002` |
| **TC-COND-03** | Lấy thông tin chi tiết một gói nghỉ dưỡng bằng ID hợp lệ. | `RetreatPackageController.getPackageById(id)` | `RP-TC-003` |
| **TC-COND-04** | Lấy chi tiết gói nghỉ dưỡng với ID không tồn tại trong hệ thống. | `RetreatPackageController.getPackageById(invalid_id)` | `RP-TC-004` |
| **TC-COND-05** | Tạo mới thành công một gói nghỉ dưỡng từ dữ liệu Client gửi lên. | `RetreatPackageController.createPackage(dto)` | `RP-TC-005` |

### TDS-04 — Test Data Requirements

| Fixture ID | Type | Value / Logic | Mục đích |
| :--- | :--- | :--- | :--- |
| **FX-001** | DTO Mock 1 | ID: 1, Name: "Test Package 1", Goal: "Detox", Price: 1000 | Phục vụ kiểm thử lấy danh sách happy path |
| **FX-002** | DTO Mock 2 | ID: 2, Name: "Test Package 2", Goal: "Yoga & Thiền", Price: 2000 | Phục vụ kiểm thử lấy danh sách và lọc theo goal |

---

## 4. Test Case Specification

### `RP-TC-001` — Lấy danh sách gói nghỉ dưỡng khi không truyền bộ lọc (Happy Path)

* **Severity**: HIGH
* **Feature Under Test**: `RetreatPackageController.getPackages(null)`
* **Test File**: [RetreatPackageControllerTest.java](file:///d:/ResortProject/su26-swp391-se2023-g3/Backend/src/test/java/fu/se/smms/controller/RetreatPackageControllerTest.java)
* **TDD Phase**: 🟢 PASS
* **Condition Ref**: TC-COND-01

#### Preconditions:
* Không có cấu hình bảo mật chặn Endpoint `/packages` (đã `permitAll()` trong `SecurityConfig`).
* Tầng Service trả về danh sách chứa 2 DTO mẫu (FX-001, FX-002) khi gọi hàm `getAllPackages()`.

#### Test Steps (Act & Assert):
1. Gửi request `GET /packages` bằng MockMvc.
2. Kiểm tra mã trạng thái HTTP phản hồi.
3. Kiểm tra kích thước mảng JSON và tên của các gói nghỉ dưỡng.

#### Expected Result (PASS):
* HTTP Status: `200 OK`.
* JSON Body chứa mảng độ dài `2`.
* Phần tử đầu tiên có tên là `"Test Package 1"`.
* Phần tử thứ hai có tên là `"Test Package 2"`.

#### Current Status: 🟢 PASS (Đã tích hợp trong codebase)

---

### `RP-TC-002` — Lọc danh sách gói nghỉ dưỡng theo mục tiêu Goal (Happy Path)

* **Severity**: HIGH
* **Feature Under Test**: `RetreatPackageController.getPackages(goal)`
* **Test File**: [RetreatPackageControllerTest.java](file:///d:/ResortProject/su26-swp391-se2023-g3/Backend/src/test/java/fu/se/smms/controller/RetreatPackageControllerTest.java)
* **TDD Phase**: 🔴 RED (Cần bổ sung vào bộ kiểm thử)
* **Condition Ref**: TC-COND-02

#### Preconditions:
* Tầng Service cấu hình mock: khi nhận tham số goal `"Yoga & Thiền"`, trả về danh sách chỉ chứa 1 gói là FX-002.

#### Test Steps (Act & Assert):
1. Gửi request `GET /packages?goal=Yoga & Thiền` bằng MockMvc.
2. Kiểm tra mã trạng thái HTTP phản hồi.
3. Kiểm tra độ dài mảng JSON và thuộc tính `goal` của phần tử trả về.

#### Expected Result (PASS):
* HTTP Status: `200 OK`.
* JSON Body trả về mảng độ dài `1`.
* Gói nghỉ dưỡng nhận được có `goal` là `"Yoga & Thiền"` và tên là `"Test Package 2"`.

#### Current Status: 🔴 RED (Chưa viết file test cụ thể)

---

### `RP-TC-003` — Lấy chi tiết gói nghỉ dưỡng bằng ID hợp lệ (Happy Path)

* **Severity**: HIGH
* **Feature Under Test**: `RetreatPackageController.getPackageById(id)`
* **Test File**: [RetreatPackageControllerTest.java](file:///d:/ResortProject/su26-swp391-se2023-g3/Backend/src/test/java/fu/se/smms/controller/RetreatPackageControllerTest.java)
* **TDD Phase**: 🔴 RED
* **Condition Ref**: TC-COND-03

#### Preconditions:
* Tầng Service cấu hình mock: khi gọi `getPackageById(1)` trả về DTO FX-001.

#### Test Steps (Act & Assert):
1. Gửi request `GET /packages/1` bằng MockMvc.
2. Kiểm tra mã trạng thái HTTP phản hồi.
3. Kiểm tra các trường thông tin của gói như `id`, `name`, `basePrice`.

#### Expected Result (PASS):
* HTTP Status: `200 OK`.
* JSON Object trả về có `id` là `1` và `name` là `"Test Package 1"`.

#### Current Status: 🔴 RED

---

### `RP-TC-004` — Lấy chi tiết gói nghỉ dưỡng với ID không tồn tại (Error Path)

* **Severity**: MEDIUM
* **Feature Under Test**: `RetreatPackageController.getPackageById(id)`
* **Test File**: [RetreatPackageControllerTest.java](file:///d:/ResortProject/su26-swp391-se2023-g3/Backend/src/test/java/fu/se/smms/controller/RetreatPackageControllerTest.java)
* **TDD Phase**: 🔴 RED
* **Condition Ref**: TC-COND-04

#### Preconditions:
* Tầng Service cấu hình mock: khi gọi `getPackageById(999)` trả về `null`.

#### Test Steps (Act & Assert):
1. Gửi request `GET /packages/999` bằng MockMvc.
2. Kiểm tra mã trạng thái HTTP phản hồi.

#### Expected Result (PASS):
* HTTP Status: `404 Not Found`.

#### Current Status: 🔴 RED

---

### `RP-TC-005` — Tạo mới thành công gói nghỉ dưỡng (Happy Path)

* **Severity**: HIGH
* **Feature Under Test**: `RetreatPackageController.createPackage(dto)`
* **Test File**: [RetreatPackageControllerTest.java](file:///d:/ResortProject/su26-swp391-se2023-g3/Backend/src/test/java/fu/se/smms/controller/RetreatPackageControllerTest.java)
* **TDD Phase**: 🔴 RED
* **Condition Ref**: TC-COND-05

#### Preconditions:
* Tạo DTO đầu vào không chứa ID (hoặc ID = null).
* Tầng Service cấu hình mock: khi gọi `createPackage` với DTO đầu vào, trả về DTO đã gán ID là `3`.

#### Test Steps (Act & Assert):
1. Gửi request `POST /packages` kèm JSON Body chứa thông tin gói mới.
2. Kiểm tra mã trạng thái HTTP phản hồi.
3. Xác nhận gói nhận về trong Response chứa `id` tự sinh hợp lệ.

#### Expected Result (PASS):
* HTTP Status: `200 OK`.
* JSON Object trả về chứa `id = 3` và khớp các thông tin đã gửi lên.

#### Current Status: 🔴 RED

---

## 5. Red-Green-Refactor Tracker

| TC ID | Test File | 🔴 RED confirmed | 🟢 GREEN (commit) | 🔵 REFACTOR note |
| :--- | :--- | :---: | :--- | :--- |
| `RP-TC-001` | `RetreatPackageControllerTest.java` | [x] | `testGetPackages_NoGoal` | Đã tối ưu hóa cấu trúc MockMvc |
| `RP-TC-002` | `RetreatPackageControllerTest.java` | [ ] | Chưa liên kết | Cần bổ sung test case lọc goal vào bộ test |
| `RP-TC-003` | `RetreatPackageControllerTest.java` | [ ] | Chưa liên kết | Cần bổ sung test case getById thành công |
| `RP-TC-004` | `RetreatPackageControllerTest.java` | [ ] | Chưa liên kết | Cần bổ sung test case getById thất bại (404) |
| `RP-TC-005` | `RetreatPackageControllerTest.java` | [ ] | Chưa liên kết | Cần bổ sung test case tạo gói mới |

---

## 6. Entry / Exit Criteria

### Entry Criteria (Điều kiện bắt đầu kiểm thử)
- [x] Khởi dựng thành công Project Spring Boot với đầy đủ thư viện `spring-boot-starter-test` và `JUnit 5`.
- [x] Các API endpoints và Service Contract đã được định nghĩa và triển khai đầy đủ.
- [x] Cấu hình Security cho phép kiểm thử API Endpoint `/packages/**` một cách tự do.

### Exit Criteria (Điều kiện hoàn thành kiểm thử)
- [ ] Tất cả 5 Test Cases trên được viết mã kiểm thử JUnit hoàn chỉnh trong `RetreatPackageControllerTest.java`.
- [x] Lệnh chạy test `mvn test` trên server chạy thành công không có lỗi biên dịch.
- [ ] Đạt độ bao phủ dòng lệnh (Line Coverage) tối thiểu `80%` đối với `RetreatPackageController` và `RetreatPackageServiceImpl`.

---

## 7. Kế hoạch khôi phục (Rollback Plan)

Trong môi trường kiểm thử phát triển cục bộ, nếu việc chỉnh sửa mã nguồn test hoặc mã nguồn chính gây lỗi nghiêm trọng không thể khắc phục:
```bash
# Khôi phục tệp test về phiên bản gốc trong Git
git checkout -- Backend/src/test/java/fu/se/smms/controller/RetreatPackageControllerTest.java

# Dọn dẹp các tệp build tạm thời của Maven
mvn clean
```
