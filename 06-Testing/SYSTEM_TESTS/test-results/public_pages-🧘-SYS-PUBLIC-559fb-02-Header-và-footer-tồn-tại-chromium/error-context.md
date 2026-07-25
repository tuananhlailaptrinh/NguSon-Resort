# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: public_pages.spec.ts >> 🧘 SYS-PUBLIC: Trang Yoga >> TC-YOGA-02: Header và footer tồn tại
- Location: e2e\public_pages.spec.ts:193:7

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: locator('header, nav')
Expected: visible
Error: strict mode violation: locator('header, nav') resolved to 2 elements:
    1) <header class="fixed left-0 right-0 z-50 transition-all duration-300 top-0 glass-header shadow-[0_2px_15px_rgba(0,0,0,0.03)] py-3.5">…</header> aka getByRole('banner')
    2) <nav class="hidden xl:flex space-x-6 font-medium text-sm tracking-wide flex-shrink-0">…</nav> aka getByText('Trang chủPhòng nghỉSpa & Wellness Gói trị liệu đặc trưngĐặt lịch Spa & Trị liệu')

Call log:
  - Expect "toBeVisible" with timeout 8000ms
  - waiting for locator('header, nav')

```

# Page snapshot

```yaml
- generic [ref=e3]:
  - banner [ref=e4]:
    - generic [ref=e6]:
      - link "Ngũ Sơn Resort & Spa" [ref=e7] [cursor=pointer]:
        - /url: /
        - img [ref=e9]
        - generic [ref=e12]:
          - generic [ref=e13]: Ngũ Sơn
          - generic [ref=e14]: Resort & Spa
      - navigation [ref=e15]:
        - link "Trang chủ" [ref=e16] [cursor=pointer]:
          - /url: /
        - link "Phòng nghỉ" [ref=e17] [cursor=pointer]:
          - /url: /phong-o
        - generic [ref=e19] [cursor=pointer]:
          - text: Spa & Wellness
          - img [ref=e20]
        - generic [ref=e23] [cursor=pointer]:
          - text: Ẩm thực
          - img [ref=e24]
      - generic [ref=e26]:
        - generic [ref=e27]:
          - link "Đăng nhập" [ref=e28] [cursor=pointer]:
            - /url: /dang-nhap
          - generic [ref=e29]: "|"
          - link "Đăng ký" [ref=e30] [cursor=pointer]:
            - /url: /dang-ky
        - button "VI" [ref=e32] [cursor=pointer]:
          - img [ref=e33]
          - generic [ref=e36]: VI
          - img [ref=e37]
        - link "Đặt lịch" [ref=e39] [cursor=pointer]:
          - /url: /dat-lich
  - main [ref=e40]:
    - generic [ref=e42]:
      - generic [ref=e43]:
        - text: Yoga & Thiền định
        - heading "Tìm Lại Sự Tĩnh Lặng Giữa Đại Ngàn" [level=1] [ref=e44]
        - paragraph [ref=e45]: Các lớp học yoga ngoài trời và thiền chánh niệm tại Ngũ Sơn được thiết kế tỉ mỉ nhằm giúp bạn thanh lọc tâm trí, gia tăng dẻo dai và sạc đầy năng lượng tích cực từ tự nhiên.
      - generic [ref=e46]:
        - heading "Giảng Viên Đồng Hành Của Bạn" [level=2] [ref=e47]
        - generic [ref=e48]:
          - generic [ref=e49]:
            - img [ref=e51]
            - generic [ref=e55]:
              - text: Master Yoga
              - heading "Master Kim Nguyễn" [level=4] [ref=e56]
              - paragraph [ref=e57]: Học tập tại Rishikesh (Ấn Độ), hơn 15 năm đào tạo các liệu trình yoga trị liệu cột sống và phục hồi chấn thương sâu cho học viên quốc tế.
          - generic [ref=e58]:
            - img [ref=e60]
            - generic [ref=e64]:
              - text: Thiền Sư
              - heading "Thiền Sư Minh Đạo" [level=4] [ref=e65]
              - paragraph [ref=e66]: Chuyên gia chánh niệm ứng dụng, hướng dẫn các khóa thiền thở hơi thở bụng Vipassana giúp chữa lành hội chứng lo âu, mất ngủ.
      - generic [ref=e67]:
        - generic [ref=e68]:
          - generic [ref=e69]:
            - generic [ref=e70]: 60 Phút / lớp
            - heading "Yoga Hatha Đón Bình Minh" [level=3] [ref=e71]
            - paragraph [ref=e72]: Bài tập khởi động toàn diện vào lúc 5:30 sáng trên sàn gỗ thông mở hướng ra thung lũng. Giúp kéo giãn cơ xương khớp, thúc đẩy tuần hoàn máu và đánh thức cơ thể một cách nhẹ nhàng nhất đón ngày mới.
            - generic [ref=e73]:
              - generic [ref=e74]:
                - img [ref=e75]
                - text: "Trình độ: Mọi cấp độ (Cơ bản đến Trung cấp)"
              - generic [ref=e78]:
                - img [ref=e79]
                - text: "Hướng dẫn: Master Kim Nguyễn (15 năm kinh nghiệm)"
          - link "Đăng ký lớp học" [ref=e84] [cursor=pointer]:
            - /url: /dat-lich
            - text: Đăng ký lớp học
            - img [ref=e85]
        - generic [ref=e87]:
          - generic [ref=e88]:
            - generic [ref=e89]: 45 Phút / lớp
            - heading "Thiền Thở & Tĩnh Tâm Sâu" [level=3] [ref=e90]
            - paragraph [ref=e91]: Các bài thực hành kiểm soát hơi thở Pranayama kết hợp thiền âm thanh chuông xoay Tây Tạng. Hỗ trợ xoa dịu lo âu, cải thiện chứng mất ngủ và giảm căng thẳng hệ thần kinh trung ương nhanh chóng.
            - generic [ref=e92]:
              - generic [ref=e93]:
                - img [ref=e94]
                - text: "Trình độ: Mọi cấp độ"
              - generic [ref=e97]:
                - img [ref=e98]
                - text: "Hướng dẫn: Thiền sư Minh Đạo"
          - link "Đăng ký lớp học" [ref=e103] [cursor=pointer]:
            - /url: /dat-lich
            - text: Đăng ký lớp học
            - img [ref=e104]
        - generic [ref=e106]:
          - generic [ref=e107]:
            - generic [ref=e108]: 90 Phút / lớp
            - heading "Chánh Niệm Đi Bộ (Forest Forest Walk)" [level=3] [ref=e109]
            - paragraph [ref=e110]: Liệu trình thiền hành đi chân trần trên thảm cỏ xuyên qua rừng thông nguyên sinh. Học cách giữ nhịp thở đồng bộ với bước chân, cảm nhận trọn vẹn xúc giác với đất mẹ giúp sạc lại năng lượng sinh học tự nhiên.
            - generic [ref=e111]:
              - generic [ref=e112]:
                - img [ref=e113]
                - text: "Trình độ: Mọi cấp độ"
              - generic [ref=e116]:
                - img [ref=e117]
                - text: "Hướng dẫn: Hướng dẫn viên Dân Tộc Địa Phương"
          - link "Đăng ký lớp học" [ref=e122] [cursor=pointer]:
            - /url: /dat-lich
            - text: Đăng ký lớp học
            - img [ref=e123]
  - contentinfo [ref=e125]:
    - generic [ref=e128]:
      - generic [ref=e129]:
        - generic [ref=e130]:
          - generic [ref=e131]:
            - img [ref=e133]
            - generic [ref=e136]: Ngũ Sơn Resort
          - paragraph [ref=e137]: Nơi kết hợp tinh hoa của thiên nhiên núi rừng và các liệu pháp trị liệu cổ truyền, giúp khơi nguồn sức sống mới và nuôi dưỡng tâm hồn bạn.
          - generic [ref=e138]:
            - link "Facebook" [ref=e139] [cursor=pointer]:
              - /url: "#"
              - img [ref=e140]
            - link "Instagram" [ref=e142] [cursor=pointer]:
              - /url: "#"
              - img [ref=e143]
            - link "Youtube" [ref=e146] [cursor=pointer]:
              - /url: "#"
              - img [ref=e147]
        - generic [ref=e150]:
          - heading "Khám Phá" [level=4] [ref=e151]
          - list [ref=e152]:
            - listitem [ref=e153]:
              - link "Trang chủ" [ref=e154] [cursor=pointer]:
                - /url: /
            - listitem [ref=e155]:
              - link "Liệu Trình Chữa Lành" [ref=e156] [cursor=pointer]:
                - /url: /#services
            - listitem [ref=e157]:
              - link "Phòng nghỉ" [ref=e158] [cursor=pointer]:
                - /url: /phong-o
            - listitem [ref=e159]:
              - link "Đặt lịch" [ref=e160] [cursor=pointer]:
                - /url: /dat-lich
        - generic [ref=e161]:
          - heading "Liệu Trình Chữa Lành" [level=4] [ref=e162]
          - list [ref=e163]:
            - listitem [ref=e164]: Ẩm thực thực dưỡng organic
            - listitem [ref=e165]: Massage & Spa thảo dược
            - listitem [ref=e166]: Yoga thở & Thiền định phục hồi
            - listitem [ref=e167]: Vật lý trị liệu cột sống
        - generic [ref=e168]:
          - heading "Liên Hệ" [level=4] [ref=e169]
          - list [ref=e170]:
            - listitem [ref=e171]:
              - img [ref=e172]
              - generic [ref=e175]: Thung Lũng Ngũ Sơn, Xã Hòa Ninh, Huyện Hòa Vang, Đà Nẵng
            - listitem [ref=e176]:
              - img [ref=e177]
              - generic [ref=e179]: 1900 8888 (Hotline 24/7)
            - listitem [ref=e180]:
              - img [ref=e181]
              - generic [ref=e184]: info@ngusonresort.com.vn
      - generic [ref=e185]:
        - paragraph [ref=e186]: © 2026 Ngũ Sơn Resort. Tất cả các quyền được bảo lưu.
        - generic [ref=e187]:
          - link "Chính sách bảo mật" [ref=e188] [cursor=pointer]:
            - /url: "#"
          - link "Điều khoản dịch vụ" [ref=e189] [cursor=pointer]:
            - /url: "#"
```

# Test source

```ts
  97  |     const count = await buttons.count();
  98  |     expect(count).toBeGreaterThanOrEqual(2);
  99  |   });
  100 | 
  101 |   test('TC-ROOMS-04: Nội dung trang chứa từ khóa phòng nghỉ', async ({ page }) => {
  102 |     await page.goto('/phong-o');
  103 |     await page.waitForLoadState('networkidle');
  104 | 
  105 |     // Phải có nội dung tiếng Việt về phòng nghỉ
  106 |     await expect(page.locator('body')).toContainText(/phòng|bungalow|villa|nghỉ|giá/i);
  107 |   });
  108 | 
  109 |   test('TC-ROOMS-05: Bộ lọc "Tất cả" hoạt động', async ({ page }) => {
  110 |     await page.goto('/phong-o');
  111 |     await page.waitForLoadState('networkidle');
  112 | 
  113 |     // Tìm button "Tất cả" hoặc "All"
  114 |     const allBtn = page.locator('button').filter({ hasText: /tất cả|all/i }).first();
  115 |     if (await allBtn.count() > 0) {
  116 |       await allBtn.click();
  117 |       await page.waitForTimeout(500);
  118 |       // Sau click vẫn có nội dung
  119 |       await expect(page.locator('body')).toContainText(/phòng|bungalow|villa/i);
  120 |     } else {
  121 |       // Nếu không tìm thấy button, test vẫn pass (optional test)
  122 |       test.skip();
  123 |     }
  124 |   });
  125 | 
  126 | });
  127 | 
  128 | // ─── Spa Page ────────────────────────────────────────────────────────────────
  129 | 
  130 | test.describe('💆 SYS-PUBLIC: Trang Spa', () => {
  131 | 
  132 |   test('TC-SPA-01: Trang /spa load thành công', async ({ page }) => {
  133 |     await page.goto('/spa');
  134 |     await page.waitForLoadState('networkidle');
  135 | 
  136 |     await expect(page.locator('body')).not.toBeEmpty();
  137 |     await expect(page.locator('body')).toContainText(/spa|trị liệu|massage|dịch vụ/i);
  138 |   });
  139 | 
  140 |   test('TC-SPA-02: Header và footer tồn tại trên trang Spa', async ({ page }) => {
  141 |     await page.goto('/spa');
  142 |     await page.waitForLoadState('networkidle');
  143 | 
  144 |     await expect(page.locator('header, nav')).toBeVisible();
  145 |     await expect(page.locator('footer')).toBeVisible();
  146 |   });
  147 | 
  148 |   test('TC-SPA-03: Có heading mô tả dịch vụ spa', async ({ page }) => {
  149 |     await page.goto('/spa');
  150 |     await page.waitForLoadState('networkidle');
  151 | 
  152 |     const headings = page.locator('h1, h2, h3');
  153 |     const count = await headings.count();
  154 |     expect(count).toBeGreaterThanOrEqual(1);
  155 |   });
  156 | 
  157 | });
  158 | 
  159 | // ─── Restaurant Page ─────────────────────────────────────────────────────────
  160 | 
  161 | test.describe('🍽️ SYS-PUBLIC: Trang Nhà hàng', () => {
  162 | 
  163 |   test('TC-REST-01: Trang /nha-hang load thành công', async ({ page }) => {
  164 |     await page.goto('/nha-hang');
  165 |     await page.waitForLoadState('networkidle');
  166 | 
  167 |     await expect(page.locator('body')).not.toBeEmpty();
  168 |     await expect(page.locator('body')).toContainText(/nhà hàng|restaurant|thực đơn|món|ăn/i);
  169 |   });
  170 | 
  171 |   test('TC-REST-02: Header và footer tồn tại', async ({ page }) => {
  172 |     await page.goto('/nha-hang');
  173 |     await page.waitForLoadState('networkidle');
  174 | 
  175 |     await expect(page.locator('header, nav')).toBeVisible();
  176 |     await expect(page.locator('footer')).toBeVisible();
  177 |   });
  178 | 
  179 | });
  180 | 
  181 | // ─── Yoga Page ───────────────────────────────────────────────────────────────
  182 | 
  183 | test.describe('🧘 SYS-PUBLIC: Trang Yoga', () => {
  184 | 
  185 |   test('TC-YOGA-01: Trang /yoga load thành công', async ({ page }) => {
  186 |     await page.goto('/yoga');
  187 |     await page.waitForLoadState('networkidle');
  188 | 
  189 |     await expect(page.locator('body')).not.toBeEmpty();
  190 |     await expect(page.locator('body')).toContainText(/yoga|thiền|lớp học|sức khỏe/i);
  191 |   });
  192 | 
  193 |   test('TC-YOGA-02: Header và footer tồn tại', async ({ page }) => {
  194 |     await page.goto('/yoga');
  195 |     await page.waitForLoadState('networkidle');
  196 | 
> 197 |     await expect(page.locator('header, nav')).toBeVisible();
      |                                               ^ Error: expect(locator).toBeVisible() failed
  198 |     await expect(page.locator('footer')).toBeVisible();
  199 |   });
  200 | 
  201 | });
  202 | 
  203 | // ─── Therapy Page ────────────────────────────────────────────────────────────
  204 | 
  205 | test.describe('🩺 SYS-PUBLIC: Trang Vật lý trị liệu', () => {
  206 | 
  207 |   test('TC-THERAPY-01: Trang /vat-ly-tri-lieu load thành công', async ({ page }) => {
  208 |     await page.goto('/vat-ly-tri-lieu');
  209 |     await page.waitForLoadState('networkidle');
  210 | 
  211 |     await expect(page.locator('body')).not.toBeEmpty();
  212 |     await expect(page.locator('body')).toContainText(/trị liệu|vật lý|therapy|phục hồi/i);
  213 |   });
  214 | 
  215 | });
  216 | 
  217 | // ─── Promotions Page ─────────────────────────────────────────────────────────
  218 | 
  219 | test.describe('🎁 SYS-PUBLIC: Trang Khuyến mãi', () => {
  220 | 
  221 |   test('TC-PROMO-01: Trang /khuyen-mai load thành công', async ({ page }) => {
  222 |     await page.goto('/khuyen-mai');
  223 |     await page.waitForLoadState('networkidle');
  224 | 
  225 |     await expect(page.locator('body')).not.toBeEmpty();
  226 |     await expect(page.locator('body')).toContainText(/khuyến mãi|ưu đãi|promotion|giảm giá/i);
  227 |   });
  228 | 
  229 | });
  230 | 
  231 | // ─── Navigation Cross-linking ─────────────────────────────────────────────────
  232 | 
  233 | test.describe('🔗 SYS-PUBLIC: Cross-page Navigation', () => {
  234 | 
  235 |   test('TC-NAV-01: Điều hướng từ Home sang Spa qua header', async ({ page }) => {
  236 |     await page.goto('/');
  237 |     await page.waitForLoadState('networkidle');
  238 | 
  239 |     const spaLink = page.locator('a[href="/spa"]').first();
  240 |     await spaLink.click();
  241 | 
  242 |     await expect(page).toHaveURL(/spa/);
  243 |     await page.waitForLoadState('networkidle');
  244 |     await expect(page.locator('body')).toContainText(/spa|trị liệu|massage/i);
  245 |   });
  246 | 
  247 |   test('TC-NAV-02: Điều hướng từ Spa về trang chủ', async ({ page }) => {
  248 |     await page.goto('/spa');
  249 |     await page.waitForLoadState('networkidle');
  250 | 
  251 |     const homeLink = page.locator('a[href="/"]').first();
  252 |     await homeLink.click();
  253 | 
  254 |     await expect(page).toHaveURL('http://localhost:5173/');
  255 |   });
  256 | 
  257 |   test('TC-NAV-03: Điều hướng từ Phòng ở sang trang Đăng nhập', async ({ page }) => {
  258 |     await page.goto('/phong-o');
  259 |     await page.waitForLoadState('networkidle');
  260 | 
  261 |     const loginLink = page.locator('a[href="/dang-nhap"]').first();
  262 |     await loginLink.click();
  263 | 
  264 |     await expect(page).toHaveURL(/dang-nhap/);
  265 |   });
  266 | 
  267 |   test('TC-NAV-04: Trang 404/không tồn tại không crash app', async ({ page }) => {
  268 |     // Navigate đến URL không tồn tại - không được crash
  269 |     await page.goto('/trang-khong-ton-tai');
  270 |     await page.waitForLoadState('networkidle');
  271 | 
  272 |     // App vẫn chạy (có body content)
  273 |     await expect(page.locator('body')).not.toBeEmpty();
  274 |   });
  275 | 
  276 | });
  277 | 
```