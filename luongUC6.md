# Luồng Xử Lý Hiển Thị & Lọc Gói Trị Liệu Sức Khỏe (UC6 - Retreat Packages)

Tài liệu này giải thích chi tiết luồng chạy từ Giao diện (React Frontend) qua API, đến Bộ xử lý (Spring Boot Backend) và Cơ sở dữ liệu (SQL Server) đối với chức năng hiển thị và tìm kiếm/lọc các gói trị liệu sức khỏe, kèm theo số dòng chính xác trong mã nguồn.

---

## 1. Sơ đồ Luồng Hoạt Động (Execution Flow Diagram)

```mermaid
sequenceDiagram
    autonumber
    actor User as Khách hàng
    participant FE_UI as Spa.jsx (React)
    participant FE_API as api.js (Fetch)
    participant BE_Ctrl as MasterDataController (Java)
    participant BE_Svc as MasterDataServiceImpl (Java)
    participant BE_Repo as RetreatPackageRepository (JPA)
    participant DB as SQL Server (ResortSpaDB)

    User->>FE_UI: Chọn tab "Gói Trị Liệu" / Click chọn bộ lọc
    FE_UI->>FE_API: Gọi filterRetreatPackages(filters)
    FE_API->>BE_Ctrl: HTTP GET /api/retreat-packages/filter?healthGoal=...
    BE_Ctrl->>BE_Svc: Gọi masterDataService.filterPackages(filterDTO)
    BE_Svc->>BE_Repo: Gọi findByStatus("ACTIVE")
    BE_Repo->>DB: SELECT * FROM retreat_packages WHERE status = 'ACTIVE'
    DB-->>BE_Repo: Trả về danh sách Entity
    BE_Repo-->>BE_Svc: Trả về List<RetreatPackage>
    Note over BE_Svc: 1. Map Entity sang DTO & Phân loại Health Goal<br/>2. Lọc theo Keyword, Price, Duration<br/>3. Sắp xếp tăng dần theo giá
    BE_Svc-->>BE_Ctrl: Trả về List<RetreatPackageDTO> đã lọc & sắp xếp
    BE_Ctrl-->>FE_API: Phản hồi JSON (200 OK)
    FE_API-->>FE_UI: Cập nhật state (packages)
    FE_UI-->>User: Hiển thị danh sách các Gói trị liệu lên màn hình
```

---

## 2. Chi Tiết Luồng Chạy & Vị Trí Dòng Code

### Bước 1: Gửi Yêu Cầu từ Frontend (React)
* **Khai báo States quản lý bộ lọc và dữ liệu**:
  * **File**: [Spa.jsx](file:///d:/ResortManageNew/05-Development/frontend/src/pages/Spa.jsx#L64-L76) (Dòng 64 đến 76)
* **Xử lý gọi API khi thay đổi bộ lọc**:
  * **File**: [Spa.jsx](file:///d:/ResortManageNew/05-Development/frontend/src/pages/Spa.jsx#L92-L105) (Dòng 92 đến 105)
  * **Đoạn mã thực thi**:
    ```javascript
    useEffect(() => {
      if (activeTab === "packages") {
        setPackagesLoading(true);
        masterDataApi.filterRetreatPackages(filters)
          .then((data) => {
            setPackages(data);
            setPackagesLoading(false);
          })
          .catch((err) => {
            setPackagesError(err.message || "Không thể tải danh sách gói trị liệu.");
            setPackagesLoading(false);
          });
      }
    }, [activeTab, filters]);
    ```
* **Chuyển đổi Filters thành Query Parameters và fetch**:
  * **File**: [api.js](file:///d:/ResortManageNew/05-Development/frontend/src/api.js#L163-L169) (Dòng 163 đến 169)
  * **Đoạn mã thực thi**:
    ```javascript
    filterRetreatPackages: (params) => {
      const query = Object.keys(params || {})
        .filter(k => params[k] !== undefined && params[k] !== null && params[k] !== "")
        .map(k => `${encodeURIComponent(k)}=${encodeURIComponent(params[k])}`)
        .join("&");
      return apiRequest(`/retreat-packages/filter?${query}`);
    }
    ```

---

### Bước 2: Nhận & Điều Hướng Yêu Cầu ở Controller (Spring Boot)
* **Nhận yêu cầu HTTP GET**:
  * **File**: [MasterDataController.java](file:///d:/ResortManageNew/05-Development/backend/src/main/java/fu/se/smms/controller/MasterDataController.java#L108-L124) (Dòng 108 đến 124)
  * **Đoạn mã thực thi**:
    ```java
    @GetMapping("/retreat-packages/filter")
    public ResponseEntity<List<RetreatPackageDTO>> filterPackagesGet(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String healthGoal,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) Integer maxDurationDays) {

        PackageFilterRequest filter = new PackageFilterRequest();
        filter.setKeyword(keyword);
        filter.setHealthGoal(healthGoal);
        filter.setMinPrice(minPrice);
        filter.setMaxPrice(maxPrice);
        filter.setMaxDurationDays(maxDurationDays);

        return ResponseEntity.ok(masterDataService.filterPackages(filter));
    }
    ```
* **Nhận yêu cầu HTTP POST** *(Để phòng ngừa trường hợp gửi bộ lọc phức tạp bằng Body)*:
  * **File**: [MasterDataController.java](file:///d:/ResortManageNew/05-Development/backend/src/main/java/fu/se/smms/controller/MasterDataController.java#L130-L134) (Dòng 130 đến 134)

---

### Bước 3: Tầng Nghiệp Vụ (Service Layer)
* **Xử lý logic Lọc và Sắp Xếp**:
  * **File**: [MasterDataServiceImpl.java](file:///d:/ResortManageNew/05-Development/backend/src/main/java/fu/se/smms/service/impl/MasterDataServiceImpl.java#L98-L138) (Dòng 98 đến 138)
  * **Đoạn mã thực thi**:
    ```java
    @Override @Transactional(readOnly = true)
    public List<RetreatPackageDTO> filterPackages(PackageFilterRequest filter) {
        String keyword    = (filter != null && StringUtils.hasText(filter.getKeyword()))
                            ? filter.getKeyword().trim().toLowerCase() : null;
        String healthGoal = (filter != null && StringUtils.hasText(filter.getHealthGoal()))
                            ? filter.getHealthGoal().toUpperCase().trim() : null;

        List<RetreatPackage> activeList = retreatPackageRepository.findByStatus("ACTIVE");

        return activeList.stream()
                .map(this::toPackageDTO)
                .filter(dto -> {
                    if (healthGoal != null && !healthGoal.equals(dto.getHealthGoal())) {
                        return false;
                    }
                    if (keyword != null) {
                        String name = dto.getName() != null ? dto.getName().toLowerCase() : "";
                        String desc = dto.getDescription() != null ? dto.getDescription().toLowerCase() : "";
                        if (!name.contains(keyword) && !desc.contains(keyword)) {
                            return false;
                        }
                    }
                    if (filter != null) {
                        if (filter.getMinPrice() != null && dto.getPrice() != null && dto.getPrice().compareTo(filter.getMinPrice()) < 0) {
                            return false;
                        }
                        if (filter.getMaxPrice() != null && dto.getPrice() != null && dto.getPrice().compareTo(filter.getMaxPrice()) > 0) {
                            return false;
                        }
                        if (filter.getMaxDurationDays() != null && dto.getDurationDays() != null && dto.getDurationDays() > filter.getMaxDurationDays()) {
                            return false;
                        }
                    }
                    return true;
                })
                .sorted((a, b) -> {
                    if (a.getPrice() == null) return 1;
                    if (b.getPrice() == null) return -1;
                    return a.getPrice().compareTo(b.getPrice());
                })
                .collect(Collectors.toList());
    }
    ```
* **Chuyển đổi Entity sang DTO và gán nhãn mục tiêu sức khỏe (Health Goal)**:
  * **File**: [MasterDataServiceImpl.java](file:///d:/ResortManageNew/05-Development/backend/src/main/java/fu/se/smms/service/impl/MasterDataServiceImpl.java#L251-L285) (Dòng 251 đến 285)

---

### Bước 4: Tầng Truy Vấn Cơ Sở Dữ Liệu (Repository Layer)
* **Khai báo phương thức truy vấn danh sách ACTIVE**:
  * **File**: [RetreatPackageRepository.java](file:///d:/ResortManageNew/05-Development/backend/src/main/java/fu/se/smms/repository/RetreatPackageRepository.java#L15) (Dòng 15)
  * **Đoạn mã thực thi**:
    ```java
    List<RetreatPackage> findByStatus(String status);
    ```
  * **SQL thực tế sinh ra**:
    ```sql
    SELECT package_id, name, description, duration_days, price, includes, status, created_at 
    FROM retreat_packages 
    WHERE status = 'ACTIVE';
    ```
