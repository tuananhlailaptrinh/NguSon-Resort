# UI/UX & STYLING GUIDELINES (QUY CHUẨN GIAO DIỆN & TRẢI NGHIỆM NGƯỜI DÙNG)

Tài liệu này định hình các quy tắc thiết kế giao diện, sử dụng màu sắc, typography và các tương tác người dùng đồng bộ trong hệ thống.

---

## 1. Thiết Kế Trực Quan (Visual Design)

* **Phong cách:** Hiện đại, sạch sẽ và tạo cảm giác thư giãn (phù hợp với resort và spa chăm sóc sức khỏe).
* **Màu sắc:** Sử dụng bảng màu hài hòa của resort đã được định nghĩa trong Design System (ví dụ: các tông màu xanh lá dịu mát, màu be thanh lịch, tránh sử dụng màu sắc chói hoặc quá gắt).
* **Typography:** Sử dụng các font chữ hiện đại như Inter, Roboto, hoặc Outfit từ Google Fonts. Không sử dụng font mặc định của trình duyệt.

---

## 2. Trải Nghiệm Người Dùng (UX Best Practices)

* **Trạng thái Loading:** Mọi thao tác tải dữ liệu bất đồng bộ từ API phải đi kèm với spinner, skeleton screen hoặc thanh trạng thái loading rõ ràng để người dùng biết hệ thống đang xử lý.
* **Xử lý Lỗi (Error Handling):** Khi API trả về lỗi hoặc có sự cố kết nối, giao diện phải hiển thị thông báo lỗi thân thiện dưới dạng Toast hoặc Banner dễ hiểu thay vì treo màn hình hoặc hiển thị lỗi code thô.
* **Validation đầu vào:** Form nhập liệu bắt buộc phải được kiểm tra (validate) định dạng ở client trước khi gửi request đi (ví dụ: kiểm tra định dạng email, số điện thoại, ngày check-in không được trước ngày hiện tại).
* **Responsive Layout:** Giao diện phải hiển thị tốt trên các kích thước màn hình phổ biến bao gồm điện thoại, máy tính bảng và máy tính để bàn.
