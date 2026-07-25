# EDS - UC26: Điểm danh học viên & Ghi chú thể trạng ca trị liệu (Student Attendance & Treatment Session Notes)

## 1. Mô Tả Nghiệp Vụ (Use Case Specification)
Chuyên viên trị liệu (Spa Therapist, Yoga Instructor, Physio Specialist) thực hiện việc quản lý buổi học/trị liệu của khách lưu trú:
- **Điểm danh học viên**: Chuyên viên cập nhật trạng thái tham gia của khách (từ `CONFIRMED` -> `IN_PROGRESS` -> `COMPLETED` hoặc `CANCELLED`/`NO_SHOW`).
- **Ghi chú thể trạng**: Chuyên viên nhập thông tin ghi chú về thể trạng vật lý của khách sau/trong buổi tập.
- **Bảo mật thông tin**: Ghi chú y tế/thể trạng được mã hóa tự động ở mức Database (tuân thủ Nghị định 13/2023/NĐ-CP và GDPR) và lưu trữ trong hồ sơ bệnh án/sức khỏe (`MedicalProfile`) của khách.

## 2. Đặc Tả Kỹ Thuật (Technical Specification)
- **API Endpoints**:
  - `PATCH /v1/spa-bookings/{id}/status?status={status}` (Cập nhật trạng thái điểm danh)
  - `PATCH /v1/spa-bookings/{id}/notes` (Cập nhật ghi chú thể trạng vật lý)
- **Database Tables**:
  - `spa_booking` (`spa_booking_id`, `status`, `start_datetime`, `end_datetime`, `user_id`, `therapist_id`, `room_booking_id`)
  - `medical_profile` (`medical_profile_id`, `user_id`, `physical_condition_encrypted`) - Trường `physical_condition_encrypted` được mã hóa tự động bằng `AesEncryptor.class`.

## 3. Quy Trình Luồng Dữ Liệu (Sequence Diagram)
```mermaid
sequenceDiagram
    actor Specialist as Chuyên viên (KTV/HLV)
    participant Client as Frontend SPA Client
    participant Controller as SpaBookingController
    participant Service as SpaBookingServiceImpl
    participant MedRepo as MedicalProfileRepository
    participant DB as Database (Encrypted)

    Specialist->>Client: Nhập ghi chú & bấm "Lưu ghi chú"
    Client->>Controller: PATCH /v1/spa-bookings/{id}/notes { notes }
    Controller->>Service: updateSessionNotes(bookingId, notes, therapistId)
    Service->>MedRepo: findByUserUserId(guestId)
    alt Profile exists
        Note over Service: Set physicalConditionEncrypted = notes
    else Profile does not exist
        Note over Service: Create new MedicalProfile
    end
    Service->>MedRepo: save(profile)
    Note over DB: AesEncryptor encrypts notes automatically
    MedRepo->>DB: INSERT/UPDATE medical_profile
    Service-->>Controller: void (Success)
    Controller-->>Client: 200 OK (Thành công)
    Client-->>Specialist: Hiển thị thông báo đã lưu thành công
```

---

# TDD - UC26: Điểm danh học viên & Ghi chú thể trạng ca trị liệu

## 1. Kịch Bản Kiểm Thử (Test Cases)

### `ATTEND-TC-001` — Cập nhật ghi chú thể trạng thành công bởi Chuyên viên phụ trách
- **Input**: `bookingId = 1`, `notes = "Đau khớp gối nhẹ sau chấn thương thể thao"`, đăng nhập bằng tài khoản Chuyên viên phụ trách ca hẹn đó.
- **Expected**: Trả về `200 OK`. Dữ liệu trong bảng `medical_profile` được cập nhật và mã hóa an toàn.

### `ATTEND-TC-002` — Cập nhật ghi chú thất bại do sai Chuyên viên phụ trách (Forbidden)
- **Input**: `bookingId = 1`, `notes = "Thử cập nhật"`, đăng nhập bằng tài khoản Chuyên viên khác không được phân công cho ca này.
- **Expected**: Trả về `403 Forbidden` kèm thông báo lỗi bản quyền phân công.

### `ATTEND-TC-003` — Cập nhật trạng thái điểm danh buổi trị liệu (CONFIRMED -> IN_PROGRESS -> COMPLETED)
- **Input**: Gửi request `PATCH /v1/spa-bookings/1/status?status=IN_PROGRESS`.
- **Expected**: Trả về `200 OK`. Trạng thái của booking cập nhật thành `IN_PROGRESS`.

## 2. Kết Quả Xác Minh (Verification Result)
- **Backend Tests**: `SpaBookingControllerTest`, `SpaBookingServiceImplTest` -> `PASS`
- **Frontend Verification**: UI màn hình chi tiết ca trị liệu `SessionDetails.jsx` -> Tích hợp & hoạt động ổn định trên cả 3 dashboard.
