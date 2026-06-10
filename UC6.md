# 🌿 Tài liệu Phân tích & Luồng chạy của Use Case 06 (UC06)
## Browse and Filter Retreat Packages (Xem danh sách & Lọc Gói Nghỉ Dưỡng)

Tài liệu này giải thích chi tiết luồng hoạt động của Backend, mục đích thiết kế của từng lớp và lý do tại sao mã nguồn lại được tổ chức như vậy cho **Use Case 06**.

---

## 1. Luồng chạy của Use Case 06 (Execution Flow)

Luồng chạy đi theo mô hình kiến trúc phân lớp chuẩn của Spring Boot (Layered Architecture):

```mermaid
sequenceDiagram
    autonumber
    actor Guest as Khách hàng (Frontend)
    participant Controller as RetreatPackageController
    participant Service as RetreatPackageServiceImpl
    participant Repo as RetreatPackageRepository
    participant DB as MS SQL Server (Database)

    Guest->>Controller: GET /api/packages?goal=Yoga%20%26%20Thi%E1%BB%81n
    Note over Controller: Tiếp nhận request & tham số 'goal'
    Controller->>Service: getPackagesByGoal("Yoga & Thiền")
    
    alt Có tham số goal
        Service->>Repo: findByGoal("Yoga & Thiền")
        Repo->>DB: SELECT * FROM retreat_package WHERE goal = ?
    else Không truyền goal (Lấy tất cả)
        Service->>Repo: findAll()
        Repo->>DB: SELECT * FROM retreat_package
    end

    DB-->>Repo: Danh sách bản ghi dữ liệu (Records)
    Repo-->>Service: Danh sách Entity (List<RetreatPackage>)
    
    Note over Service: Chuyển đổi dữ liệu:<br/>List<RetreatPackage> -> List<RetreatPackageDTO>
    
    Service-->>Controller: Danh sách DTOs (List<RetreatPackageDTO>)
    Controller-->>Guest: HTTP 200 OK + JSON Payload (Mảng các gói nghỉ dưỡng)
```

### Các bước chi tiết:
1. **Yêu cầu từ Client**: Trình duyệt gửi yêu cầu `GET` đến `/api/packages` (có kèm hoặc không kèm tham số truy vấn `goal` để lọc).
2. **Controller xử lý**: `RetreatPackageController` bắt được yêu cầu. Nếu có `goal`, nó gọi hàm dịch vụ lọc, ngược lại gọi hàm lấy toàn bộ.
3. **Nghiệp vụ (Service) xử lý**: `RetreatPackageServiceImpl` tiếp nhận yêu cầu, gọi tầng Repository tương ứng để truy vấn dữ liệu từ DB.
4. **Tương tác DB (Repository)**: `RetreatPackageRepository` thực thi truy vấn SQL thông qua Hibernate và trả về các đối tượng Java đại diện cho dữ liệu gốc (Entity).
5. **Ánh xạ dữ liệu (Data Mapping)**: Tầng Service chuyển đổi danh sách các Entity sang danh sách DTO để bảo vệ cấu trúc DB và định dạng đúng kiểu dữ liệu (chuyển đổi `imageUrl` thành `image`, ánh xạ ID đúng chuẩn).
6. **Phản hồi**: Controller đóng gói DTO vào `ResponseEntity.ok()` để tự động chuyển đổi thành dữ liệu JSON trả về cho Guest trên Frontend.

---

## 2. Mục đích của từng Class trong Codebase

| Tên Class | Tầng (Layer) | Mục đích / Vai trò |
| :--- | :--- | :--- |
| **`RetreatPackage`** | Entity (Data Model) | Ánh xạ trực tiếp 1-1 với cấu trúc bảng `retreat_package` trong SQL Server. Giúp Hibernate tự động ánh xạ dữ liệu quan hệ sang đối tượng Java. |
| **`RetreatPackageRepository`** | Repository (Data Access) | Giao tiếp trực tiếp với cơ sở dữ liệu. Nhờ kế thừa `JpaRepository`, nó cung cấp sẵn các phương thức CRUD (`save`, `findAll`, `findById`) và cho phép tự định nghĩa truy vấn tìm kiếm lọc theo `goal`. |
| **`RetreatPackageDTO`** | DTO (Data Transfer) | Đối tượng vận chuyển dữ liệu qua môi trường mạng. Nó định nghĩa cấu trúc dữ liệu gửi về Client sao cho khớp với tên biến và định dạng Frontend React mong muốn. |
| **`RetreatPackageService`** | Service (Interface) | Định nghĩa "hợp đồng" nghiệp vụ của Use Case (các chức năng mà hệ thống cung cấp) mà không quan tâm đến logic chi tiết bên dưới. |
| **`RetreatPackageServiceImpl`** | Service (Implementation) | Thực hiện chi tiết các nghiệp vụ đã định nghĩa ở Interface, bao gồm việc gọi Repository và thực hiện ánh xạ giữa Entity và DTO. |
| **`RetreatPackageController`** | Controller (API Layer) | Điểm tiếp nhận các yêu cầu HTTP bên ngoài, phân tích tham số từ Client và chuyển hướng xử lý đến Service. Đóng vai trò là cổng giao diện lập trình ứng dụng (REST API). |

---

## 3. Tại sao lại lập trình và thiết kế như thế? (Design Decisions)

### A. Sự phân tách giữa Entity và DTO
* **Lý do**: Không bao giờ nên trả trực tiếp `Entity` về cho Frontend.
* **Tác dụng**: 
  * Tránh lộ cấu trúc cơ sở dữ liệu bên dưới (Database Schema).
  * Giải quyết việc không trùng tên biến: Ví dụ trong DB thiết kế là `package_id` và `image_url` nhưng Frontend React lại dùng `id` và `image`. DTO đóng vai trò làm lớp đệm chuyển đổi mượt mà mà không cần đổi tên cột của DB.

### B. Giải pháp lưu trữ danh sách Highlights và Features bằng `@ElementCollection`
* **Lý do**: `highlights` (các điểm đặc trưng) và `features` (dịch vụ đi kèm) là danh sách nhiều chuỗi kí tự (List of Strings).
* **Tác dụng**:
  * Thay vì phải tạo thêm Entity riêng biệt gây phức tạp, `@ElementCollection` của JPA cho phép tự động tạo ra bảng phụ để lưu quan hệ 1-nhiều của danh sách chuỗi một cách tự động và tối giản.
  * Thiết lập `FetchType.EAGER` giúp tải nhanh các thuộc tính đi kèm này ngay khi tải thông tin gói nghỉ dưỡng để hiển thị tức thời cho người dùng.

### C. Sử dụng Service Interface
* **Lý do**: Thực hành nguyên tắc thiết kế hướng giao diện (Dependency Inversion) của SOLID.
* **Tác dụng**:
  * Giúp tầng Controller không bị phụ thuộc cứng vào cách triển khai cụ thể của Service.
  * Dễ dàng nâng cấp sau này (ví dụ: viết lớp Implementation mới lấy dữ liệu từ cache thay vì DB mà không cần sửa code của Controller) hoặc phục vụ viết Unit Test dễ dàng hơn thông qua việc Mock Service.

---

## 4. Tích hợp & Kết nối API giữa Frontend và Backend (Frontend Integration)

Để hoàn thiện Use Case 06 bằng dữ liệu thực tế thay vì dữ liệu giả lập (Mock Data), chúng tôi đã thực hiện các cải tiến tích hợp như sau:

### A. Đồng bộ Cơ sở dữ liệu với JPA Entity
* **Vấn đề ban đầu**: Bảng `retreat_package` trong [resort_spa_db.sql](file:///d:/ResortProject/su26-swp391-se2023-g3/Backend/src/main/resources/resort_spa_db.sql) ban đầu thiếu các cột `duration`, `goal`, `image_url` và thiếu 2 bảng phụ lưu danh sách đặc quyền/dịch vụ đi kèm là `retreat_package_highlights` và `retreat_package_features`, dẫn đến lỗi bất đồng bộ schema khi ứng dụng JPA truy vấn thực thể.
* **Giải pháp**: 
  * Cập nhật định nghĩa bảng `dbo.retreat_package` trong file [resort_spa_db.sql](file:///d:/ResortProject/su26-swp391-se2023-g3/Backend/src/main/resources/resort_spa_db.sql).
  * Tạo mới 2 bảng phụ để ánh xạ `@ElementCollection`: `dbo.retreat_package_highlights` và `dbo.retreat_package_features`.
  * Cập nhật dữ liệu mẫu (Seed data) đầy đủ cho các cột mới và các bảng phụ này để kiểm thử.

### B. Kết nối API thực tế tại Frontend React
* **Vị trí chỉnh sửa**: Tệp [RetreatPackages.jsx](file:///d:/ResortProject/su26-swp391-se2023-g3/src/pages/RetreatPackages.jsx).
* **Cách thực hiện**:
  1. Sử dụng thư viện HTTP client có sẵn `axiosClient` (được cấu hình với địa chỉ cơ sở `http://localhost:8080/api`).
  2. Dùng hook `useEffect` để bắt sự thay đổi của tab bộ lọc mục tiêu (`selectedGoal`).
  3. Gửi request `GET /packages?goal=...` (hoặc lấy tất cả nếu mục tiêu chọn là `"Tất cả"`).
  4. Lưu dữ liệu kết quả vào trạng thái `packagesList` để hiển thị lên giao diện.
  5. Thêm trạng thái `loading` để hiển thị spinner xoay tròn khi đang chờ phản hồi từ máy chủ.
  6. **Cơ chế Dự phòng (Fallback)**: Nếu máy chủ backend offline hoặc chưa có dữ liệu mẫu, hệ thống sẽ tự động dùng dữ liệu tĩnh Mock Data để đảm bảo giao diện hiển thị mượt mà không bị trắng trang.

