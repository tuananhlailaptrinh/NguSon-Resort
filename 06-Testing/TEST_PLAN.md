# Test Plan - Ngu Son Resort & Spa Management System

Tài liệu này xác định chiến lược kiểm thử, phạm vi kiểm thử, và các kịch bản kiểm thử tự động & thủ công cho dự án.

---

## 1. Chiến Lược Kiểm Thử (Test Strategy)

Hệ thống được kiểm thử thông qua 4 cấp độ chính:
1. **Unit Testing (Kiểm thử đơn vị):** Kiểm tra tính đúng đắn của các Service logic, Converters, và Helper methods ở Backend độc lập với database bằng Mockito.
2. **Integration Testing (Kiểm thử tích hợp):** Kiểm tra sự kết hợp giữa Service, Repository và Database thực tế.
3. **Security Testing (Kiểm thử bảo mật):** Xác thực phân quyền truy cập API dựa trên JWT Token và vai trò của người dùng (RBAC).
4. **User Acceptance Testing (UAT - Kiểm thử chấp nhận):** Kiểm thử toàn bộ luồng nghiệp vụ trên giao diện React (Vite) từ Đặt phòng → Khai báo y tế → Tích hợp Menu F&B → Thanh toán VNPay.

---

## 2. Hướng Dẫn Chạy Test (Test Execution Guide)

### 2.1 Chạy Test Backend (Spring Boot)
Di chuyển vào thư mục backend và chạy lệnh Maven:
```bash
cd 05-Development/backend
.\apache-maven-3.9.6\bin\mvn.cmd test
```
*Để bỏ qua chạy test khi build:*
```bash
.\apache-maven-3.9.6\bin\mvn.cmd clean package -Dmaven.test.skip=true
```

### 2.2 Chạy Test Frontend (React/Vite)
Sử dụng công cụ kiểm thử thủ công qua trình duyệt hoặc công cụ test UI tự động nếu được thiết lập.

---

## 3. Cấu Trúc Tổ Chức Thư Mục Test
* [TEST_CASES/](file:///c:/Users/Administrator/Videos/FontendFor_SWP391/06-Testing/TEST_CASES/): Chứa các bộ test cases chi tiết theo Use Cases (Ví dụ: UC03, UC21-25).
* `UNIT_TESTS/` & `INTEGRATION_TESTS/`: Lưu mã nguồn test tự động tương ứng.
* `TEST_REPORTS/`: Nơi lưu trữ các kết quả chạy test và bằng chứng kiểm thử (Screenshots, logs).
