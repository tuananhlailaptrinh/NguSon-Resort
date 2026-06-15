# BÁO CÁO KHẮC PHỤC LỖI 403 FORBIDDEN & LỆCH CỔNG KHI THANH TOÁN VNPAY SANDBOX

Báo cáo này làm rõ lỗi **403 Forbidden** khi truy cập trang thanh toán (`/payment`) và lỗi điều hướng sau khi thanh toán VNPay do xung đột cổng chạy cục bộ (Port Conflict), kèm theo quy trình khắc phục chi tiết.

---

## 1. Triệu chứng & Hiện tượng lỗi (Symptoms)

1. **Lỗi 403 trên giao diện**:
   * Khi truy cập URL: `http://localhost:5174/payment?invoiceId=28&paymentType=DEPOSIT`
   * Màn hình hiển thị: `Lỗi 403: Forbidden. Vui lòng quay lại trang đặt phòng để tạo hóa đơn hợp lệ.`
2. **Lỗi lệch điều hướng (Redirect Mismatch)**:
   * Sau khi hoàn tất giả lập thanh toán trên cổng VNPay Sandbox, người dùng bị chuyển hướng về `http://localhost:5173/payment-result` thay vì cổng `5174` đang chạy thực tế.

---

## 2. Nguyên nhân gốc rễ (Root Cause Analysis)

### 2.1. Phân mảnh bộ nhớ cục bộ trình duyệt (Local Storage Port Isolation)
* Trình duyệt quản lý Local Storage và Session Storage theo **Origin** (gồm: `Protocol + Host + Port`). 
* Nếu người dùng đăng nhập tại `http://localhost:5173`, JWT Token sẽ được lưu cho Origin `localhost:5173`. 
* Khi chạy Frontend ở cổng `localhost:5174`, trình duyệt không thể truy xuất được JWT Token từ cổng `5173`. Frontend gửi yêu cầu API lên Backend kèm theo header trống (`Authorization: Bearer undefined` hoặc không có header).
* Do đó, Spring Security trả về lỗi **403 Forbidden** vì API yêu cầu quyền truy cập đã được xác thực (Authenticated).

### 2.2. Cấu hình cứng VNPay Redirect URL trong Backend
* Trong file cấu hình [application.properties](file:///c:/Users/Administrator/Videos/FontendFor_SWP391/05-Development/backend/src/main/resources/application.properties), cổng phản hồi sau thanh toán được cấu hình mặc định là:
  ```properties
  payment.vnpay.return-url=http://localhost:5173/payment-result
  ```
* VNPay Sandbox chỉ chấp nhận và chuyển hướng chính xác về URL đã đăng ký này. Nếu chạy Frontend ở bất kỳ cổng nào khác ngoài `5173`, luồng thanh toán sẽ bị đứt gãy.

### 2.3. Tiến trình ngầm chiếm dụng cổng (Port Collision)
* Khi nhà phát triển tắt cửa sổ CMD chạy Frontend nhưng không tắt triệt để tiến trình chạy ngầm của Node/Vite, cổng `5173` vẫn bị chiếm dụng.
* Khi chạy lệnh khởi động tiếp theo (`run.bat`), Vite tự động tăng số cổng lên `5174` để tránh xung đột, vô tình tạo ra các lỗi bảo mật và điều hướng trên.

---

## 3. Quy trình khắc phục & Phòng ngừa (Troubleshooting Guide)

Khi gặp lỗi **403** trên trang thanh toán, hãy thực hiện theo quy trình chuẩn hóa sau:

### Bước 1: Dọn dẹp các tiến trình ngầm (Kill Stale Processes)
Mở PowerShell (hoặc Terminal) và chạy lệnh sau để buộc tắt toàn bộ các tiến trình Node/Vite chạy ẩn:
```powershell
Stop-Process -Name node -Force -ErrorAction SilentlyContinue
```

### Bước 2: Khởi động lại hệ thống
1. Chạy lại file [run.bat](file:///c:/Users/Administrator/Videos/FontendFor_SWP391/run.bat) ở thư mục gốc của dự án.
2. Kiểm tra cửa sổ dòng lệnh để chắc chắn giao diện hiển thị:
   ```text
     ➜  Local:   http://localhost:5173/
   ```

### Bước 3: Đăng xuất và Đăng nhập lại (Nếu vẫn dính cache trình duyệt)
Nếu giao diện vẫn báo lỗi 403 do lưu cache cũ:
1. Click vào tên tài khoản ở góc phải màn hình, chọn **Đăng xuất**.
2. Thực hiện **Đăng nhập lại** ở cổng `5173` để nhận JWT Token mới khớp với cấu hình hệ thống.
