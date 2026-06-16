# STRICT AI CODING RULES & INSTRUCTIONS (BỘ QUY TẮC PHÁT TRIỂN DÀNH CHO AI)

> [!IMPORTANT]
> **BẮT BUỘC ĐỐI VỚI TẤT CẢ AGENT AI:** Tập tin này chứa các quy tắc thiết kế hệ thống và lập trình vô cùng nghiêm ngặt cho dự án. Bạn **PHẢI** đọc tệp này trước khi thực hiện bất kỳ hoạt động đọc/viết mã nguồn nào. Việc vi phạm các quy tắc này sẽ trực tiếp dẫn đến thất bại trong kiểm duyệt code.

---

## 1. Nguyên Tắc Hoạt Động Của AI (AI Agent Core Directives)

* **Ưu tiên kiểm tra tài liệu:** Trước khi đề xuất hoặc viết bất kỳ mã nguồn nào, AI bắt buộc phải đọc kỹ các tài liệu trong các thư mục sau theo thứ tự:
  - `00-Policy/` (Quy tắc lập trình và quy trình)
  - `01-Planning/` (Kế hoạch phát triển dự án)
  - `02-Requirement/` (Yêu cầu nghiệp vụ)
  - `03-Design/` (Thiết kế hệ thống và cơ sở dữ liệu)
* **Không sửa đổi tài liệu Yêu cầu & Thiết kế:** AI tuyệt đối không được sửa đổi tài liệu Requirement (`02-Requirement`) hoặc Design (`03-Design`) nếu không được sự đồng ý và phê duyệt rõ ràng từ người dùng.
* **Yêu cầu Báo cáo khi Triển khai:** Mỗi khi hoàn thành một task lập trình/triển khai, AI phải viết báo cáo chi tiết và lưu tại `04-Implement/IMPLEMENTATION_REPORTS/`.
* **Cập nhật Changelog:** AI phải cập nhật changelog của dự án (`04-Implement/CHANGE_LOGS/`) sau mỗi lần thực hiện thay đổi thành công.
* **Yêu cầu Tài liệu Migration CSDL:** Mọi thay đổi về Database Schema hoặc dữ liệu khởi tạo phải đi kèm với file script SQL migration và tài liệu báo cáo migration lưu tại `04-Implement/DATABASE_MIGRATION_REPORTS/`.
* **Sử dụng cấu hình từ .env:** Tất cả các tham số cấu hình nhạy cảm hoặc biến môi trường phải được đọc từ file `.env` (thông qua `.env.example` để làm mẫu). Tuyệt đối không hardcode API URL, DB URL, JWT secrets, credentials... trong mã nguồn.
* **Không hardcode Secrets:** Tuyệt đối không lưu các khóa bí mật (secrets), mật khẩu, token thật vào mã nguồn hoặc tài liệu markdown công khai.
* **Chạy kiểm thử trước khi hoàn thành:** AI bắt buộc phải chạy các lệnh build và test tự động ở local để xác minh tính đúng đắn trước khi báo cáo hoàn thành cho người dùng.
* **Bảo toàn chú thích & Logic cũ:** Tuyệt đối không xóa các chú thích (comments), tài liệu API (Javadoc), hoặc cấu hình logging cũ không liên quan trực tiếp đến task được giao.

---

## 2. Tiêu Chuẩn Phát Triển Backend (Spring Boot + SQL Server)

* **Thiết kế Cơ sở dữ liệu và Entity:** Kiểu dữ liệu trong Entity của Java phải khớp 100% với DDL trong schema database.
* **Số thập phân tài chính:** Bắt buộc sử dụng `BigDecimal` kèm theo chỉ số làm tròn cụ thể (Ví dụ: `RoundingMode.HALF_UP`) cho mọi trường tài chính. Không dùng `float` hay `double`.
* **Trạng thái đồng bộ:** Khi cập nhật trạng thái thực thể cha (như `Invoice` được đánh dấu `PAID`), bắt buộc phải cập nhật đồng bộ các thực thể liên quan (như `RoomBooking` đổi sang `CONFIRMED`).
* **Tách biệt phân lớp:**
  - Controller chỉ chịu trách nhiệm nhận request, kiểm tra định dạng đầu vào cơ bản (validation), và trả về ResponseEntity.
  - Service chịu trách nhiệm xử lý toàn bộ logic nghiệp vụ, tính toán tài chính và chuyển đổi thực thể (Entity <-> DTO).
* **Xử lý Ngoại lệ (Exceptions):**
  - Không bắt lỗi kiểu chung chung `try { ... } catch (Exception e)` trừ khi thực sự cần ghi log hoặc ném lại.
  - Luôn sử dụng `BusinessException` được cấu hình kèm theo HTTP Status thích hợp (ví dụ: `404 Not Found`, `409 Conflict`, `400 Bad Request`).

---

## 3. Tiêu Chuẩn Phát Triển Frontend (React + Vite)

* **Tích hợp API thực tế:** Không được lạm dụng mock data trên giao diện. Khi thực hiện thanh toán hoặc đặt phòng, frontend bắt buộc phải gửi request đến API backend tương ứng.
* **Trải nghiệm người dùng (UX/UI):**
  - Giao diện phải đồng bộ với Design System mặc định của resort. Tránh tự ý pha trộn các thư viện UI khác nhau (chỉ dùng các thành phần Vanilla CSS được thiết kế riêng).
  - Trạng thái tải dữ liệu (Loading) và thông báo lỗi (Error alerts) phải được thiết kế chi tiết để người dùng không cảm thấy ứng dụng bị treo.

---

## 4. Bảo Mật & Tuân Thủ Pháp Lý

* **Mã hóa dữ liệu nhạy cảm:** Hồ sơ bệnh lý (`physical_condition_encrypted`) và thông tin Hộ chiếu/CCCD (`id_passport_encrypted`) bắt buộc phải được mã hóa dạng AES-256 trước khi lưu xuống SQL Server để bảo mật thông tin cá nhân của khách hàng.
* **Xác thực và ủy quyền:** Các API nhạy cảm phải luôn kiểm tra quyền hạn của User (ví dụ: chỉ `MANAGER` mới được xem báo cáo doanh thu, chỉ `RECEPTIONIST` mới được cập nhật trạng thái tiền mặt hóa đơn).
