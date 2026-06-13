# TÀI LIỆU KỸ THUẬT TÍCH HỢP CỔNG THANH TOÁN VNPAY
## VNPAY Payment Gateway - Techspec Post Method 2.1.0 (Tiếng Việt)

> **Phiên bản:** 2.1.0  
> **Nguồn gốc:** Chuyển đổi từ file PDF `VNPAY Payment Gateway_Techspec Post method 2.1.0-VN.pdf`  
> **Mục đích:** Chuyển sang định dạng Markdown để AI và nhà phát triển có thể đọc và xử lý dễ dàng.

---

## 1. Tổng Quan

### 1.1 Giới thiệu

VNPAY Payment Gateway là dịch vụ cổng thanh toán trung gian cho phép Merchant (đơn vị bán hàng/dịch vụ) tích hợp thanh toán trực tuyến vào website/ứng dụng. Khách hàng có thể thanh toán qua nhiều phương thức: QR Code, thẻ ATM nội địa, thẻ quốc tế (Visa/MasterCard/JCB).

### 1.2 Phương thức tích hợp

Sử dụng phương thức **GET** - Merchant tạo URL thanh toán chứa các tham số đơn hàng trên query string đã được ký HMAC-SHA512, sau đó chuyển hướng (redirect) trình duyệt của khách hàng sang cổng thanh toán VNPay.

### 1.3 Môi trường

| Môi trường | URL Cổng thanh toán |
|---|---|
| **Sandbox (Test)** | `https://sandbox.vnpayment.vn/paymentv2/vpcpay.html` |
| **Production (Live)** | `https://pay.vnpayment.vn/vpcpay.html` |
| **API Truy vấn/Hoàn tiền** | `https://sandbox.vnpayment.vn/merchant_webapi/api/transaction` |

### 1.4 Thông tin Sandbox Test

**Đăng ký nhận thông tin tích hợp:** [http://sandbox.vnpayment.vn/devreg/](http://sandbox.vnpayment.vn/devreg/) — Hệ thống sẽ gửi `vnp_TmnCode` và `vnp_HashSecret` về email.

**Link demo thử nghiệm:** [http://sandbox.vnpayment.vn/tryitnow/Home/CreateOrder](http://sandbox.vnpayment.vn/tryitnow/Home/CreateOrder)

#### Danh sách thẻ test

| # | Loại thẻ | Ngân hàng | Số thẻ | Tên chủ thẻ | Ngày PH/HH | OTP/CVC | Kết quả |
|---|---|---|---|---|---|---|---|
| 1 | ATM nội địa | NCB | `9704198526191432198` | `NGUYEN VAN A` | `07/15` | `123456` | ✅ Thành công |
| 2 | ATM nội địa | NCB | `9704195798459170488` | `NGUYEN VAN A` | `07/15` | — | ❌ Không đủ số dư |
| 3 | ATM nội địa | NCB | `9704192181368742` | `NGUYEN VAN A` | `07/15` | — | ❌ Thẻ chưa kích hoạt |
| 4 | ATM nội địa | NCB | `9704193370791314` | `NGUYEN VAN A` | `07/15` | — | ❌ Thẻ bị khóa |
| 5 | ATM nội địa | NCB | `9704194841945513` | `NGUYEN VAN A` | `07/15` | — | ❌ Thẻ hết hạn |
| 6 | VISA (No 3DS) | Quốc tế | `4456530000001005` | `NGUYEN VAN A` | `12/26` | CVC: `123` | ✅ Thành công |
| 7 | VISA (3DS) | Quốc tế | `4456530000001096` | `NGUYEN VAN A` | `12/26` | CVC: `123` | ✅ Thành công |
| 8 | MasterCard (No 3DS) | Quốc tế | `5200000000001005` | `NGUYEN VAN A` | `12/26` | CVC: `123` | ✅ Thành công |
| 9 | MasterCard (3DS) | Quốc tế | `5200000000001096` | `NGUYEN VAN A` | `12/26` | CVC: `123` | ✅ Thành công |
| 10 | JCB (No 3DS) | Quốc tế | `3337000000000008` | `NGUYEN VAN A` | `12/26` | CVC: `123` | ✅ Thành công |
| 11 | JCB (3DS) | Quốc tế | `3337000000200004` | `NGUYEN VAN A` | `12/24` | CVC: `123` | ✅ Thành công |
| 12 | ATM qua NAPAS | Nhóm Bank | `9704000000000018` / `9704020000000016` | `NGUYEN VAN A` | `03/07` | `otp` | ✅ Thành công |
| 13 | ATM nội địa | EXIMBANK | `9704310005819191` | `NGUYEN VAN A` | `10/26` | — | ✅ Thành công |

> **Ghi chú:** Trên môi trường test (thử nghiệm) chỉ sử dụng được các thông tin thẻ theo danh sách trên. Email cho thẻ quốc tế: `test@gmail.com`, Địa chỉ: `22 Lang Ha`, Thành phố: `Ha Noi`.

---

## 2. Luồng Thanh Toán (Payment Flow)

### 2.1 Sequence Diagram

```
Khách hàng ──→ Website Merchant ──→ VNPay Gateway ──→ Ngân hàng
     │                │                    │                │
     │  1.Chọn hàng   │                    │                │
     │  2.Thanh toán   │                    │                │
     │ ───────────────→│                    │                │
     │                 │  3.Tạo Payment URL │                │
     │                 │ ──────────────────→│                │
     │                 │                    │  4.Xác thực    │
     │ ←──── Redirect ─│←── Redirect ──────│                │
     │  5.Nhập OTP     │                    │ ──────────────→│
     │ ───────────────→│                    │                │
     │                 │                    │  6.Xác nhận GD │
     │                 │  7.Return URL      │←───────────────│
     │                 │←──────────────────│                │
     │  8.Kết quả      │                    │                │
     │ ←───────────────│                    │                │
     │                 │  9.IPN Callback    │                │
     │                 │←──────────────────│                │
```

### 2.2 Mô tả các bước

1. **Khách hàng** chọn sản phẩm/dịch vụ và nhấn "Thanh toán".
2. **Merchant** thu thập thông tin đơn hàng (số tiền, mô tả, mã đơn hàng).
3. **Merchant Server** tạo URL thanh toán VNPay chứa các tham số đã ký HMAC-SHA512.
4. **Redirect** trình duyệt khách hàng sang cổng VNPay.
5. **Khách hàng** chọn ngân hàng, nhập thông tin thẻ, xác nhận OTP.
6. **VNPay** xử lý giao dịch với ngân hàng.
7. **VNPay** redirect trình duyệt về **Return URL** của Merchant kèm kết quả.
8. **Merchant** hiển thị kết quả thanh toán cho khách hàng.
9. **VNPay** gửi **IPN (Instant Payment Notification)** đến server Merchant để cập nhật trạng thái đơn hàng phía backend.

---

## 3. API Tạo Thanh Toán (Create Payment URL)

### 3.1 Danh sách tham số gửi đi (Request Parameters)

| # | Tên tham số | Kiểu | Bắt buộc | Mô tả |
|---|---|---|---|---|
| 1 | `vnp_Version` | Alphanumeric[1,8] | ✅ | Phiên bản API. Giá trị: `2.1.0` |
| 2 | `vnp_Command` | Alpha[1,16] | ✅ | Mã API sử dụng. Giá trị: `pay` |
| 3 | `vnp_TmnCode` | Alphanumeric[8] | ✅ | Mã website của merchant trên hệ thống VNPAY. VD: `2QXUI4J4` |
| 4 | `vnp_Amount` | Numeric[1,12] | ✅ | Số tiền thanh toán. **Nhân 100** để khử phần thập phân. VD: 10,000 VNĐ → gửi `1000000` |
| 5 | `vnp_BankCode` | Alphanumeric[3,20] | ❌ | Mã phương thức thanh toán / ngân hàng. Để trống → VNPay hiển thị danh sách. `VNPAYQR` = QR, `VNBANK` = ATM nội địa, `INTCARD` = Thẻ quốc tế |
| 6 | `vnp_CreateDate` | Numeric[14] | ✅ | Thời gian phát sinh giao dịch, GMT+7. Format: `yyyyMMddHHmmss` |
| 7 | `vnp_CurrCode` | Alpha[3] | ✅ | Đơn vị tiền tệ. Hiện tại chỉ hỗ trợ `VND` |
| 8 | `vnp_IpAddr` | Alphanumeric[7,45] | ✅ | Địa chỉ IP của khách hàng thực hiện giao dịch. VD: `13.160.92.202` |
| 9 | `vnp_Locale` | Alpha[2,5] | ✅ | Ngôn ngữ giao diện hiển thị. `vn` = Tiếng Việt, `en` = Tiếng Anh |
| 10 | `vnp_OrderInfo` | Alphanumeric[1,255] | ✅ | Thông tin mô tả nội dung thanh toán. **Tiếng Việt không dấu, không ký tự đặc biệt** |
| 11 | `vnp_OrderType` | Alpha[1,100] | ✅ | Mã danh mục hàng hóa do VNPAY quy định. VD: `other` |
| 12 | `vnp_ReturnUrl` | Alphanumeric[10,255] | ✅ | URL thông báo kết quả GD khi khách hàng kết thúc thanh toán |
| 13 | `vnp_TxnRef` | Alphanumeric[1,100] | ✅ | Mã tham chiếu giao dịch tại Merchant. **Duy nhất, không trùng lặp trong ngày** |
| 14 | `vnp_ExpireDate` | Numeric[14] | ✅ | Thời gian hết hạn thanh toán, GMT+7. Format: `yyyyMMddHHmmss` |
| 15 | `vnp_SecureHash` | Alphanumeric[32,256] | ✅ | Mã kiểm tra (checksum) HMAC-SHA512 đảm bảo dữ liệu không bị thay đổi |

> 📝 **Tham số Billing/Invoice mở rộng (v2.1.0):** Ngoài các tham số bắt buộc trên, VNPay hỗ trợ thêm các tham số `vnp_Bill_Mobile`, `vnp_Bill_Email`, `vnp_Bill_FirstName`, `vnp_Bill_LastName`, `vnp_Bill_Address`, `vnp_Bill_City`, `vnp_Bill_Country`, `vnp_Bill_State`, `vnp_Inv_Phone`, `vnp_Inv_Email`, `vnp_Inv_Customer`, `vnp_Inv_Address`, `vnp_Inv_Company`, `vnp_Inv_Taxcode`, `vnp_Inv_Type`. Tất cả đều tùy chọn.

### 3.2 Quy trình tạo URL thanh toán

**Bước 1:** Thu thập tham số đơn hàng vào `Map<String, String>`.

**Bước 2:** Sắp xếp các tham số theo thứ tự bảng chữ cái (Alphabetical Sort) của tên tham số.

**Bước 3:** Tạo chuỗi `hashData` và `query`:

```
hashData = vnp_Amount=1000000&vnp_Command=pay&vnp_CreateDate=20260612235959&...
query    = vnp_Amount=1000000&vnp_Command=pay&vnp_CreateDate=20260612235959&...
```

> ⚠️ **QUAN TRỌNG:** Giá trị các tham số phải được URL-Encode bằng `URLEncoder.encode(value, "US-ASCII")`. Khoảng trắng được mã hóa thành `+` (KHÔNG thay thế thành `%20`).

**Bước 4:** Tính toán `vnp_SecureHash` bằng HMAC-SHA512:

```java
String vnp_SecureHash = hmacSHA512(secretKey, hashData);
```

**Bước 5:** Ghép URL hoàn chỉnh:

```
paymentUrl = vnp_PayUrl + "?" + query + "&vnp_SecureHash=" + vnp_SecureHash
```

**Bước 6:** Redirect trình duyệt khách hàng tới `paymentUrl`.

---

## 4. Xử Lý Kết Quả Thanh Toán

### 4.1 Return URL (Client-side Redirect)

Sau khi khách hàng hoàn tất thanh toán, VNPay redirect trình duyệt về `vnp_ReturnUrl` kèm các query parameters:

| Tên tham số | Mô tả |
|---|---|
| `vnp_Amount` | Số tiền thanh toán (đã nhân 100) |
| `vnp_BankCode` | Mã ngân hàng thanh toán |
| `vnp_BankTranNo` | Mã giao dịch tại ngân hàng |
| `vnp_CardType` | Loại thẻ: `ATM`, `QRCODE` |
| `vnp_OrderInfo` | Mô tả giao dịch |
| `vnp_PayDate` | Thời gian thanh toán. Format: `yyyyMMddHHmmss` |
| `vnp_ResponseCode` | Mã phản hồi. `00` = Thành công |
| `vnp_TmnCode` | Mã Website Merchant |
| `vnp_TransactionNo` | Mã giao dịch ghi nhận tại VNPay |
| `vnp_TransactionStatus` | Trạng thái giao dịch. `00` = Thành công |
| `vnp_TxnRef` | Mã tham chiếu giao dịch |
| `vnp_SecureHash` | Checksum để xác thực dữ liệu trả về |

#### Quy trình xác thực Return:

1. Lấy tất cả query parameters, loại bỏ `vnp_SecureHash` và `vnp_SecureHashType`.
2. Tính lại `signValue` bằng `hashAllFields(fields)`.
3. So sánh `signValue` với `vnp_SecureHash` nhận được.
4. Nếu khớp và `vnp_TransactionStatus == "00"` → **Giao dịch thành công**.
5. Nếu không khớp → **Invalid Signature** (dữ liệu bị giả mạo).

### 4.2 IPN URL (Server-to-Server Notification)

VNPay gửi HTTP **GET** request đến IPN URL của Merchant để thông báo kết quả. **Đây là kênh đáng tin cậy nhất** vì không phụ thuộc trình duyệt.

> ⚠️ **Yêu cầu:** IPN URL **cần có SSL** (HTTPS). Merchant nhận kết quả phản hồi từ VNPay, kiểm tra dữ liệu, cập nhật kết quả và **phản hồi lại mã lỗi** (`RspCode` và `Message`) cho server VNPay nhận biết.

#### Các bước xử lý IPN:

1. **Kiểm tra Checksum** → Nếu sai, trả `{"RspCode":"97","Message":"Invalid Checksum"}`.
2. **Tìm đơn hàng trong database** (theo `vnp_TxnRef`) → Nếu không tìm thấy, trả `{"RspCode":"01","Message":"Order not Found"}`.
3. **Kiểm tra số tiền** (`vnp_Amount / 100` so với số tiền đơn hàng) → Nếu sai, trả `{"RspCode":"04","Message":"Invalid Amount"}`.
4. **Kiểm tra trạng thái đơn hàng** → Nếu đã cập nhật rồi, trả `{"RspCode":"02","Message":"Order already confirmed"}`.
5. **Cập nhật trạng thái đơn hàng** dựa vào `vnp_ResponseCode`:
   - `"00"` → Thanh toán thành công → Cập nhật CSDL
   - Khác → Thanh toán thất bại
6. Trả về `{"RspCode":"00","Message":"Confirm Success"}`.

#### Cơ chế Retry IPN:

- VNPAY căn cứ theo `RspCode` phản hồi từ Merchant để kết thúc luồng hay bật cơ chế retry.
- `RspCode: 00, 02` → Merchant đã cập nhật được → VNPAY **kết thúc luồng**.
- `RspCode: 01, 04, 97, 99` hoặc **IPN timeout** → VNPAY **bật retry**.
- Tổng số lần gọi tối đa: **10 lần**.
- Khoảng cách giữa các lần gọi lại: **5 phút**.

### 4.3 Bảng mã phản hồi (Response Codes)

| Mã | Ý nghĩa |
|---|---|
| `00` | Giao dịch thành công |
| `07` | Trừ tiền thành công. Giao dịch bị nghi ngờ gian lận |
| `09` | Thẻ/Tài khoản chưa đăng ký Internet Banking |
| `10` | Xác thực thất bại quá 3 lần |
| `11` | Hết thời gian chờ thanh toán (timeout) |
| `12` | Thẻ/Tài khoản bị khóa |
| `13` | Sai mật khẩu OTP |
| `24` | Khách hàng hủy giao dịch |
| `51` | Tài khoản không đủ số dư |
| `65` | Tài khoản đã vượt hạn mức giao dịch trong ngày |
| `75` | Ngân hàng thanh toán đang bảo trì |
| `79` | Nhập sai mật khẩu thanh toán nhiều lần |
| `99` | Lỗi không xác định (các lỗi khác) |

---

## 5. API Truy Vấn Kết Quả Giao Dịch (QueryDR)

Dùng để tra cứu lại kết quả giao dịch khi cần xác minh.

### 5.1 Request Parameters

| Tham số | Kiểu | Mô tả |
|---|---|---|
| `vnp_RequestId` | String | ID yêu cầu (random) |
| `vnp_Version` | String | `2.1.0` |
| `vnp_Command` | String | `querydr` |
| `vnp_TmnCode` | String | Mã Website |
| `vnp_TxnRef` | String | Mã giao dịch cần truy vấn |
| `vnp_OrderInfo` | String | Mô tả nội dung truy vấn |
| `vnp_TransactionDate` | String | Thời gian tạo giao dịch gốc (`yyyyMMddHHmmss`) |
| `vnp_CreateDate` | String | Thời gian tạo request truy vấn |
| `vnp_IpAddr` | String | IP người gửi yêu cầu |
| `vnp_SecureHash` | String | HMAC-SHA512 checksum |

### 5.2 Cách tính Checksum cho QueryDR

```java
String hashData = String.join("|",
    vnp_RequestId, vnp_Version, vnp_Command, vnp_TmnCode,
    vnp_TxnRef, vnp_TransDate, vnp_CreateDate, vnp_IpAddr, vnp_OrderInfo
);
String vnp_SecureHash = hmacSHA512(secretKey, hashData);
```

### 5.3 Phương thức gọi

- **URL:** `https://sandbox.vnpayment.vn/merchant_webapi/api/transaction`
- **Method:** POST
- **Content-Type:** `application/json`
- **Body:** JSON object chứa tất cả tham số trên

---

## 6. API Hoàn Tiền (Refund)

Dùng để hoàn tiền giao dịch (toàn phần hoặc một phần).

### 6.1 Request Parameters

| Tham số | Kiểu | Mô tả |
|---|---|---|
| `vnp_RequestId` | String | ID yêu cầu |
| `vnp_Version` | String | `2.1.0` |
| `vnp_Command` | String | `refund` |
| `vnp_TmnCode` | String | Mã Website |
| `vnp_TransactionType` | String | `02` = Hoàn toàn phần, `03` = Hoàn một phần |
| `vnp_TxnRef` | String | Mã giao dịch cần hoàn |
| `vnp_Amount` | Long | Số tiền hoàn (đã nhân 100) |
| `vnp_OrderInfo` | String | Mô tả nội dung hoàn tiền |
| `vnp_TransactionNo` | String | Mã giao dịch VNPay (nếu có) |
| `vnp_TransactionDate` | String | Thời gian giao dịch gốc |
| `vnp_CreateBy` | String | Username người tạo yêu cầu hoàn |
| `vnp_CreateDate` | String | Thời gian tạo request |
| `vnp_IpAddr` | String | IP |
| `vnp_SecureHash` | String | Checksum |

### 6.2 Cách tính Checksum cho Refund

```java
String hashData = String.join("|",
    vnp_RequestId, vnp_Version, vnp_Command, vnp_TmnCode,
    vnp_TransactionType, vnp_TxnRef, vnp_Amount, vnp_TransactionNo,
    vnp_TransactionDate, vnp_CreateBy, vnp_CreateDate, vnp_IpAddr, vnp_OrderInfo
);
String vnp_SecureHash = hmacSHA512(secretKey, hashData);
```

---

## 7. Hàm Tiện Ích (Utility Functions)

### 7.1 HMAC-SHA512

```java
public static String hmacSHA512(final String key, final String data) {
    try {
        if (key == null || data == null) {
            throw new NullPointerException();
        }
        final Mac hmac512 = Mac.getInstance("HmacSHA512");
        byte[] hmacKeyBytes = key.getBytes();
        final SecretKeySpec secretKey = new SecretKeySpec(hmacKeyBytes, "HmacSHA512");
        hmac512.init(secretKey);
        byte[] dataBytes = data.getBytes(StandardCharsets.UTF_8);
        byte[] result = hmac512.doFinal(dataBytes);
        StringBuilder sb = new StringBuilder(2 * result.length);
        for (byte b : result) {
            sb.append(String.format("%02x", b & 0xff));
        }
        return sb.toString();
    } catch (Exception ex) {
        return "";
    }
}
```

### 7.2 Hash All Fields

```java
public static String hashAllFields(Map fields) {
    List fieldNames = new ArrayList(fields.keySet());
    Collections.sort(fieldNames);
    StringBuilder sb = new StringBuilder();
    Iterator itr = fieldNames.iterator();
    while (itr.hasNext()) {
        String fieldName = (String) itr.next();
        String fieldValue = (String) fields.get(fieldName);
        if ((fieldValue != null) && (fieldValue.length() > 0)) {
            sb.append(fieldName);
            sb.append("=");
            sb.append(fieldValue);
        }
        if (itr.hasNext()) {
            sb.append("&");
        }
    }
    return hmacSHA512(secretKey, sb.toString());
}
```

### 7.3 Lấy IP Address

```java
public static String getIpAddress(HttpServletRequest request) {
    String ipAddress;
    try {
        ipAddress = request.getHeader("X-FORWARDED-FOR");
        if (ipAddress == null) {
            ipAddress = request.getRemoteAddr();
        }
    } catch (Exception e) {
        ipAddress = "Invalid IP:" + e.getMessage();
    }
    return ipAddress;
}
```

---

## 8. Lưu Ý Quan Trọng Khi Tích Hợp

### 8.1 Checksum / Chữ ký (Secure Hash)

> ⚠️ **LỖI PHỔ BIẾN NHẤT:** Sai chữ ký (Invalid Checksum) khi redirect sang VNPay.

- **Nguyên nhân #1:** Thay thế `+` thành `%20` trong URL encoding. VNPay yêu cầu giữ nguyên `+` cho khoảng trắng.
- **Nguyên nhân #2:** Secret Key không đúng hoặc bị thêm khoảng trắng dư thừa.
- **Nguyên nhân #3:** Thứ tự sắp xếp tham số không đúng alphabetical.

### 8.2 Số tiền (Amount)

- **Luôn nhân 100** khi gửi lên VNPay: `10000 VND` → `vnp_Amount = 1000000`
- **Luôn chia 100** khi nhận về từ VNPay để hiển thị cho người dùng.

### 8.3 Mã giao dịch (TxnRef)

- Phải là **duy nhất** trong hệ thống Merchant cho mỗi lần thanh toán.
- Nên sử dụng format: `INV-{invoiceId}-{timestamp}` hoặc random 8 chữ số.

### 8.4 Timezone

- Sử dụng timezone `Etc/GMT+7` (UTC+7, múi giờ Việt Nam).
- Format thời gian: `yyyyMMddHHmmss`.

### 8.5 Return URL vs IPN URL

| | Return URL | IPN URL |
|---|---|---|
| **Kênh** | Client-side (Redirect trình duyệt) | Server-to-Server (Máy chủ VNPAY gọi máy chủ Merchant) |
| **Độ tin cậy** | Thấp (người dùng có thể đóng trình duyệt) | **Cao** (VNPay gọi trực tiếp server) |
| **Mục đích** | **Chỉ** kiểm tra checksum và hiển thị thông báo kết quả cho khách hàng | Cập nhật trạng thái đơn hàng trong CSDL |
| **Cập nhật CSDL** | ❌ **KHÔNG** cập nhật tại đây | ✅ **CẬP NHẬT tại đây** |
| **Bắt buộc** | ✅ | ✅ |

> ⚠️ **QUAN TRỌNG:** Theo tài liệu chính thức VNPay: Return URL **chỉ** kiểm tra toàn vẹn dữ liệu (checksum) và hiển thị thông báo tới khách hàng. **KHÔNG cập nhật kết quả giao dịch tại Return URL.** Việc cập nhật kết quả thanh toán phải được thực hiện tại **IPN URL**.

---

## 9. Bảo Mật

- **KHÔNG lưu `secretKey`** trong mã nguồn. Sử dụng biến môi trường (`.env`).
- **KHÔNG log** các tham số chứa thông tin nhạy cảm.
- Luôn **xác thực checksum** trước khi xử lý kết quả thanh toán.
- Sử dụng **HTTPS** cho Return URL và IPN URL trên môi trường production.
