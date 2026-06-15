# BÁO CÁO KHẮC PHỤC LỖI BIÊN DỊCH SAU KHI MERGE CODE (MERGE COMPILATION REPORT)

Báo cáo này tài liệu hóa chi tiết về lỗi biên dịch (Compilation Failure) xảy ra sau khi merge nhánh `feature/module1` vào `develop`. Tài liệu này giúp đội ngũ phát triển nhận diện nhanh và tự khắc phục nếu lỗi tương tự lặp lại trong các lần merge tiếp theo.

---

## 1. Triệu chứng & Hiện tượng lỗi (Symptoms)

Khi chạy lệnh biên dịch dự án Backend:
```bash
.\apache-maven-3.9.6\bin\mvn.cmd clean compile
```

Hệ thống trả về lỗi biên dịch thất bại với hàng trăm thông báo lỗi (hơn 100 lỗi). Trong đó có hai dạng lỗi chính:

### Dạng 1: Lỗi sai tên file so với tên Class/Interface công khai (Public Class Name Mismatch)
```text
[ERROR] /C:/Users/Administrator/Videos/FontendFor_SWP391/05-Development/backend/src/main/java/fu/se/smms/entity/RoomBooking.java:[9,8] class Booking is public, should be declared in a file named Booking.java
[ERROR] /C:/Users/Administrator/Videos/FontendFor_SWP391/05-Development/backend/src/main/java/fu/se/smms/repository/PaymentTransactionLogRepository.java:[11,8] interface PaymentRepository is public, should be declared in a file named PaymentRepository.java
```

### Dạng 2: Lỗi không tìm thấy Getter/Setter/Builder của các Class Entity sử dụng Lombok (Lombok Symbols Missing)
```text
[ERROR] cannot find symbol
  symbol:   method getRoomType()
  location: variable r of type fu.se.smms.entity.Room
[ERROR] cannot find symbol
  symbol:   method builder()
  location: class fu.se.smms.entity.FoodMenu
```

---

## 2. Phân tích nguyên nhân gốc rễ (Root Cause Analysis)

### Nguyên nhân 1: File rác/File cũ tồn dư sau khi Merge (Stale Files)
Trong quá trình phát triển độc lập trên các nhánh:
* Nhánh cũ/hoặc nhánh `feature` dùng cấu trúc file:
  * `RoomBooking.java` (chứa `public class Booking`)
  * `PaymentTransactionLogRepository.java` (chứa `public interface PaymentRepository`)
* Nhánh `develop` đã tái cấu trúc (Refactor) và đổi tên các file trên thành:
  * `Booking.java`
  * `PaymentRepository.java`

Khi thực hiện Git Merge, cả phiên bản cũ và mới của các file này đều được giữ lại hoặc đưa vào thư mục mã nguồn. Điều này làm xuất hiện các file trùng lặp khai báo cùng một class/interface công khai trong cùng một package.

### Nguyên nhân 2: Hiện tượng "hiệu ứng thác nước" làm vô hiệu hóa Lombok (Cascading Compiler Failures)
* Trình biên dịch Java (`javac`) thực hiện quét và biên dịch mã nguồn theo từng giai đoạn (Phases).
* Nếu phát hiện lỗi cú pháp nghiêm trọng ngay từ giai đoạn đầu (ví dụ: khai báo Class công khai trong file không trùng tên), **`javac` sẽ dừng ngay tiến trình xử lý chú thích (Annotation Processing)**.
* Do đó, Lombok không được kích hoạt để sinh mã tự động (Getters, Setters, Builders).
* Kết quả là toàn bộ các lớp khác có tham chiếu tới các thực thể Lombok đều bị báo lỗi `cannot find symbol` dây chuyền, tạo ra cảm giác hệ thống bị lỗi Lombok hoặc lỗi JDK, nhưng thực chất gốc rễ chỉ là lỗi trùng lặp file.

---

## 3. Giải pháp đã thực hiện (Resolution Steps)

Chúng ta loại bỏ các file trùng lặp/dư thừa không đúng tên chuẩn ra khỏi Git:
```bash
git rm 05-Development/backend/src/main/java/fu/se/smms/entity/RoomBooking.java
git rm 05-Development/backend/src/main/java/fu/se/smms/repository/PaymentTransactionLogRepository.java
```

Sau khi xóa, tiến hành biên dịch lại dự án:
```bash
# Trả lại cấu trúc nguyên bản
.\apache-maven-3.9.6\bin\mvn.cmd clean compile
```
👉 **Kết quả**: Dự án biên dịch thành công 100% (`BUILD SUCCESS`), Lombok hoạt động bình thường mà không cần sửa đổi bất kỳ mã nguồn hay cấu hình JDK nào.

---

## 4. Hướng dẫn phòng ngừa & Khắc phục cho các lần Merge sau (Preventive & Troubleshooting Guide)

Nếu trong tương lai, sau khi merge code bạn gặp tình trạng lỗi biên dịch hàng loạt liên quan tới Lombok (`cannot find symbol`), hãy thực hiện các bước kiểm tra nhanh sau:

### Bước 1: Tìm lỗi biên dịch thực tế (Lỗi gốc)
Đừng đọc các lỗi Lombok ở cuối danh sách. Hãy cuộn lên **trên cùng** của log lỗi biên dịch Maven hoặc tìm kiếm các lỗi có từ khóa:
* `class ... is public, should be declared in a file named ...`
* `duplicate class: ...`

### Bước 2: Dọn dẹp các file trùng lặp
Nếu phát hiện các file trùng lặp tên/khai báo lớp do quá trình đổi tên thư mục/file khi merge:
1. Xác định file nào là file mới/đúng chuẩn (tham chiếu chéo với các class đang import).
2. Xóa các file cũ dư thừa bằng lệnh `git rm <đường_dẫn_file_thừa>`.

### Bước 3: Dọn dẹp cache compiler
Sau khi xóa file thừa, luôn chạy lệnh dọn dẹp target:
```bash
mvn clean compile
```
để đảm bảo trình biên dịch không sử dụng lại các file class đã biên dịch cũ từ thư mục `target/`.
