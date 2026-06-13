# Project Plan - Ngu Son Resort & Spa Management System

Dự án phát triển Hệ thống Quản lý Nghỉ dưỡng & Spa Ngự Sơn (Ngu Son Resort & Spa Management System - SWP391).

---

## 1. Mục Tiêu Dự Án (Project Goals)
Xây dựng một nền tảng quản lý toàn diện cho khu nghỉ dưỡng và spa, tập trung vào:
- Trải nghiệm đặt phòng và đặt gói trị liệu spa cao cấp của khách hàng.
- Quy trình kiểm tra hồ sơ sức khỏe và cam kết an toàn theo Nghị định 356/2025/NĐ-CP.
- Quản lý thanh toán tích hợp VNPay và đối soát doanh thu.
- Tối ưu hóa vận hành nội bộ giữa các bộ phận: Tiếp tân, Chuyên gia Spa, Đầu bếp, Chuyên gia Vật lý trị liệu.

---

## 2. Kế Hoạch Lộ Trình (Roadmap & Milestones)

| Phase | Milestone | Deliverables | Status |
|---|---|---|---|
| Phase 1 | Khởi động & Đặc tả | Tài liệu SRS, Sơ đồ thực thể ERD, Thiết kế giao diện Mockup | Completed |
| Phase 2 | Phát triển các Module cốt lõi | Module 1 (Auth), Module 2 (Booking & Rooms), Module 3 (Spa Services) | Completed |
| Phase 3 | Phát triển nâng cao | Module 4 (Kitchen/Meal Plan), Module 5 (Payment & Checkout - VNPay) | Completed |
| Phase 4 | Tích hợp & Kiểm thử | Tích hợp liên module, viết Unit test, UAT | Completed |
| Phase 5 | Tái cấu trúc & Bàn giao | Sắp xếp cấu trúc thư mục AI-Driven, dọn dẹp biến môi trường | **In Progress** |

---

## 3. Phân Chia Công Việc (Work Breakdown Structure - WBS)

### Module 1: Authentication & User Management
- UC01: Đăng nhập hệ thống (Staff, Chef, Therapist, Guest)
- UC02: Đăng ký tài khoản khách hàng
- UC03: Đăng xuất & Quản lý phiên làm việc

### Module 2: Room & Villa Management
- UC04: Xem danh sách phòng & villa trống
- UC05: Đặt phòng & villa
- UC06: Quản lý thông tin phòng (Staff)

### Module 3: Spa Service & Therapy Management
- UC07: Đặt lịch trị liệu spa
- UC08: Kiểm tra hồ sơ sức khỏe & lấy ý kiến đồng thuận (Nghị định 356)
- UC09: Gán lịch cho chuyên gia trị liệu

### Module 4: F&B Kitchen Management
- UC10: Chọn thực đơn dinh dưỡng đi kèm gói phòng
- UC11: Quản lý trạng thái chuẩn bị bữa ăn (Chef)

### Module 5: Checkout & Analytics
- UC21: Tổng hợp hóa đơn đặt phòng, dịch vụ spa, bữa ăn
- UC22: Thanh toán trực tuyến qua cổng VNPay (Đặt cọc 30% và thanh toán số dư)
- UC23: Gửi phản hồi sau kỳ nghỉ (Feedback)
- UC24: Báo cáo doanh thu theo tháng/năm
- UC25: Báo cáo tỷ lệ lấp đầy phòng (Occupancy Rate)

---

## 4. Quản Trị Rủi Ro (Risk Management)

| Rủi ro | Mức độ | Biện pháp giảm thiểu |
|---|---|---|
| Mất kết nối cổng thanh toán VNPay Sandbox | Cao | Triển khai cơ chế ghi nhận log giao dịch chi tiết, tạo luồng thanh toán cash fallback |
| Sai số tính toán hóa đơn khi cộng gộp | Trung bình | Viết Unit test bao phủ toàn bộ các trường hợp tính tổng tiền, thuế VAT, dịch vụ |
| Rò rỉ thông tin sức khỏe khách hàng | Cao | Mã hóa AES-256 các trường dữ liệu nhạy cảm trong DB trước khi lưu |
