# PROJECT PLAN - NGŨ SƠN RESORT & SPA

## 1. Overview
Dự án **Ngũ Sơn Resort & Spa Management System (SMMS)** nhằm phát triển một hệ thống quản lý tích hợp toàn diện cho khu nghỉ dưỡng, bao gồm đặt phòng, lịch trình trị liệu spa/yoga, thực đơn bếp, báo cáo doanh thu và chăm sóc khách hàng.

## 2. Key Modules
* **Module 1 (Authentication & User Management):** Quản lý tài khoản, phân quyền hệ thống.
* **Module 2 (Room Booking & Check-in/out):** Quy trình đặt phòng, quản lý buồng phòng, thanh toán cọc và thanh toán cuối kỳ.
* **Module 3 (Spa, Yoga & Specialist Scheduling):** Lên lịch trị liệu, quản lý ca làm việc của chuyên gia và thông tin sức khỏe của khách.
* **Module 4 (Food & Allergy Management):** Thực đơn món ăn, quản lý dị ứng của khách và đơn hàng cho bếp.
* **Module 5 (Admin Revenue & Inventory Reports):** Báo cáo tài chính, thống kê doanh thu và quản lý kho.

## 3. Team Assignment
* **Nhóm phát triển:** Nhóm 3 - SE2023.
* **Quy trình làm việc:** Áp dụng mô hình Scrum ngắn hạn kết hợp với các chỉ dẫn phát triển AI-Driven Development.

## 4. Risk Management
* **Rủi ro 1: Bảo mật thông tin nhạy cảm (Passport, bệnh án).**
  - *Giải pháp:* Thực hiện mã hóa AES-256 đối với các trường thông tin này trước khi lưu DB.
* **Rủi ro 2: Lệch lịch trình của chuyên gia (Double Booking).**
  - *Giải pháp:* Ràng buộc chặt chẽ tại tầng Service và database indexes.
