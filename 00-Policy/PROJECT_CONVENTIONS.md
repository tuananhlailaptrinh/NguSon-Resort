# PROJECT CONVENTIONS & TEAM AGREEMENTS (QUY ƯỚC DỰ ÁN & THỐNG NHẤT NHÓM)

Tài liệu này tổng hợp các quy ước chung trong phát triển mã nguồn, phối hợp nhóm, và tổ chức cấu trúc mã nguồn trong dự án **Ngũ Sơn Resort & Spa Management System**.

---

## 1. Cấu Trúc Mã Nguồn Frontend (React + Vite)

Các thành phần frontend được tổ chức như sau dưới thư mục `05-Development/frontend`:
```text
frontend/
├── api/          # Các hàm gọi API (ví dụ: axiosClient, spaApi...)
├── components/   # Các component React dùng chung hoặc phân theo role
│   ├── ui/       # Component cơ bản như Button, Card, Table, Modal
│   ├── admin/
│   ├── staff/
│   ├── chef/
│   └── specialist/
├── pages/        # Các trang cấp độ route chính
├── styles/       # Chứa các file CSS hoặc cấu hình thiết kế
└── mockData.js   # File chứa dữ liệu giả lập phục vụ demo ban đầu
```

**Quy tắc:**
* **Trang (Pages):** Chịu trách nhiệm về layout chính và quản lý state ở mức độ trang.
* **Component (Components):** Chỉ phục vụ hiển thị và xử lý UI nhỏ hơn, tăng khả năng tái sử dụng.
* **Tập trung API:** Gom tất cả các lời gọi API vào thư mục `api/`. Không sử dụng axios/fetch rải rác.

---

## 2. Cấu Trúc Mã Nguồn Backend (Spring Boot)

Mã nguồn backend được thiết kế theo kiến trúc phân lớp rõ ràng:
```text
Controller -> Service -> Repository -> Database
```

**Quy tắc phân lớp:**
* **Controller:** Nhận request, thực hiện validation cơ bản đối với DTO, chuyển tiếp đến Service, và trả về ResponseEntity.
* **Service:** Chứa toàn bộ logic nghiệp vụ, tính toán tiền tệ, xử lý phân quyền và ánh xạ DTO <-> Entity.
* **Repository:** Tương tác trực tiếp với cơ sở dữ liệu qua Spring Data JPA.
* **Entity:** Khớp chính xác với cấu trúc cơ sở dữ liệu SQL Server.

---

## 3. Quy Tắc Tránh Trùng Lặp Thiết Kế (No Duplicate Pattern)

Trước khi viết bất kỳ file/component/class nào mới, AI hoặc thành viên nhóm bắt buộc phải tìm kiếm trong repository để tái sử dụng các thành phần hiện có:
* Ưu tiên dùng lại `axiosClient.js` cho tất cả các request HTTP.
* Sử dụng các component UI dùng chung trong `components/ui/` (`Button`, `Card`, `Table`, `Modal`).
* Mở rộng mã nguồn hiện tại của các service/repository thay vì viết các class trùng lặp song song.
