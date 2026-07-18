# HƯỚNG DẪN THIẾT KẾ & TÍCH HỢP TÍNH NĂNG CHECK-IN BẰNG ẢNH GIẤY TỜ TỦY THÂN (CCCD / PASSPORT)
*(Tuân thủ bộ quy chuẩn thiết kế 00-Policy của dự án Resort Management)*

---

## 📌 1. TỔNG QUAN YÊU CẦU VÀ LUỒNG NGHIỆP VỤ

### 1.1 Mục tiêu
Thay thế hoàn toàn việc tiếp tân phải nhập thủ công Số CCCD / Passport của khách hàng và người phụ thuộc bằng tính năng **Tải ảnh hoặc Chụp ảnh trực tiếp từ Camera/Webcam** đối với Giấy tờ tùy thân. Hệ thống hỗ trợ xử lý linh hoạt theo từng loại giấy tờ:
- **Căn cước công dân (CCCD)**: Yêu cầu bắt buộc **2 ảnh** (Mặt trước + Mặt sau).
- **Hộ chiếu (Passport)**: Yêu cầu bắt buộc **1 ảnh** (Mặt chứa ảnh và thông tin cá nhân).

### 1.2 Luồng xử lý chi tiết tại Giao diện Check-in
1. **Khách chính (Primary Guest)**:
   - Chọn loại giấy tờ: **CCCD** hoặc **Passport**.
   - Bỏ hoàn toàn ô nhập liệu thủ công Số CCCD / Hộ chiếu.
   - Nếu chọn **CCCD**: Hiển thị 2 vị trí upload (Mặt trước & Mặt sau).
   - Nếu chọn **Passport**: Hiển thị 1 vị trí upload (Mặt trang thông tin).
   - Tại mỗi vị trí upload, Tiếp tân chọn 1 trong 2 hình thức:
     - **📷 Chụp ảnh**: Mở cửa sổ Webcam để chụp trực tiếp và lưu tạm dưới dạng File/Blob.
     - **📁 Chọn file**: Mở thư mục máy tính để chọn tệp tin ảnh (`.jpg`, `.png`, `.webp`).
2. **Khai báo Người đi cùng / Người phụ thuộc (Accompanying Guests)**:
   - Giữ nguyên các ô nhập liệu thủ công: **Họ và tên**, **Mối quan hệ**.
   - **Giữ nguyên logic Trẻ em đi cùng**: Nếu tích chọn `Là trẻ em`, hệ thống sẽ **miễn trừ hoàn toàn** yêu cầu chụp/tải ảnh giấy tờ tùy thân.
   - Nếu là **Người lớn đi cùng**:
     - Chọn Loại giấy tờ (**CCCD** hoặc **Passport**).
     - Hiển thị các vị trí upload/chụp ảnh ngay bên cạnh ô nhập thông tin người phụ thuộc (2 ảnh cho CCCD / 1 ảnh cho Passport).

---

## 🎯 2. QUYẾT ĐỊNH THIẾT KẾ VÀ KIẾN TRÚC CHÍNH THỨC (FINALIZED DECISIONS)

Dưới đây là các quyết định thiết kế đã được thống nhất cụ thể cho dự án:

1. ✅ **Loại bỏ ô nhập Số CCCD/Passport**:
   - Giao diện Check-in không còn hiển thị ô nhập liệu Số CCCD / Passport dạng văn bản. Chỉ bắt buộc gửi Ảnh giấy tờ tùy thân.
2. ✅ **Đóng gói dữ liệu dạng `Multipart/form-data` (Gửi 1 lần khi Submit)**:
   - Khi tiếp tân chụp ảnh hoặc chọn file từ máy tính, các tệp tin được lưu tạm dưới dạng `File` hoặc `Blob` object trong State của React.
   - Khi bấm nút **"Hoàn tất Check-in (Submit)"**, Frontend sẽ đóng gói toàn bộ thông tin chữ + các tệp tin ảnh vào một đối tượng `FormData` duy nhất và gửi qua request `Multipart/form-data`.
3. ✅ **Mục đích lưu trữ Ảnh (Không sử dụng OCR)**:
   - Hệ thống lưu trữ các tệp ảnh trực tiếp vào Server Local dự án để làm bằng chứng phục vụ việc khai báo lưu trú với cơ quan quản lý/công an. Không tích hợp OCR tự động đọc chữ.
4. ✅ **Quy định đối với Trẻ em**:
   - Trẻ em đi cùng hoàn toàn miễn giấy tờ tùy thân (Chỉ cần nhập Họ tên và tích chọn `Trẻ em`).

---

## 🛠️ 3. TUÂN THỦ QUY ƯỚC CSDL SQL SERVER & BẢO MẬT (00-POLICY COMPLIANCE)

### 3.1 Quy chuẩn Thiết kế Cơ sở dữ liệu (`DATABASE_CONVENTIONS.md`)
Hệ quản trị CSDL của dự án là **Microsoft SQL Server**. Tất cả các thuộc tính mới bắt buộc tuân thủ quy chuẩn đặt tên `lower_snake_case` và kiểu dữ liệu chuẩn:

#### 1. Bảng `room_booking` (Lưu thông tin Check-in Khách chính):
```sql
-- DDL Migration Script cho MS SQL Server
ALTER TABLE room_booking 
ADD document_type NVARCHAR(20) NULL,
    identity_front_image_url NVARCHAR(500) NULL,
    identity_back_image_url NVARCHAR(500) NULL;

-- Cột lưu số CCCD cũ chuyển thành nullable (cho phép NULL)
ALTER TABLE room_booking 
ALTER COLUMN identity_document NVARCHAR(50) NULL;
```

#### 2. Bảng `accompanying_guest` (Lưu thông tin Người đi cùng / Người phụ thuộc):
```sql
-- DDL Migration Script cho MS SQL Server
ALTER TABLE accompanying_guest 
ADD document_type NVARCHAR(20) NULL,
    identity_front_image_url NVARCHAR(500) NULL,
    identity_back_image_url NVARCHAR(500) NULL;

-- Ràng buộc khóa ngoại tuân thủ chuẩn FK_[Tên_Bảng_Con]_[Tên_Bảng_Cha]
-- FK_accompanying_guest_room_booking đã có sẵn trong hệ thống
```

### 3.2 Tuân thủ Chính sách Bảo mật Thông tin Nhạy cảm (`SECURITY_POLICY.md` & `AI_RULES.md`)
Ảnh Giấy tờ tùy thân (CCCD / Passport) là dữ liệu cá nhân nhạy cảm (PII). Việc xử lý và lưu trữ bắt buộc tuân thủ các quy định bảo mật:

1. **Phân quyền Truy cập (Authorization & Role Check)**:
   - Chỉ có người dùng mang Role `RECEPTIONIST`, `STAFF`, hoặc `ADMIN` đã qua xác thực JWT token mới được quyền gọi API xem ảnh giấy tờ.
   - Thư mục tĩnh `/uploads/documents/` không được để chế độ công khai hoàn toàn. Phải được bảo vệ thông qua Spring Security filter hoặc truy cập qua API endpoint kiểm tra Token.

2. **Chống Tải File Độc hại (Secure File Upload Validation)**:
   - **Đổi tên file an toàn**: Đổi tên gốc của tệp tin thành chuỗi ngẫu nhiên UUID (Ví dụ: `uuid-v4_front.jpg`) trước khi lưu đĩa cứng để ngăn chặn tấn công **Path Traversal** và trùng tệp tin.
   - **Kiểm tra MIME Type thực tế**: Kiểm tra `Content-Type` thực sự của tệp tin (chỉ chấp nhận `image/jpeg`, `image/png`, `image/webp`), chặn đứng các file thực thi nguy hiểm (`.exe`, `.jsp`, `.php`, `.sh`).

3. **Cấu hình Dung lượng & WebMvc trong Spring Boot**:
   - `application.properties`:
     ```properties
     spring.servlet.multipart.max-file-size=10MB
     spring.servlet.multipart.max-request-size=50MB
     ```
   - Class cấu hình Resource Mapping:
     ```java
     @Configuration
     public class WebMvcConfig implements WebMvcConfigurer {
         @Override
         public void addResourceHandlers(ResourceHandlerRegistry registry) {
             registry.addResourceHandler("/uploads/**")
                     .addResourceLocations("file:uploads/");
         }
     }
     ```

---

## 💻 4. CHI TIẾT XỬ LÝ GIAO DIỆN FRONTEND (REACT)

### 4.1 Tuân thủ Nguyên tắc UI/UX (`UI_UX_GUIDELINES.md`)
- **Trạng thái Loading & Alert Error**: Thêm hiệu ứng Spinner loading khi tiếp tân ấn submit check-in và hiển thị Alert lỗi rõ ràng nếu ảnh không hợp lệ.
- **Tính đồng bộ Design System**: Sử dụng màu sắc và style nguyên bản của dự án resort, không tự ý pha trộn các thư viện UI khác.

### 4.2 Code Mẫu Quản lý State & Đóng gói `FormData`
```javascript
// Minh họa cấu trúc FormData gửi từ Frontend React
const handleSubmitCheckIn = async () => {
  setLoading(true); // UX Loading state
  try {
    const formData = new FormData();
    
    // 1. DTO Metadata dưới dạng JSON string
    const checkInDTO = {
      bookingId: bookingId,
      documentType: primaryGuest.documentType, // 'CCCD' hoặc 'PASSPORT'
      nationality: primaryGuest.nationality,
      accompanyingGuests: accompanyingGuests.map(g => ({
        fullName: g.fullName,
        relationship: g.relationship,
        isChild: g.isChild,
        documentType: g.documentType
      }))
    };
    formData.append("data", new Blob([JSON.stringify(checkInDTO)], { type: "application/json" }));

    // 2. File ảnh Khách chính
    if (primaryGuest.frontFile) formData.append("primaryFrontImage", primaryGuest.frontFile);
    if (primaryGuest.backFile) formData.append("primaryBackImage", primaryGuest.backFile);

    // 3. File ảnh Người đi cùng (Mảng động)
    accompanyingGuests.forEach((guest, index) => {
      if (!guest.isChild) {
        if (guest.frontFile) formData.append(`acc_${index}_frontImage`, guest.frontFile);
        if (guest.backFile) formData.append(`acc_${index}_backImage`, guest.backFile);
      }
    });

    // 4. Gửi API với JWT Token
    await api.post('/api/v1/check-in', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });

    toast.success("Check-in thành công!");
  } catch (error) {
    toast.error(error.response?.data?.message || "Đã xảy ra lỗi khi Check-in");
  } finally {
    setLoading(false);
  }
};
```

### 4.3 Modal Camera & Xử lý Fallback Quyền Truy cập
- Trình duyệt gọi `navigator.mediaDevices.getUserMedia({ video: true })`.
- Nếu bị từ chối cấp quyền hoặc không có thiết bị webcam, giao diện tự động ẩn nút Chụp ảnh và chuyển tiêu điểm nhắc tiếp tân dùng nút **"📁 Chọn file từ máy tính"**.

---

## ⚙️ 5. XỬ LÝ BACKEND & LOGIC VALIDATION (SPRING BOOT)

### 5.1 Tuân thủ Chuẩn Kiến trúc Backend (`AI_RULES.md`)
- **Tách biệt phân lớp**: `CheckInController` chỉ nhận Request, `CheckInService` xử lý lưu file vật lý và lưu dữ liệu SQL Server.
- **Bắt lỗi với `BusinessException`**: Sử dụng ngoại lệ tùy chỉnh thay vì `try-catch` chung chung.

### 5.2 Controller & Service Implementation Pattern
```java
@RestController
@RequestMapping("/api/v1")
public class CheckInController {

    @Autowired
    private CheckInService checkInService;

    @PostMapping(value = "/check-in", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('RECEPTIONIST', 'STAFF', 'ADMIN')")
    public ResponseEntity<?> performCheckIn(
        @RequestPart("data") CheckInRequestDTO dto,
        @RequestPart(value = "primaryFrontImage", required = false) MultipartFile primaryFrontImage,
        @RequestPart(value = "primaryBackImage", required = false) MultipartFile primaryBackImage,
        MultipartHttpServletRequest request
    ) {
        checkInService.processCheckInWithImages(dto, primaryFrontImage, primaryBackImage, request);
        return ResponseEntity.ok(new ApiResponse(true, "Check-in thành công!"));
    }
}
```

### 5.3 Business Validation Rules trong Service
1. **Khách chính**:
   - Nếu `primaryFrontImage` trống -> Ném `BusinessException("Ảnh mặt trước giấy tờ của khách chính là bắt buộc", HttpStatus.BAD_REQUEST)`.
   - Nếu `documentType == "CCCD"` và `primaryBackImage` trống -> Ném `BusinessException("Ảnh mặt sau CCCD của khách chính là bắt buộc", HttpStatus.BAD_REQUEST)`.
2. **Người đi cùng (Accompanying Guests)**:
   - Nếu `isChild == true`: Bắt buộc nhập `fullName`, miễn kiểm tra file ảnh.
   - Nếu `isChild == false` (Người lớn đi cùng):
     - Bắt buộc nhập `fullName`.
     - Bắt buộc có file ảnh mặt trước (`acc_i_frontImage`).
     - Nếu `documentType == "CCCD"`: Bắt buộc có file ảnh mặt sau (`acc_i_backImage`).

---

## 👨‍💼 6. ĐIỀU CHỈNH TRANG QUẢN TRỊ ADMIN / STAFF (`ManageBookings` & Detail View)

### 6.1 Màn hình Chi tiết Check-in trong Admin
1. **Hiển thị Giấy tờ Khách chính**:
   - Hiển thị nhãn Loại giấy tờ (`CCCD` / `Passport`).
   - Hiển thị 2 khung thumbnail ảnh (Mặt trước / Mặt sau). Khi click vào thumbnail sẽ mở cửa sổ Lightbox Modal hiển thị ảnh phóng to sắc nét.
2. **Hiển thị Danh sách Người đi cùng / Người phụ thuộc**:
   - Hiển thị theo định dạng Bảng (Table):
     - Cột **Họ và tên**: Tên người phụ thuộc.
     - Cột **Phân loại**: *Trẻ em* / *Người lớn*.
     - Cột **Mối quan hệ**: (Họ hàng, Bạn bè, Vợ/Chồng,...).
     - Cột **Ảnh giấy tờ tùy thân**:
       - Đối với **Trẻ em**: Hiển thị thẻ Badge màu xanh nhạt *"Trẻ em (Miễn giấy tờ)"*.
       - Đối với **Người lớn**: Hiển thị Thumbnail ảnh 2 mặt (Mặt trước & Mặt sau) phân biệt bằng nhãn rõ ràng.

---

## 📑 7. LỘ TRÌNH THỰC HIỆN DỰ KIẾN (CHECKLIST SEEDING & MIGRATION)

- [ ] **Bước 1**: Chạy DDL SQL Migration bổ sung các cột `document_type`, `identity_front_image_url`, `identity_back_image_url` cho `room_booking` và `accompanying_guest` trên MS SQL Server theo `DATABASE_CONVENTIONS.md`.
- [ ] **Bước 2**: Cập nhật file SQL chính `SQL_DB_RESORT_SPA/resort_spa_db.sql` theo đúng quy trình quản lý CSDL của dự án.
- [ ] **Bước 3**: Cấu hình `WebMvcConfig` và cài đặt `spring.servlet.multipart.max-file-size` bảo mật trong `application.properties`.
- [ ] **Bước 4**: Xây dựng `FileStorageService` kiểm tra MIME Type, mã hóa UUID tên file và lưu vào `uploads/documents/`.
- [ ] **Bước 5**: Viết `CheckInService` xử lý `MultipartHttpServletRequest` linh hoạt và phân quyền `@PreAuthorize` theo `SECURITY_POLICY.md`.
- [ ] **Bước 6**: Phát triển UI React Component Camera + File Picker, áp dụng Loading & Error alert theo `UI_UX_GUIDELINES.md`.
- [ ] **Bước 7**: Cập nhật trang Admin View hiển thị Lightbox xem ảnh giấy tờ của khách và người phụ thuộc.
