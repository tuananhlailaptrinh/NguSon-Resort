# UI/UX Guidelines

Tài liệu này quy định các tiêu chuẩn thiết kế giao diện (UI) và trải nghiệm người dùng (UX) cho dự án Ngu Son Resort, nhằm mang lại trải nghiệm sang trọng, hiện đại, và phản hồi mượt mà.

---

## 1. Design System & Aesthetics (Hệ Thống Thiết Kế)

Dự án hướng tới phong cách thiết kế **Premium Resort & Wellness**, kết hợp giữa tối giản hiện đại (Minimalism) và sang trọng (Luxury).

### 1.1 Bảng Màu (Color Palette)
Tránh sử dụng các màu cơ bản thô (red, blue, green nguyên bản). Hãy sử dụng hệ màu HSL được tinh chỉnh hài hòa:

* **Primary (Chủ đạo):** Xanh ngọc hoặc xanh lục dưỡng sinh trầm ấm đại diện cho Spa & Resort.
  - HSL: `hsl(150, 40%, 24%)` (Deep Emerald)
  - HSL: `hsl(35, 30%, 50%)` (Warm Bronze - dùng làm điểm nhấn)
* **Secondary (Phụ trợ):**
  - HSL: `hsl(210, 20%, 98%)` (Soft Gray) cho background
  - HSL: `hsl(210, 20%, 15%)` (Charcoal) cho chữ/dark theme
* **Accent (Điểm nhấn/Trạng thái):**
  - Success: `hsl(145, 63%, 42%)` (Mint)
  - Warning: `hsl(43, 96%, 56%)` (Amber)
  - Error/Destructive: `hsl(354, 70%, 54%)` (Crimson)
* **Gradients:**
  - Sử dụng các dải màu chuyển tiếp tinh tế từ Emerald sang Bronze hoặc Charcoal sang Slate để làm nổi bật các nút hành động (CTA) hoặc card dịch vụ cao cấp.

### 1.2 Typography (Kiểu Chữ)
* Sử dụng font chữ hiện đại từ Google Fonts: **Outfit** hoặc **Inter**.
* Tránh sử dụng font mặc định của trình duyệt (Times New Roman, Arial).
* Thống nhất phân cấp tiêu đề (Hierarchy):
  - `h1`: Bold, 2.5rem, letter-spacing -0.05em (Chỉ dùng duy nhất 1 thẻ h1 mỗi trang để tối ưu SEO)
  - `h2`: Semi-Bold, 1.8rem
  - `h3`: Medium, 1.4rem
  - Body text: Regular, 1rem, line-height 1.6

---

## 2. Dynamic & Responsive Layouts (Bố Cục Động & Đáp Ứng)

### 2.1 Responsive Design
* Hỗ trợ thiết kế Mobile-First.
* Sử dụng Grid và Flexbox linh hoạt để layout tự động co giãn theo các breakpoint tiêu chuẩn:
  - Mobile: `< 640px`
  - Tablet: `640px` đến `1024px`
  - Desktop: `> 1024px`

### 2.2 Glassmorphism & Shadows
* Sử dụng hiệu ứng mờ kính (Glassmorphism) cho các hộp thoại pop-up, header, và thanh điều hướng:
  `background: rgba(255, 255, 255, 0.7); backdrop-filter: blur(10px);`
* Sử dụng đổ bóng mềm (Soft Shadows) thay vì viền đen cứng:
  `box-shadow: 0 4px 30px rgba(0, 0, 0, 0.03);`

---

## 3. Micro-Animations & Interactions (Tương Tác & Hiệu Ứng)

Giao diện cần tạo cảm giác sinh động và phản hồi ngay lập tức với hành động của người dùng:

* **Hover Effects:** Tất cả các phần tử tương tác (button, link, card) phải có hiệu ứng hover mượt mà (`transition: all 0.3s ease`).
* **Active State:** Giảm nhẹ tỷ lệ khi click (`transform: scale(0.98)`).
* **Feedback Loading:** Sử dụng skeleton loader hoặc spinner tự thiết kế thay vì để màn hình trống trong thời gian tải dữ liệu.
* **Transitions:** Màn hình chuyển cảnh giữa các bước đặt phòng (Wizard Steps) sử dụng hiệu ứng fade-in mượt mà.

---

## 4. SEO & Accessibility (SEO & Khả Năng Tiếp Cận)

* Đảm bảo mọi hình ảnh đều có thuộc tính `alt` mô tả đầy đủ.
* Đặt thuộc tính `id` duy nhất và có ý nghĩa cho tất cả các phần tử tương tác quan trọng nhằm phục vụ kiểm thử tự động (Browser Testing).
* Đảm bảo độ tương phản (Color Contrast) giữa chữ và nền đạt tối thiểu tỉ lệ 4.5:1 để thân thiện với người dùng.
