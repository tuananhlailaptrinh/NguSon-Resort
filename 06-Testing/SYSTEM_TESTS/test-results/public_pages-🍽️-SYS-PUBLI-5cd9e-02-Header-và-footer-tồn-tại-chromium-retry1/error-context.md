# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: public_pages.spec.ts >> 🍽️ SYS-PUBLIC: Trang Nhà hàng >> TC-REST-02: Header và footer tồn tại
- Location: e2e\public_pages.spec.ts:171:7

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
    - generic [ref=e41]:
      - generic [ref=e47]:
        - paragraph [ref=e49]: A Culinary Journey
        - heading "NGŨ SƠN" [level=1] [ref=e50]
        - paragraph [ref=e52]: Nâng tầm ẩm thực thực dưỡng
      - generic [ref=e53]:
        - img [ref=e54]
        - heading "Ẩm Thực Ngũ Sơn" [level=2] [ref=e56]
        - paragraph [ref=e57]: "\"Sự tinh tế và đa dạng của ẩm thực thực dưỡng đã tạo nên một bức tranh ẩm thực độc đáo, đầy màu sắc. Ngũ Sơn mang đến sự kết hợp hài hòa giữa các món ăn truyền thống, rau củ hữu cơ tự trồng và kỹ thuật chế biến hiện đại.\""
        - paragraph [ref=e58]: Với thực đơn bao gồm các món ăn kinh điển lấy cảm hứng từ thiên nhiên, chúng tôi mong muốn giới thiệu hương vị thuần khiết đến bạn bè quốc tế, để họ có thể cảm nhận trọn vẹn sự tinh túy của nền ẩm thực này.
        - heading "Nguyên Liệu Tự Nhiên" [level=2] [ref=e60]
        - paragraph [ref=e61]: Tại Ngũ Sơn, mọi nguyên liệu đều được đảm bảo nguồn gốc và chất lượng tốt nhất, giúp thực khách có thể cảm nhận được hương vị nguyên bản. Từ các loại rau thơm, gia vị đến các loại hạt, mỗi nguyên liệu đều được tuyển chọn kỹ lưỡng, tạo nên những món ăn không chỉ ngon miệng mà còn đáng nhớ.
      - generic [ref=e64]:
        - generic [ref=e65]:
          - heading "Thực Đơn Ngũ Sơn" [level=2] [ref=e66]
          - paragraph [ref=e67]: Tinh Hoa Ẩm Thực Thực Dưỡng
        - generic [ref=e68]:
          - button [disabled] [ref=e69]:
            - img [ref=e70]
          - button [ref=e72]:
            - img [ref=e73]
          - generic [ref=e76]:
            - generic [ref=e82]:
              - img [ref=e83]
              - heading "Thực Đơn Ngũ Sơn" [level=2] [ref=e85]
              - paragraph [ref=e87]: M E N U B O O K
            - generic [ref=e88]:
              - img [ref=e91]
              - generic [ref=e94]:
                - heading "Món Ăn Khác" [level=3] [ref=e95]: Món Ăn Khác
                - generic [ref=e98]: "- 3 -"
      - generic [ref=e99]:
        - heading "Trải Nghiệm Ngay" [level=3] [ref=e100]
        - link "Đặt Bàn Ngay" [ref=e101] [cursor=pointer]:
          - /url: /dat-lich
  - contentinfo [ref=e102]:
    - generic [ref=e105]:
      - generic [ref=e106]:
        - generic [ref=e107]:
          - generic [ref=e108]:
            - img [ref=e110]
            - generic [ref=e113]: Ngũ Sơn Resort
          - paragraph [ref=e114]: Nơi kết hợp tinh hoa của thiên nhiên núi rừng và các liệu pháp trị liệu cổ truyền, giúp khơi nguồn sức sống mới và nuôi dưỡng tâm hồn bạn.
          - generic [ref=e115]:
            - link "Facebook" [ref=e116] [cursor=pointer]:
              - /url: "#"
              - img [ref=e117]
            - link "Instagram" [ref=e119] [cursor=pointer]:
              - /url: "#"
              - img [ref=e120]
            - link "Youtube" [ref=e123] [cursor=pointer]:
              - /url: "#"
              - img [ref=e124]
        - generic [ref=e127]:
          - heading "Khám Phá" [level=4] [ref=e128]
          - list [ref=e129]:
            - listitem [ref=e130]:
              - link "Trang chủ" [ref=e131] [cursor=pointer]:
                - /url: /
            - listitem [ref=e132]:
              - link "Liệu Trình Chữa Lành" [ref=e133] [cursor=pointer]:
                - /url: /#services
            - listitem [ref=e134]:
              - link "Phòng nghỉ" [ref=e135] [cursor=pointer]:
                - /url: /phong-o
            - listitem [ref=e136]:
              - link "Đặt lịch" [ref=e137] [cursor=pointer]:
                - /url: /dat-lich
        - generic [ref=e138]:
          - heading "Liệu Trình Chữa Lành" [level=4] [ref=e139]
          - list [ref=e140]:
            - listitem [ref=e141]: Ẩm thực thực dưỡng organic
            - listitem [ref=e142]: Massage & Spa thảo dược
            - listitem [ref=e143]: Yoga thở & Thiền định phục hồi
            - listitem [ref=e144]: Vật lý trị liệu cột sống
        - generic [ref=e145]:
          - heading "Liên Hệ" [level=4] [ref=e146]
          - list [ref=e147]:
            - listitem [ref=e148]:
              - img [ref=e149]
              - generic [ref=e152]: Thung Lũng Ngũ Sơn, Xã Hòa Ninh, Huyện Hòa Vang, Đà Nẵng
            - listitem [ref=e153]:
              - img [ref=e154]
              - generic [ref=e156]: 1900 8888 (Hotline 24/7)
            - listitem [ref=e157]:
              - img [ref=e158]
              - generic [ref=e161]: info@ngusonresort.com.vn
      - generic [ref=e162]:
        - paragraph [ref=e163]: © 2026 Ngũ Sơn Resort. Tất cả các quyền được bảo lưu.
        - generic [ref=e164]:
          - link "Chính sách bảo mật" [ref=e165] [cursor=pointer]:
            - /url: "#"
          - link "Điều khoản dịch vụ" [ref=e166] [cursor=pointer]:
            - /url: "#"
```

# Test source

```ts
  75  |     await page.waitForLoadState('networkidle');
  76  | 
  77  |     await expect(page.locator('body')).not.toBeEmpty();
  78  |     await expect(page.locator('header, nav')).toBeVisible();
  79  |   });
  80  | 
  81  |   test('TC-ROOMS-02: Danh sách phòng hiển thị (ít nhất 1 phòng)', async ({ page }) => {
  82  |     await page.goto('/phong-o');
  83  |     await page.waitForLoadState('networkidle');
  84  | 
  85  |     // Tìm các card phòng (div có chứa thông tin phòng)
  86  |     const roomCards = page.locator('[class*="card"], [class*="room"], article, section > div > div');
  87  |     const count = await roomCards.count();
  88  |     expect(count).toBeGreaterThanOrEqual(1);
  89  |   });
  90  | 
  91  |   test('TC-ROOMS-03: Filter category buttons tồn tại', async ({ page }) => {
  92  |     await page.goto('/phong-o');
  93  |     await page.waitForLoadState('networkidle');
  94  | 
  95  |     // Có ít nhất 2 filter buttons (Tất cả, Bungalow, Villa,...)
  96  |     const buttons = page.locator('button');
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
> 175 |     await expect(page.locator('header, nav')).toBeVisible();
      |                                               ^ Error: expect(locator).toBeVisible() failed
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
  197 |     await expect(page.locator('header, nav')).toBeVisible();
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
```