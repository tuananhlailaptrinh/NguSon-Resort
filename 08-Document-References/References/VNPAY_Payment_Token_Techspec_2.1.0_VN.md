# TÀI LIỆU KỸ THUẬT VNPAY PAYMENT TOKEN
## VNPAY Payment Token - Techspec 2.1.0 (Tiếng Việt)

> **Phiên bản:** 2.1.0  
> **Nguồn gốc:** Chuyển đổi từ file PDF `VNPAY Payment Token_Techspec 2.1.0-VN.pdf`  
> **Mục đích:** Chuyển sang định dạng Markdown để AI và nhà phát triển có thể đọc và xử lý dễ dàng.

---

## 1. Tổng Quan

### 1.1 Giới thiệu

VNPAY Payment Token là phương thức tích hợp **nâng cao** cho phép Merchant lưu trữ token (mã đại diện thẻ) của khách hàng để thực hiện các thanh toán **tự động / định kỳ** (recurring payment) mà khách hàng không cần phải nhập lại thông tin thẻ ở các lần thanh toán tiếp theo.

### 1.2 Phân biệt Payment Gateway và Payment Token

| Tiêu chí | Payment Gateway (Post Method) | Payment Token |
|---|---|---|
| **Giao diện thanh toán** | Redirect sang cổng VNPay | Redirect sang cổng VNPay (lần đầu) |
| **Nhập thẻ** | Mỗi lần thanh toán phải nhập thẻ | Chỉ nhập lần đầu, các lần sau dùng Token |
| **Thanh toán định kỳ** | Không hỗ trợ | ✅ Hỗ trợ |
| **Use Case** | Thanh toán một lần | Đăng ký thuê bao, membership, tự gia hạn |

### 1.3 Luồng hoạt động

1. **Lần thanh toán đầu tiên:**
   - Khách hàng thực hiện thanh toán qua cổng VNPay (giống Payment Gateway bình thường).
   - VNPay tạo và trả về **Token** (mã đại diện thẻ) cho Merchant.
   - Merchant lưu Token vào CSDL liên kết với tài khoản khách hàng.

2. **Các lần thanh toán sau:**
   - Merchant gửi yêu cầu thanh toán kèm Token đã lưu.
   - VNPay xử lý giao dịch trực tiếp mà không cần khách hàng tương tác.

---

## 2. API Tạo Token (Create Token)

### 2.1 Tham số bổ sung so với Payment Gateway

Ngoài các tham số giống Payment Gateway, Token API bổ sung thêm:

| Tham số | Kiểu | Mô tả |
|---|---|---|
| `vnp_Command` | String | Giá trị: `pay_and_create` (thanh toán + tạo token) hoặc `token_only` (chỉ tạo token) |
| `vnp_Token` | String | Token đại diện thẻ (khi thực hiện thanh toán bằng token đã lưu) |

### 2.2 Response bổ sung

Khi tạo token thành công, response trả về thêm:

| Tham số | Mô tả |
|---|---|
| `vnp_Token` | Mã token đại diện cho thẻ ngân hàng |
| `vnp_CardType` | Loại thẻ (ATM, VISA, MASTERCARD...) |
| `vnp_BankCode` | Mã ngân hàng phát hành thẻ |

---

## 3. API Thanh Toán Bằng Token

### 3.1 Request

Merchant gửi POST request đến API VNPay kèm:

| Tham số | Mô tả |
|---|---|
| `vnp_Command` | `token_pay` |
| `vnp_Token` | Token đã lưu từ lần thanh toán trước |
| `vnp_TxnRef` | Mã giao dịch mới (phải duy nhất) |
| `vnp_Amount` | Số tiền thanh toán (nhân 100) |
| `vnp_OrderInfo` | Mô tả giao dịch |
| Các tham số khác | Tương tự Payment Gateway |

### 3.2 Response

Kết quả trả về tương tự Payment Gateway, bao gồm `vnp_ResponseCode`, `vnp_TransactionStatus`, `vnp_TransactionNo`...

---

## 4. Lưu Ý Bảo Mật Token

- Token **không phải** là số thẻ ngân hàng. Token là mã đại diện, không thể reverse-engineer ra số thẻ gốc.
- Merchant **phải mã hóa** Token khi lưu vào CSDL.
- Token có thể bị **vô hiệu hóa** bởi ngân hàng hoặc khách hàng bất kỳ lúc nào.
- Khi Token hết hạn hoặc bị hủy, Merchant cần yêu cầu khách hàng tạo Token mới.

---

## 5. Ghi Chú

> **Đối với dự án SWP391 Resort Spa Management:** Chức năng Payment Token **không được sử dụng** trong phạm vi của dự án. Dự án chỉ sử dụng **Payment Gateway (Post Method)** cho thanh toán đặt cọc (Deposit) và thanh toán cuối (Final) thông qua VNPay Sandbox.

> Tài liệu này được lưu lại với mục đích tham khảo mở rộng trong tương lai nếu dự án muốn tích hợp tính năng thanh toán tự động / định kỳ.
