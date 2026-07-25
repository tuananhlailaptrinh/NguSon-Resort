# 🌿 BÁO CÁO PHẠM VI DỰ ÁN (PROJECT SCOPE REPORT)
## Hệ thống Quản lý Vận hành Ngũ Sơn Resort & Spa (SMMS)
> **Dự án:** SWP391 - Nhóm SE2023-G3 (SU2026)  
> **Tài liệu tham chiếu chính:** [PROJECT_INDEX.md](file:///c:/Users/Administrator/Videos/FontendFor_SWP391/PROJECT_INDEX.md) | [README.md](file:///c:/Users/Administrator/Videos/FontendFor_SWP391/README.md) | [SUMMARY.md](file:///c:/Users/Administrator/Videos/FontendFor_SWP391/01-Planning/SUMMARY.md)

---

## I. Giới thiệu chung về Dự án
Hệ thống **Ngũ Sơn Resort & Spa Management System (SMMS)** (hay còn gọi là *Xoai Aura Retreat*) là một nền tảng quản lý vận hành chuyên biệt cho các resort nghỉ dưỡng kết hợp trị liệu sức khỏe (wellness resort). Mục tiêu của dự án là số hóa toàn bộ quy trình tiếp đón, lưu trú, đặt lịch trị liệu, điều phối bếp ăn dinh dưỡng, thanh toán tổng hợp và kết xuất báo cáo thống kê thành một hệ thống thống nhất.

Hệ thống phục vụ 5 nhóm đối tượng (Roles) tương tác chặt chẽ với nhau:
1. **Guest (Khách hàng):** Tìm kiếm thông tin phòng/gói trị liệu, đặt chỗ, khai báo sức khỏe cá nhân, xem và đặt lịch spa/yoga, chọn món ăn.
2. **Receptionist (Lễ tân):** Tiếp nhận khách, làm thủ tục Check-in/Check-out, khai báo tạm trú cho công an, giải quyết các yêu cầu phát sinh của khách.
3. **Chef (Đầu bếp):** Quản lý thực đơn dinh dưỡng, theo dõi cảnh báo dị ứng của khách hàng theo thời gian thực để chuẩn bị món ăn an toàn.
4. **Wellness Specialist / Therapist (Chuyên gia/Kỹ thuật viên trị liệu):** Quản lý lịch trị liệu cá nhân, cập nhật trạng thái các buổi Spa/Yoga.
5. **Administrator (Quản trị viên):** Quản lý nhân viên, cấu hình hệ thống (Master Data), giám sát doanh thu và hiệu suất làm việc của chuyên gia.

---

## II. Phân rã Phạm vi Nghiệp vụ (5 Modules & 25 Use Cases)

Hệ thống được chia thành 5 phân hệ tương ứng với phạm vi trách nhiệm của 5 thành viên trong đội phát triển:

### Module 1: Authentication & Sensitive Health Profile
*Đảm bảo an toàn bảo mật hệ thống và tuân thủ pháp lý về bảo vệ dữ liệu nhạy cảm.*
* **UC01 - Đăng ký & Đăng nhập (Register & Login):** Đăng nhập an toàn qua hệ thống JWT và SSO (Firebase).
* **UC02 - Khai báo hồ sơ sức khỏe:** Khách khai báo thông tin bệnh lý, dị ứng trước khi thực hiện trị liệu. UI bắt buộc phải có *Consent Checkbox* (mặc định để trống) để người dùng chủ động cho phép thu thập dữ liệu nhạy cảm.
* **UC03 - Quản lý tài khoản nhân viên:** Admin thực hiện tạo, cập nhật tài khoản và phân quyền (RBAC) cho nhân viên.
* **UC04 - Quản lý Master Data:** Cấu hình các danh mục dùng chung (như loại phòng, danh sách dị ứng, loại trị liệu).
* **UC05 - Quyền được xóa dữ liệu (Right to Deletion):** Job chạy ngầm định kỳ hàng tuần quét các đặt phòng đã hoàn thành (Check-out) để tự động xóa sạch dữ liệu bệnh lý và dị ứng nhạy cảm trong database nhằm bảo vệ quyền riêng tư của khách.

### Module 2: Retreat Package & Accommodation Booking
*Quản lý đặt chỗ nghỉ dưỡng, phân bổ villa và các thủ tục hành chính lưu trú.*
* **UC06 - Đặt phòng & Gói trị liệu:** Khách tìm kiếm, đặt chỗ và thực hiện đặt cọc 50% qua cổng VNPay.
* **UC07 - Check-In & Khai báo tạm trú:** Lễ tân tiếp nhận khách, cập nhật trạng thái phòng vật lý và khai báo thông tin lưu trú của khách lên cổng thông tin công an (mã hóa dữ liệu hộ chiếu nhạy cảm).
* **UC08 - Quản lý trạng thái phòng:** Theo dõi trạng thái phòng vật lý (Trống, Đang dọn dẹp, Đang có khách) thời gian thực.
* **UC09 - Tìm kiếm phòng khả dụng:** Lọc và kiểm tra trạng thái phòng trống dựa trên bộ lọc thời gian.
* **UC10 - Hủy đặt phòng:** Quản lý quy trình hủy phòng của khách và tính toán tỷ lệ hoàn cọc (Refund) theo chính sách.

### Module 3: Spa & Therapy Scheduling Engine
*Hệ thống lõi điều phối lịch hẹn trị liệu, giải quyết bài toán xung đột tài nguyên.*
* **UC11 - Đặt lịch Spa/Yoga:** Đặt lịch hẹn sử dụng dịch vụ spa, phòng yoga trong gói trị liệu của khách.
* **UC12 - Tự động ghép Therapist:** Hệ thống tự động tìm và gán Kỹ thuật viên (Therapist) phù hợp dựa trên tình trạng trống lịch (Available-first).
* **UC13 - Đồng bộ Google Calendar:** Tự động đồng bộ lịch trị liệu của chuyên gia lên Google Calendar cá nhân thông qua API.
* **UC14 - Cập nhật trạng thái phiên:** Dashboard dành riêng cho Therapist để theo dõi lịch và xác nhận hoàn thành/hủy buổi trị liệu.
* **UC15 - Đổi lịch hẹn (Reschedule):** Thay đổi thời gian trị liệu trong trường hợp khách có yêu cầu đột xuất.

### Module 4: Dietary F&B Management
*Quản lý thực đơn dinh dưỡng cá nhân hóa và phòng tránh ngộ độc/dị ứng thực phẩm.*
* **UC16 - Đặt món & Lọc dị ứng:** Khách hàng pre-select (chọn trước) món ăn. Hệ thống tự động ẩn hoặc cảnh báo các món ăn có nguyên liệu trùng với danh mục dị ứng của khách đã khai báo ở UC02.
* **UC17 - Quản lý thực đơn (Chef):** Đầu bếp cập nhật món ăn, thiết lập liên kết nguyên liệu (Ingredients) với các tác nhân dị ứng (Allergens).
* **UC18 - Cảnh báo dị ứng thời gian thực:** Màn hình quản lý bếp (Kitchen Dashboard) hiển thị các cảnh báo nổi bật về dị ứng của bàn ăn/phòng nghỉ tương ứng.
* **UC19 - Món ăn gọi thêm (Add-on):** Cho phép đặt thêm món ăn ngoài thực đơn tiêu chuẩn của gói trị liệu.
* **UC20 - Quản lý ca bếp:** Điều phối nhân sự và phân ca làm việc cho bộ phận F&B.

### Module 5: Consolidated Checkout & Analytics
*Hóa đơn tổng hợp theo chuẩn quốc tế và phân tích hiệu suất kinh doanh.*
* **UC21 - Hóa đơn tổng hợp (Consolidated Folio):** Tự động liên kết tất cả chi phí phòng nghỉ, trị liệu phát sinh, ăn uống gọi thêm vào một hóa đơn duy nhất qua `Room_Booking_ID` theo tiêu chuẩn AHLEI.
* **UC22 - Khóa Check-out khi còn nợ:** Hệ thống chặn nút Check-out của Lễ tân nếu khách hàng còn bất kỳ hóa đơn dịch vụ phụ nào chưa thanh toán.
* **UC23 - Thanh toán VNPay:** Tích hợp thanh toán số hóa qua cổng VNPay Sandbox.
* **UC24 - Xuất hóa đơn PDF:** Hỗ trợ kết xuất hóa đơn bản in dạng PDF hỗ trợ tiếng Việt có dấu.
* **UC25 - Báo cáo & Phân tích doanh thu:** Dashboard hiển thị biểu đồ doanh thu và báo cáo hiệu suất làm việc (Utilization rate) của các Therapist.

### II.1 Bảng Tổng hợp Ma trận Use Case

| Mã UC | Phân hệ (Module) | Tên Use Case | Actor chính | Mô tả tóm tắt / Ràng buộc chính |
| :---: | :---| :---| :---| :---|
| **UC01** | Module 1: Auth & Health | Đăng ký & Đăng nhập | Guest | Đăng nhập tài khoản bảo mật bằng JWT và Firebase SSO. |
| **UC02** | Module 1: Auth & Health | Khai báo hồ sơ sức khỏe | Guest | Khai báo bệnh lý, dị ứng. Yêu cầu tích chọn *Consent Checkbox* tuân thủ Nghị định 13. |
| **UC03** | Module 1: Auth & Health | Quản lý tài khoản nhân viên | Admin | Cấp phát, cập nhật thông tin và phân quyền (RBAC) cho nhân sự. |
| **UC04** | Module 1: Auth & Health | Quản lý Master Data | Admin | CRUD danh mục dữ liệu dùng chung (Loại phòng, loại trị liệu, danh mục dị ứng). |
| **UC05** | Module 1: Auth & Health | Quyền được xóa dữ liệu | System (Admin) | Tự động quét và xóa sạch thông tin sức khỏe nhạy cảm của khách sau check-out. |
| **UC06** | Module 2: Booking | Đặt phòng & Gói trị liệu | Guest | Tìm kiếm phòng/gói trị liệu và đặt cọc 50% qua cổng VNPay. |
| **UC07** | Module 2: Booking | Check-In & Tạm trú | Receptionist | Tiếp đón, check-in, khai báo tạm trú lên Cổng CA (mã hóa Passport). |
| **UC08** | Module 2: Booking | Quản lý trạng thái phòng | Receptionist | Cập nhật tình trạng biệt thự/phòng nghỉ (Trống, Đang dọn, Có khách) thời gian thực. |
| **UC09** | Module 2: Booking | Tìm kiếm phòng khả dụng | Guest / Receptionist | Lọc phòng trống theo thời gian thực để đặt chỗ hoặc xếp phòng. |
| **UC10** | Module 2: Booking | Hủy đặt phòng | Guest | Yêu cầu hủy và tính toán tỷ lệ hoàn cọc (Refund) theo thời gian hủy. |
| **UC11** | Module 3: Spa Scheduling | Đặt lịch Spa/Yoga | Guest | Đặt lịch trị liệu thuộc gói nghỉ dưỡng. Ngăn ngừa trùng lịch Therapist/Treatment Room. |
| **UC12** | Module 3: Spa Scheduling | Tự động ghép Therapist | System | Tự động gán kỹ thuật viên trống lịch phù hợp với loại dịch vụ trị liệu. |
| **UC13** | Module 3: Spa Scheduling | Đồng bộ Google Calendar | Therapist | Đồng bộ các buổi trị liệu được phân công lên lịch cá nhân của Therapist. |
| **UC14** | Module 3: Spa Scheduling | Cập nhật trạng thái phiên | Therapist | Chuyên gia cập nhật kết quả buổi trị liệu (Đang tiến hành, Hoàn thành, Hủy). |
| **UC15** | Module 3: Spa Scheduling | Đổi lịch hẹn (Reschedule) | Guest / Therapist | Chuyển đổi khung giờ trị liệu trong trường hợp phát sinh đột xuất. |
| **UC16** | Module 4: F&B | Đặt món & Lọc dị ứng | Guest | Chọn trước món ăn. Hệ thống tự động lọc hoặc cảnh báo món chứa thành phần gây dị ứng. |
| **UC17** | Module 4: F&B | Quản lý thực đơn (Chef) | Chef | Cập nhật món ăn và liên kết nguyên liệu gây dị ứng (Allergens). |
| **UC18** | Module 4: F&B | Cảnh báo dị ứng thời gian thực | Chef | Kitchen Dashboard hiển thị cảnh báo nổi bật về món ăn của khách bị dị ứng. |
| **UC19** | Module 4: F&B | Món ăn gọi thêm (Add-on) | Guest | Đặt thêm các món ăn ngoài tiêu chuẩn gói trị liệu và tính phí phát sinh. |
| **UC20** | Module 4: F&B | Quản lý ca bếp | Chef | Sắp xếp lịch làm việc và quản lý ca làm của nhân sự bếp. |
| **UC21** | Module 5: Checkout | Hóa đơn tổng hợp | Receptionist | Gom mọi khoản chi (phòng, spa, ăn uống phát sinh) vào một Folio duy nhất (chuẩn AHLEI). |
| **UC22** | Module 5: Checkout | Khóa Check-out khi còn nợ | Receptionist / System | Chặn hoàn tất thủ tục Check-out nếu khách vẫn còn hóa đơn con chưa thanh toán. |
| **UC23** | Module 5: Checkout | Thanh toán VNPay | Guest / Receptionist | Thực hiện thanh toán hóa đơn tổng hợp qua cổng thanh toán VNPay. |
| **UC24** | Module 5: Checkout | Xuất hóa đơn PDF | Receptionist | Xuất bản in hóa đơn tổng hợp ra file PDF hỗ trợ tiếng Việt có dấu. |
| **UC25** | Module 5: Checkout | Báo cáo doanh thu & hiệu suất | Admin | Xem biểu đồ doanh thu và báo cáo tỷ lệ làm việc (Utilization rate) của Therapist. |

---

## III. Kiến trúc Kỹ thuật & Tech Stack
Dự án được xây dựng dựa trên kiến trúc phân tách Client - Server rõ ràng:

* **Frontend:**
  * **Framework:** ReactJS 19 + Vite.
  * **Router:** React Router.
  * **Styling:** Tailwind CSS (Vanilla CSS).
  * **Icons:** Lucide React.
  * **Công nghệ hỗ trợ:** Axios (HTTP client).
* **Backend:**
  * **Framework:** Java Spring Boot 3.4.2 + Java 21.
  * **Bảo mật & Phân quyền:** Spring Security + JWT Authentication (jjwt 0.12.5) hỗ trợ Role-Based Access Control (RBAC).
  * **Thư viện PDF:** OpenPDF.
  * **Mail Service:** Spring Mail SMTP kết hợp SendGrid.
* **Database:**
  * **Hệ quản trị CSDL:** SQL Server 2019.
  * **Số lượng bảng:** 28 bảng được chuẩn hóa cao.
* **Tích hợp bên thứ ba:**
  * **Google Calendar API (v3):** Đồng bộ lịch Therapist.
  * **VNPay API:** Cổng thanh toán hóa đơn và tiền cọc.
  * **Firebase Auth:** Đăng nhập SSO cho khách hàng.

---

## IV. Các Ràng buộc Nghiệp vụ Chuyên sâu & Giải pháp Kỹ thuật

> [!IMPORTANT]
> **Các tính năng bắt buộc phải được xử lý chính xác để đáp ứng tiêu chuẩn nghiệm thu nghiệp vụ:**
>
> 1. **Tuân thủ Bảo mật Dữ liệu (Decree 13/2023/NĐ-CP):**
>    * *Nghiệp vụ:* Dữ liệu sức khỏe là thông tin nhạy cảm. Hệ thống phải có sự đồng ý tường minh từ khách và tự động xóa bỏ khi hết nghĩa vụ lưu trữ.
>    * *Giải pháp:* Tích hợp Consent Checkbox bắt buộc trên UI khai báo bệnh lý. Thiết kế **Scheduler Job chạy tự động hàng tuần** quét database để xóa triệt để dữ liệu nhạy cảm của các booking đã Check-out.
> 2. **Chống trùng lịch trị liệu (Double-Booking Prevention):**
>    * *Nghiệp vụ:* Tránh tình trạng 1 Therapist hoặc 1 phòng trị liệu bị đặt trùng vào cùng một khung giờ.
>    * *Giải pháp:* Áp dụng cơ chế khóa dòng ở mức Database (`SELECT ... FOR UPDATE` trong Transaction của SQL Server) để chặn ghi đồng thời khi có yêu cầu đặt lịch trùng.
> 3. **Bộ lọc dị ứng ẩm thực (Allergy Menu Filtering Engine):**
>    * *Nghiệp vụ:* Tự động bảo vệ sức khỏe của khách bằng cách lọc bỏ món ăn có nguy cơ dị ứng.
>    * *Giải pháp:* Bổ sung bảng trung gian nhiều-nhiều liên kết giữa thành phần món ăn (`Menu_Item`) và các tác nhân dị ứng (`Allergen`) để Backend xử lý lọc tự động trước khi trả dữ liệu món ăn về giao diện khách hàng.
> 4. **Khóa Check-out (Consolidated Billing Constraint):**
>    * *Nghiệp vụ:* Khách không thể rời resort nếu chưa thanh toán đầy đủ các dịch vụ phụ (F&B gọi thêm, Spa ngoài gói...).
>    * *Giải pháp:* Ràng buộc logic tại API check-out: Kiểm tra tất cả các hóa đơn con của `Room_Booking_ID` phải ở trạng thái `Paid` hoặc đã được gộp vào Folio thanh toán tổng hợp trước khi cho phép Lễ tân bấm nút hoàn thành Check-out.

---

## V. Trạng thái và Kế hoạch triển khai (Sprint 5)

Hệ thống hiện đang ở giai đoạn cuối của **Sprint 5** với tiến độ hoàn thành chung đạt xấp xỉ **89%**:
* **Backend:** Hoàn thành **96%** (72/75 hạng mục).
* **Frontend:** Hoàn thành **91%** (68/75 hạng mục).
* **Kiểm thử (Testing):** Đạt **80%** (60/75 hạng mục) bao gồm Unit Test (JUnit 5 + Mockito), Integration Test và System Test (E2E Playwright).

### Kế hoạch hành động tiếp theo:
1. Sửa lỗi font tiếng Việt khi kết xuất PDF hóa đơn tổng hợp (BUG-012).
2. Chạy toàn bộ 36 kịch bản kiểm thử chấp nhận người dùng (UAT) cho 5 vai trò.
3. Deploy bản dựng hoàn chỉnh lên staging server phục vụ nghiệm thu.

---
