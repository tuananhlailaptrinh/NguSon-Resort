# BÁO CÁO PHÂN TÍCH CODE DEMO TÍCH HỢP VNPAY (JSP)
## Phân tích mã nguồn mẫu `vnpay_jsp` do VNPay cung cấp

> **Thư mục nguồn:** `TLieu_VNPAY/vnpay_jsp/vnpay_jsp/`  
> **Công nghệ:** Java Servlet + JSP (Java Web Application)  
> **Mục đích:** Tài liệu hóa logic của code demo để áp dụng vào dự án Spring Boot + React

---

## 1. Tổng Quan Cấu Trúc Thư Mục

```
vnpay_jsp/
├── build.xml                    # Ant build file
├── gson-2.3.1.jar               # Thư viện JSON (Google Gson)
├── src/
│   ├── conf/MANIFEST.MF
│   └── java/com/vnpay/common/
│       ├── Config.java          # ⭐ Cấu hình VNPay + Hàm tiện ích (HMAC, Hash)
│       ├── ajaxServlet.java     # ⭐ Servlet tạo Payment URL (API chính)
│       ├── vnpayQuery.java      # Servlet truy vấn kết quả giao dịch
│       └── vnpayRefund.java     # Servlet hoàn tiền giao dịch
└── web/
    ├── index.jsp                # Trang chủ demo (menu chức năng)
    ├── vnpay_pay.jsp            # ⭐ Form nhập số tiền + chọn phương thức TT
    ├── vnpay_return.jsp         # ⭐ Hiển thị kết quả sau thanh toán (Return URL)
    ├── vnpay_ipn.jsp            # ⭐ IPN handler (Server-to-Server notification)
    ├── vnpay_querydr.jsp        # Form tra cứu giao dịch
    ├── vnpay_refund.jsp         # Form hoàn tiền
    ├── WEB-INF/web.xml          # Cấu hình Servlet mapping
    └── assets/                  # CSS/JS (Bootstrap, jQuery)
```

---

## 2. Phân Tích Từng File

### 2.1 ⭐ `Config.java` — Cấu hình và Hàm Tiện Ích

**Đường dẫn:** `src/java/com/vnpay/common/Config.java`

#### Các biến cấu hình:

```java
public static String vnp_PayUrl = "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html";
public static String vnp_ReturnUrl = "http://localhost:8080/vnpay_jsp/vnpay_return.jsp";
public static String vnp_TmnCode = "";       // ← Merchant phải điền mã do VNPay cấp
public static String secretKey = "";          // ← Merchant phải điền secret key do VNPay cấp
public static String vnp_ApiUrl = "https://sandbox.vnpayment.vn/merchant_webapi/api/transaction";
```

> ⚠️ **Lưu ý:** Trong code demo, `vnp_TmnCode` và `secretKey` được để trống. Merchant phải tự điền giá trị do VNPay cấp.

#### Các hàm tiện ích quan trọng:

| Hàm | Mục đích | Sử dụng trong dự án |
|---|---|---|
| `hmacSHA512(key, data)` | Tính mã băm HMAC-SHA512 | ✅ **Dùng trực tiếp** - Tính `vnp_SecureHash` |
| `hashAllFields(Map fields)` | Sắp xếp fields alphabetical → nối chuỗi → tính HMAC | ✅ **Dùng khi xác thực Return/IPN** |
| `getIpAddress(request)` | Lấy IP client (hỗ trợ proxy X-FORWARDED-FOR) | ✅ **Dùng khi tạo payment URL** |
| `getRandomNumber(len)` | Tạo chuỗi số ngẫu nhiên (dùng cho `vnp_TxnRef`) | ✅ **Dùng để tạo mã giao dịch** |
| `md5(message)` | Tính MD5 hash (deprecated) | ❌ Không dùng (VNPay 2.1.0 chỉ dùng SHA512) |
| `Sha256(message)` | Tính SHA-256 hash (deprecated) | ❌ Không dùng |

#### Chi tiết hàm `hashAllFields`:

```java
public static String hashAllFields(Map fields) {
    // 1. Lấy danh sách tên fields
    List fieldNames = new ArrayList(fields.keySet());
    
    // 2. Sắp xếp theo thứ tự alphabet
    Collections.sort(fieldNames);
    
    // 3. Nối chuỗi: "fieldName1=value1&fieldName2=value2&..."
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
    
    // 4. Tính HMAC-SHA512 với secretKey
    return hmacSHA512(secretKey, sb.toString());
}
```

> 📝 **Điểm khác biệt giữa `hashAllFields` (Return/IPN) và tạo Payment URL:**  
> - `hashAllFields` dùng **giá trị gốc** (đã URL-encode sẵn từ query params)
> - Tạo Payment URL dùng **`URLEncoder.encode(fieldValue, "US-ASCII")`** cho cả hashData và query

---

### 2.2 ⭐ `ajaxServlet.java` — Tạo Payment URL (Core Logic)

**Đường dẫn:** `src/java/com/vnpay/common/ajaxServlet.java`  
**URL Mapping:** `/vnpayajax` (POST)

#### Logic từng bước:

```
1. Nhận request từ frontend (amount, bankCode, language)
2. Tạo Map<String, String> chứa tất cả tham số VNPay
3. Sắp xếp tham số theo alphabet
4. Tạo hashData (chuỗi đã URL-encode để tính checksum)
5. Tạo query (chuỗi đã URL-encode cho URL)
6. Tính vnp_SecureHash = hmacSHA512(secretKey, hashData)
7. Ghép paymentUrl = vnp_PayUrl + "?" + query + "&vnp_SecureHash=" + vnp_SecureHash
8. Trả về JSON: { code: "00", message: "success", data: paymentUrl }
```

#### Code chi tiết quan trọng:

```java
// Số tiền phải NHÂN 100
long amount = Integer.parseInt(req.getParameter("amount")) * 100;

// Các tham số bắt buộc
Map<String, String> vnp_Params = new HashMap<>();
vnp_Params.put("vnp_Version", "2.1.0");
vnp_Params.put("vnp_Command", "pay");
vnp_Params.put("vnp_TmnCode", Config.vnp_TmnCode);
vnp_Params.put("vnp_Amount", String.valueOf(amount));
vnp_Params.put("vnp_CurrCode", "VND");
vnp_Params.put("vnp_TxnRef", Config.getRandomNumber(8));  // Mã GD duy nhất
vnp_Params.put("vnp_OrderInfo", "Thanh toan don hang:" + vnp_TxnRef);
vnp_Params.put("vnp_OrderType", "other");
vnp_Params.put("vnp_ReturnUrl", Config.vnp_ReturnUrl);
vnp_Params.put("vnp_IpAddr", Config.getIpAddress(req));
vnp_Params.put("vnp_Locale", "vn");

// Thời gian tạo + hết hạn (15 phút)
Calendar cld = Calendar.getInstance(TimeZone.getTimeZone("Etc/GMT+7"));
SimpleDateFormat formatter = new SimpleDateFormat("yyyyMMddHHmmss");
vnp_Params.put("vnp_CreateDate", formatter.format(cld.getTime()));
cld.add(Calendar.MINUTE, 15);
vnp_Params.put("vnp_ExpireDate", formatter.format(cld.getTime()));

// ⚠️ QUAN TRỌNG: Build hashData và query đều phải URL-encode value
while (itr.hasNext()) {
    String fieldName = (String) itr.next();
    String fieldValue = (String) vnp_Params.get(fieldName);
    if ((fieldValue != null) && (fieldValue.length() > 0)) {
        // hashData dùng để tính checksum
        hashData.append(fieldName);
        hashData.append('=');
        hashData.append(URLEncoder.encode(fieldValue, StandardCharsets.US_ASCII.toString()));
        
        // query dùng cho URL
        query.append(URLEncoder.encode(fieldName, StandardCharsets.US_ASCII.toString()));
        query.append('=');
        query.append(URLEncoder.encode(fieldValue, StandardCharsets.US_ASCII.toString()));
        
        if (itr.hasNext()) {
            query.append('&');
            hashData.append('&');
        }
    }
}

// Tính checksum
String vnp_SecureHash = Config.hmacSHA512(Config.secretKey, hashData.toString());

// Ghép URL hoàn chỉnh
String paymentUrl = Config.vnp_PayUrl + "?" + queryUrl + "&vnp_SecureHash=" + vnp_SecureHash;
```

---

### 2.3 ⭐ `vnpay_return.jsp` — Xử Lý Kết Quả Return URL

**Đường dẫn:** `web/vnpay_return.jsp`

#### Logic xác thực:

```java
// 1. Lấy tất cả query params từ URL redirect về
Map fields = new HashMap();
for (Enumeration params = request.getParameterNames(); params.hasMoreElements();) {
    String fieldName = URLEncoder.encode((String) params.nextElement(), "US-ASCII");
    String fieldValue = URLEncoder.encode(request.getParameter(fieldName), "US-ASCII");
    if ((fieldValue != null) && (fieldValue.length() > 0)) {
        fields.put(fieldName, fieldValue);
    }
}

// 2. Tách vnp_SecureHash ra khỏi fields (không tham gia tính checksum)
String vnp_SecureHash = request.getParameter("vnp_SecureHash");
fields.remove("vnp_SecureHashType");
fields.remove("vnp_SecureHash");

// 3. Tính lại checksum từ các fields còn lại
String signValue = Config.hashAllFields(fields);

// 4. So sánh checksum
if (signValue.equals(vnp_SecureHash)) {
    if ("00".equals(request.getParameter("vnp_TransactionStatus"))) {
        // ✅ THÀNH CÔNG
    } else {
        // ❌ KHÔNG THÀNH CÔNG
    }
} else {
    // ⛔ INVALID SIGNATURE — Dữ liệu bị giả mạo hoặc lỗi checksum
}
```

#### Thông tin hiển thị:

| Trường | Tham số | Ví dụ |
|---|---|---|
| Mã giao dịch | `vnp_TxnRef` | `12345678` |
| Số tiền | `vnp_Amount` | `1000000` (= 10,000 VND) |
| Mô tả GD | `vnp_OrderInfo` | `Thanh toan don hang:12345678` |
| Mã lỗi | `vnp_ResponseCode` | `00` |
| Mã GD VNPay | `vnp_TransactionNo` | `14258976` |
| Ngân hàng | `vnp_BankCode` | `NCB` |
| Thời gian | `vnp_PayDate` | `20260612235959` |

---

### 2.4 ⭐ `vnpay_ipn.jsp` — IPN Handler (Server-to-Server)

**Đường dẫn:** `web/vnpay_ipn.jsp`  
**Content-Type:** `application/json`

#### Logic xử lý IPN (5 bước kiểm tra):

```
1. Xác thực Checksum → Sai → {"RspCode":"97","Message":"Invalid Checksum"}
2. Tìm đơn hàng (vnp_TxnRef) trong CSDL → Không có → {"RspCode":"01","Message":"Order not Found"}
3. Kiểm tra số tiền (vnp_Amount/100 == amount trong DB) → Sai → {"RspCode":"04","Message":"Invalid Amount"}
4. Kiểm tra trạng thái đơn hàng → Đã xử lý rồi → {"RspCode":"02","Message":"Order already confirmed"}
5. Cập nhật CSDL:
   - vnp_ResponseCode == "00" → Thành công → Update status = PAID
   - Khác → Thất bại → Update status = FAILED
6. Trả về → {"RspCode":"00","Message":"Confirm Success"}
```

> ⚠️ **Trong code demo:** Bước 2, 3, 4 được hardcode `boolean = true` (giả lập). **Trong dự án thực tế, phải truy vấn database thật.**

---

### 2.5 `vnpay_pay.jsp` — Form Nhập Liệu Thanh Toán

**Đường dẫn:** `web/vnpay_pay.jsp`

Form HTML cho phép nhập:
- **Số tiền** (`amount`): Input number, min=1, max=100,000,000
- **Phương thức thanh toán** (`bankCode`):
  - `""` (trống) → Cổng thanh toán VNPAYQR (để VNPay hiển thị danh sách)
  - `"VNPAYQR"` → QR Code
  - `"VNBANK"` → Thẻ ATM nội địa
  - `"INTCARD"` → Thẻ quốc tế
- **Ngôn ngữ** (`language`): `vn` hoặc `en`

#### Cách submit (AJAX):

```javascript
$("#frmCreateOrder").submit(function () {
    var postData = $("#frmCreateOrder").serialize();
    $.ajax({
        type: "POST",
        url: "/vnpay_jsp/vnpayajax",   // → ajaxServlet.java
        data: postData,
        dataType: 'JSON',
        success: function (x) {
            if (x.code === '00') {
                // Thử mở popup VNPay trước
                if (window.vnpay) {
                    vnpay.open({width: 768, height: 600, url: x.data});
                } else {
                    // Fallback: redirect trực tiếp
                    location.href = x.data;
                }
            } else {
                alert(x.Message);
            }
        }
    });
    return false;
});
```

---

### 2.6 `vnpayQuery.java` — Truy Vấn Giao Dịch

**URL Mapping:** `/vnpayquery` (POST)

Dùng để tra cứu trạng thái giao dịch đã thực hiện. Gửi POST request (JSON) đến VNPay API.

**Tham số đầu vào:** `order_id` (vnp_TxnRef), `trans_date` (vnp_CreateDate gốc)

**Cách tính checksum (dùng pipe `|` thay vì `&`):**

```java
String hash_Data = String.join("|",
    vnp_RequestId, vnp_Version, vnp_Command, vnp_TmnCode,
    vnp_TxnRef, vnp_TransDate, vnp_CreateDate, vnp_IpAddr, vnp_OrderInfo
);
```

---

### 2.7 `vnpayRefund.java` — Hoàn Tiền Giao Dịch

**URL Mapping:** `/vnpayrefund` (POST)

**Tham số đầu vào:** `order_id`, `amount`, `trantype` (02=toàn phần, 03=một phần), `trans_date`, `user`

**Cách tính checksum:**

```java
String hash_Data = String.join("|",
    vnp_RequestId, vnp_Version, vnp_Command, vnp_TmnCode,
    vnp_TransactionType, vnp_TxnRef, vnp_Amount, vnp_TransactionNo,
    vnp_TransactionDate, vnp_CreateBy, vnp_CreateDate, vnp_IpAddr, vnp_OrderInfo
);
```

---

### 2.8 `web.xml` — Servlet Mapping

```xml
<servlet-mapping>
    <servlet-name>ajaxServlet</servlet-name>
    <url-pattern>/vnpayajax/*</url-pattern>    <!-- Tạo Payment URL -->
</servlet-mapping>
<servlet-mapping>
    <servlet-name>vnpayQuery</servlet-name>
    <url-pattern>/vnpayquery/*</url-pattern>    <!-- Truy vấn GD -->
</servlet-mapping>
<servlet-mapping>
    <servlet-name>vnpayRefund</servlet-name>
    <url-pattern>/vnpayrefund/*</url-pattern>   <!-- Hoàn tiền -->
</servlet-mapping>
```

---

## 3. Mapping Sang Dự Án Spring Boot

### 3.1 Bảng so sánh Code Demo ↔ Dự án thực tế

| Code Demo (JSP/Servlet) | Dự án SWP391 (Spring Boot) | Ghi chú |
|---|---|---|
| `Config.java` (static fields) | `application.properties` + `@Value` injection | Dùng biến môi trường `.env` |
| `Config.hmacSHA512()` | `PaymentServiceImpl.hmacSHA512()` | Copy trực tiếp, không cần thay đổi |
| `Config.hashAllFields()` | `PaymentServiceImpl.hashAllFields()` | Copy trực tiếp |
| `ajaxServlet.doPost()` | `PaymentController.createPaymentUrl()` | Chuyển thành `@PostMapping` |
| `vnpay_return.jsp` | `PaymentController.vnpayReturn()` hoặc Frontend route `/payment-result` | Dự án dùng Frontend redirect |
| `vnpay_ipn.jsp` | `PaymentController.vnpayIpn()` | `@GetMapping("/payments/vnpay/ipn")` |
| `vnpayQuery.doPost()` | Chưa tích hợp | Có thể bổ sung sau |
| `vnpayRefund.doPost()` | Chưa tích hợp | Có thể bổ sung sau |
| `vnpay_pay.jsp` | `BookingPage.jsx` → `Payment.jsx` | React component |
| `web.xml` servlet mapping | Spring Boot auto-config + `@RequestMapping` | Không cần web.xml |

### 3.2 Các lỗi thường gặp khi chuyển từ JSP sang Spring Boot

#### Lỗi 1: Sai chữ ký (`vnp_SecureHash` không khớp)

**Nguyên nhân phổ biến nhất:**

```java
// ❌ SAI — Code cũ thay + thành %20
String encoded = URLEncoder.encode(value, "US-ASCII").replace("+", "%20");

// ✅ ĐÚNG — Giữ nguyên + (VNPay yêu cầu)
String encoded = URLEncoder.encode(value, "US-ASCII");
```

> VNPay mã hóa khoảng trắng (space) thành `+`. Nếu Merchant thay `+` thành `%20`, chuỗi hash sẽ khác → checksum sai → VNPay báo "Sai chữ ký!".

#### Lỗi 2: 403 Forbidden khi VNPay redirect về backend

**Nguyên nhân:** Spring Security chặn request không có JWT.

**Giải pháp:** Thêm endpoint vào `permitAll()`:

```java
.requestMatchers("/payments/**", "/invoices/**").permitAll()
```

#### Lỗi 3: Timezone sai

**Nguyên nhân:** Dùng `TimeZone.getDefault()` thay vì `Etc/GMT+7`.

```java
// ✅ ĐÚNG
Calendar cld = Calendar.getInstance(TimeZone.getTimeZone("Etc/GMT+7"));
```

#### Lỗi 4: Amount không nhân 100

```java
// ❌ SAI
vnp_Params.put("vnp_Amount", String.valueOf(amount));

// ✅ ĐÚNG (amount tính bằng VND)
vnp_Params.put("vnp_Amount", String.valueOf(amount * 100));
```

---

## 4. Tổng Kết Các Điểm Chính

### 4.1 Checklist tích hợp VNPay

- [x] Có `vnp_TmnCode` và `secretKey` (do VNPay cấp qua email)
- [x] Cấu hình `vnp_ReturnUrl` trỏ đúng địa chỉ Frontend hoặc Backend
- [x] Hàm `hmacSHA512` hoạt động chính xác
- [x] URL-Encode giữ nguyên `+` (KHÔNG thay thành `%20`)
- [x] Amount nhân 100 khi gửi, chia 100 khi nhận
- [x] `vnp_TxnRef` là duy nhất cho mỗi giao dịch
- [x] Spring Security cho phép `/payments/**` public access
- [x] IPN handler xác thực checksum trước khi cập nhật CSDL
- [x] Timezone sử dụng `Etc/GMT+7`

### 4.2 Flow tổng quát trong dự án

```
BookingPage.jsx                           Backend (Spring Boot)                    VNPay Sandbox
     │                                           │                                      │
     │  1. POST /api/bookings                    │                                      │
     │ ─────────────────────────────────────────→ │                                      │
     │  ← { bookingId, invoiceId }               │                                      │
     │                                           │                                      │
     │  2. Navigate → /payment?invoiceId=X       │                                      │
     │                                           │                                      │
Payment.jsx                                      │                                      │
     │  3. GET /api/invoices/{id}                │                                      │
     │ ─────────────────────────────────────────→ │                                      │
     │  ← { items, totalAmount, ... }            │                                      │
     │                                           │                                      │
     │  4. POST /api/payments/vnpay/create       │                                      │
     │ ─────────────────────────────────────────→ │  5. Build payment URL               │
     │                                           │ ────────────────────────────────────→ │
     │  ← { paymentUrl }                         │                                      │
     │                                           │                                      │
     │  6. window.location = paymentUrl          │                                      │
     │ ──────────────────────────────────────────────────────────────────────────────────→│
     │                                           │                                      │
     │                                           │              7. Khách nhập thẻ + OTP │
     │                                           │                                      │
     │  8. Redirect → /payment-result?vnp_...    │                                      │
     │ ←─────────────────────────────────────────────────────────────────────────────────│
     │                                           │                                      │
PaymentResult.jsx                                │  9. IPN notification                 │
     │  10. GET /api/payments/vnpay/return?...   │ ←────────────────────────────────────│
     │ ─────────────────────────────────────────→ │                                      │
     │  ← { invoice updated }                   │  10. Update DB (PAID)                │
     │                                           │                                      │
     │  11. Hiển thị kết quả                     │                                      │
```
