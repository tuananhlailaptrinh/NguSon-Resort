# TEST-DRIVEN DEVELOPMENT SPECIFICATION – ROSTER SHIFT SCHEDULING
## Đặc tả Kiểm thử Hướng Phát triển: Roster & Shift Scheduling System

*   **Document ID**: SMMS-ROSTER-TDD-006
*   **Version**: 1.0
*   **Date**: 2026-07-18
*   **Status**: Approved
*   **Standard**: ISO/IEC/IEEE 29119-3:2021 aligned
*   **Author**: Antigravity AI Agent

---

## 1. Logic Issues Resolved

| # | Spec gốc (sai / thiếu) | Thực tế áp dụng | Giải pháp kiểm thử |
| :--- | :--- | :--- | :--- |
| **L1** | Ca trực thiếu ngày cụ thể, không xếp lịch cho ngày tương lai được. | Thêm cột `work_date` vào thực thể `Shift`. | Test case kiểm tra tính chính xác của trường `workDate` khi truy vấn. |
| **L2** | Tự động phân ca có thể gán trùng người làm nhiều ca cùng ngày. | Chặn gán trùng trong thuật toán phân ca. | Test case xác nhận không có nhân viên nào bị phân trùng ca trong một ngày. |
| **L3** | Nguyện vọng bận của nhân viên bị bỏ qua. | Thuật toán quét danh sách bận của `ShiftPreference` trước khi gán. | Test case giả lập nhân viên đăng ký bận ngày cụ thể và xác thực thuật toán không xếp lịch cho họ ngày đó. |

---

## 2. Kịch bản Kiểm thử Chi tiết (Test Cases)

### `RST-TC-001` — Đăng ký nguyện vọng trực ca
*   **Pre-conditions**: Tài khoản `thu.le@ngusonresort.com` đăng nhập thành công.
*   **Input**: Request cập nhật preference: `preferredShifts = "Ca Sáng"`, `unavailableDates = "2026-07-21"`.
*   **Expected Result**: Lưu thành công, API trả về mã `200 OK` chứa thông tin nguyện vọng đã cập nhật.

### `RST-TC-002` — Tự động xếp ca trực theo nguyện vọng
*   **Pre-conditions**: Dữ liệu seed nhân viên sẵn sàng. `Lê Thị Thu` đăng ký bận ngày `2026-07-21`.
*   **Input**: Gọi API phân ca tự động từ `2026-07-20` đến `2026-07-22`.
*   **Expected Result**:
    *   `Lê Thị Thu` được xếp ca trực vào ngày `2026-07-20` và `2026-07-22`.
    *   Không có ca trực nào gán cho cô ấy vào ngày bận `2026-07-21`.
    *   Ca làm việc ưu tiên của cô ấy khớp với nguyện vọng.

### `RST-TC-003` — Đồng bộ hóa cập nhật khi đổi ca (Swap Shift)
*   **Pre-conditions**: Có yêu cầu đổi ca ở trạng thái `Pending` từ `Lê Thị Thu` hoán đổi cùng `Nguyễn Văn Huy` ngày `2026-05-26`.
*   **Input**: Admin duyệt (Approve) yêu cầu này qua API `/shifts/swap-requests/{id}/approve`.
*   **Expected Result**:
    *   Yêu cầu chuyển trạng thái sang `Approved`.
    *   Tên nhân sự được gán trên ca trực gốc chuyển từ `Lê Thị Thu` sang `Nguyễn Văn Huy`.
    *   Email thông báo tự động được gửi thành công đến cả hai nhân viên.

---

## 3. Chạy Kiểm thử
Các test case này được hiện thực hóa trong file test tích hợp `ShiftServiceTest.java` và được chạy tự động thông qua Maven test suite.
