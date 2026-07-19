# ENGINEERING DOCUMENTATION STANDARD (EDS)
## Specification for Hybrid Intelligent Roster Scheduling System

| Field              | Value                            |
| :-------------------| :---------------------------------|
| **Document ID**    | SMMS-ROSTER-EDS-006              |
| **Version**        | 1.0                              |
| **Date**           | 2026-07-18                       |
| **Status**         | Approved                         |
| **Document Owner** | Pham Anh Tuan                    |
| **Author**         | Pham Anh Tuan            |
| **Reviewed by**    | Tech Lead                        |
| **Approved by**    | Principal Architect              |

---

## MỤC LỤC
1. [Tổng quan Hệ thống](#1-tổng-quan-hệ-thống)
2. [Ma trận Truy vết (Traceability Matrix)](#2-ma-trận-truy-vết-traceability-matrix)
3. [Kiến trúc Thực thể (Static Modeling)](#3-kiến-trúc-thực-thể-static-modeling)
4. [Quy trình Phân ca Tự động (Dynamic Algorithm)](#4-quy-trình-phân-ca-tự-động-dynamic-algorithm)
5. [Đặc tả REST API](#5-đặc-tả-rest-api)

---

## 1. Tổng quan Hệ thống
Tính năng **Hybrid Intelligent Roster** hỗ trợ việc lập lịch phân ca tự động cho các bộ phận vận hành resort. Thay vì Admin phải gán lịch thủ công hoặc xếp ngẫu nhiên dễ gây mâu thuẫn thời gian cá nhân của nhân sự, hệ thống cho phép:
*   Nhân viên tự gửi các ngày bận/không thể trực và ca trực ưu tiên.
*   Admin chạy thuật toán tối ưu xếp ca tự động một chạm tránh trùng lặp chéo.
*   Hoán đổi ca trực linh hoạt thông qua P2P Swap request và cập nhật tự động bảng phân ca gốc.

---

## 2. Ma trận Truy vết (Traceability Matrix)

| Requirement ID | Loại (BR/US) | Mô tả yêu cầu | Thành phần Code |
| :--- | :--- | :--- | :--- |
| **BR-RST-01** | Business Rule | Tránh trùng lịch làm việc: Nhân viên không được gán 2 ca trùng ngày. | `ShiftServiceImpl.generateWeeklyRoster()` |
| **BR-RST-02** | Business Rule | Tôn trọng ngày bận: Không gán ca vào ngày nhân viên đã đăng ký bận trong preferences. | `ShiftServiceImpl.generateWeeklyRoster()` |
| **BR-RST-03** | Business Rule | Hoán đổi ca trực: Khi Swap Request được duyệt, hệ thống tự động đổi người gán trên ca trực gốc. | `ShiftServiceImpl.approveSwapRequest()` |

---

## 3. Kiến trúc Thực thể (Static Modeling)

### Thực thể `Shift` (Ca trực)
*   `id`: Integer (PK, IDENTITY)
*   `name`: NVARCHAR(100) (Tên nhân sự được gán)
*   `role`: NVARCHAR(100) (Vai trò công việc)
*   `time`: NVARCHAR(100) (Thời gian ca trực: Sáng/Chiều/Đêm)
*   `department`: NVARCHAR(100) (Bộ phận làm việc)
*   `status`: NVARCHAR(50) (Trạng thái: Scheduled, Published, Checked-in, Absent)
*   `workDate`: NVARCHAR(50) (Ngày làm việc định dạng YYYY-MM-DD)

### Thực thể `ShiftPreference` (Nguyện vọng)
*   `id`: Integer (PK, IDENTITY)
*   `employeeName`: NVARCHAR(100) (Tên nhân viên)
*   `preferredShifts`: NVARCHAR(255) (Các ca làm mong muốn)
*   `unavailableDates`: NVARCHAR(255) (Các ngày bận nghỉ định dạng YYYY-MM-DD)

---

## 4. Quy trình Phân ca Tự động (Dynamic Algorithm)
Thuật toán gán ca trực thông minh thực hiện các bước sau:
1.  Nhận tham số đầu vào `startDate` và `endDate`.
2.  Lấy danh sách toàn bộ nhân viên hoạt động thuộc vai trò `STAFF` và `THERAPIST`.
3.  Lặp qua từng ngày trong khoảng thời gian chỉ định:
    *   Truy vấn nguyện vọng làm việc (`ShiftPreference`) của nhân sự.
    *   Nếu ngày hiện tại trùng với ngày bận trong nguyện vọng -> Loại trừ nhân viên này khỏi danh sách gán ca của ngày đó.
    *   Tự động xác định ca trực phù hợp nhất dựa trên ca ưu tiên hoặc ca trực mặc định của vai trò (Lễ tân -> Ca Sáng, Therapist -> Ca Chiều, Kỹ thuật viên -> Ca Đêm).
    *   Kiểm tra tránh trùng lặp ca làm cho cùng một người trong ngày.
    *   Tạo bản ghi ca trực mới với trạng thái bản nháp (`Scheduled`).

---

## 5. Đặc tả REST API
*   `GET /api/shifts?startDate={date}&endDate={date}`: Lấy danh sách ca trực theo khoảng ngày.
*   `POST /api/shifts/generate?startDate={date}&endDate={date}`: Chạy thuật toán tự động phân ca.
*   `POST /api/shifts/publish?startDate={date}&endDate={date}`: Công bố ca trực và gửi email thông báo tự động cho nhân viên.
*   `GET /api/shifts/preferences`: Xem nguyện vọng ca trực của user đang đăng nhập.
*   `POST /api/shifts/preferences`: Đăng ký ca trực mong muốn & ngày bận.
