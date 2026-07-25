# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: auth_flow.spec.ts >> 🔐 SYS-AUTH: Authentication Flow >> TC-AUTH-05: Trang đăng ký render đầy đủ các phần tử
- Location: e2e\auth_flow.spec.ts:137:7

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: locator('a[href="/dang-nhap"]')
Expected: visible
Error: strict mode violation: locator('a[href="/dang-nhap"]') resolved to 3 elements:
    1) <a href="/dang-nhap" data-discover="true" class="whitespace-nowrap px-2.5 py-1.5 text-xs font-semibold tracking-wider transition-colors duration-300 hover:text-[#cda250] text-sage-700">Đăng nhập</a> aka getByRole('link', { name: 'Đăng nhập', exact: true })
    2) <a href="/dang-nhap" data-discover="true" class="text-center py-2.5 text-sm font-medium text-sage-700 hover:text-primary-900 transition-colors duration-200 border border-primary-100/50">Đăng nhập</a> aka locator('#mobile-menu').getByText('Đăng nhập')
    3) <a href="/dang-nhap" data-discover="true" class="font-bold text-[#b28a50] hover:text-[#1a2f23] transition-colors">Đăng nhập ngay</a> aka getByRole('link', { name: 'Đăng nhập ngay' })

Call log:
  - Expect "toBeVisible" with timeout 8000ms
  - waiting for locator('a[href="/dang-nhap"]')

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
    - generic [ref=e43]:
      - link "Quay lại trang chủ" [ref=e45] [cursor=pointer]:
        - /url: /
        - img [ref=e46]
        - generic [ref=e48]: Quay lại trang chủ
      - generic [ref=e49]:
        - img [ref=e51]
        - heading "Đăng Ký Thành Viên" [level=2] [ref=e53]
        - paragraph [ref=e54]: Trở thành hội viên để nhận đặc quyền và ưu đãi nghỉ dưỡng tốt nhất
      - generic [ref=e55]:
        - generic [ref=e57]:
          - generic: Họ và Tên
          - img [ref=e59]
          - textbox [ref=e62]
        - generic [ref=e63]:
          - generic [ref=e65]:
            - generic: Địa Chỉ Email
            - img [ref=e67]
            - textbox [ref=e70]
          - generic [ref=e72]:
            - generic: Số Điện Thoại
            - img [ref=e74]
            - textbox [ref=e76]
        - generic [ref=e77]:
          - generic [ref=e79]:
            - generic: Mật Khẩu
            - img [ref=e81]
            - textbox [ref=e84]
            - button [ref=e85] [cursor=pointer]:
              - img [ref=e86]
          - generic [ref=e90]:
            - generic: Nhập Lại Mật Khẩu
            - img [ref=e92]
            - textbox [ref=e95]
            - button [ref=e96] [cursor=pointer]:
              - img [ref=e97]
        - generic [ref=e101] [cursor=pointer]:
          - checkbox "Tôi đồng ý với các Chính sách bảo mật và Điều khoản hội viên của khu nghỉ dưỡng." [ref=e102]
          - generic [ref=e103]:
            - text: Tôi đồng ý với các
            - button "Chính sách bảo mật" [ref=e104]
            - text: và
            - button "Điều khoản hội viên" [ref=e105]
            - text: của khu nghỉ dưỡng.
        - button "Đăng Ký Tài Khoản" [ref=e107] [cursor=pointer]
      - generic [ref=e108]:
        - text: Bạn đã có tài khoản?
        - link "Đăng nhập ngay" [ref=e109] [cursor=pointer]:
          - /url: /dang-nhap
  - contentinfo [ref=e110]:
    - generic [ref=e113]:
      - generic [ref=e114]:
        - generic [ref=e115]:
          - generic [ref=e116]:
            - img [ref=e118]
            - generic [ref=e121]: Ngũ Sơn Resort
          - paragraph [ref=e122]: Nơi kết hợp tinh hoa của thiên nhiên núi rừng và các liệu pháp trị liệu cổ truyền, giúp khơi nguồn sức sống mới và nuôi dưỡng tâm hồn bạn.
          - generic [ref=e123]:
            - link "Facebook" [ref=e124] [cursor=pointer]:
              - /url: "#"
              - img [ref=e125]
            - link "Instagram" [ref=e127] [cursor=pointer]:
              - /url: "#"
              - img [ref=e128]
            - link "Youtube" [ref=e131] [cursor=pointer]:
              - /url: "#"
              - img [ref=e132]
        - generic [ref=e135]:
          - heading "Khám Phá" [level=4] [ref=e136]
          - list [ref=e137]:
            - listitem [ref=e138]:
              - link "Trang chủ" [ref=e139] [cursor=pointer]:
                - /url: /
            - listitem [ref=e140]:
              - link "Liệu Trình Chữa Lành" [ref=e141] [cursor=pointer]:
                - /url: /#services
            - listitem [ref=e142]:
              - link "Phòng nghỉ" [ref=e143] [cursor=pointer]:
                - /url: /phong-o
            - listitem [ref=e144]:
              - link "Đặt lịch" [ref=e145] [cursor=pointer]:
                - /url: /dat-lich
        - generic [ref=e146]:
          - heading "Liệu Trình Chữa Lành" [level=4] [ref=e147]
          - list [ref=e148]:
            - listitem [ref=e149]: Ẩm thực thực dưỡng organic
            - listitem [ref=e150]: Massage & Spa thảo dược
            - listitem [ref=e151]: Yoga thở & Thiền định phục hồi
            - listitem [ref=e152]: Vật lý trị liệu cột sống
        - generic [ref=e153]:
          - heading "Liên Hệ" [level=4] [ref=e154]
          - list [ref=e155]:
            - listitem [ref=e156]:
              - img [ref=e157]
              - generic [ref=e160]: Thung Lũng Ngũ Sơn, Xã Hòa Ninh, Huyện Hòa Vang, Đà Nẵng
            - listitem [ref=e161]:
              - img [ref=e162]
              - generic [ref=e164]: 1900 8888 (Hotline 24/7)
            - listitem [ref=e165]:
              - img [ref=e166]
              - generic [ref=e169]: info@ngusonresort.com.vn
      - generic [ref=e170]:
        - paragraph [ref=e171]: © 2026 Ngũ Sơn Resort. Tất cả các quyền được bảo lưu.
        - generic [ref=e172]:
          - link "Chính sách bảo mật" [ref=e173] [cursor=pointer]:
            - /url: "#"
          - link "Điều khoản dịch vụ" [ref=e174] [cursor=pointer]:
            - /url: "#"
```

# Test source

```ts
  55  |     await expect(page.locator('h2')).toBeVisible();
  56  | 
  57  |     // Input email
  58  |     const emailInput = page.locator('input[type="text"]').first();
  59  |     await expect(emailInput).toBeVisible();
  60  | 
  61  |     // Input password
  62  |     const pwInput = page.locator('input[type="password"]').first();
  63  |     await expect(pwInput).toBeVisible();
  64  | 
  65  |     // Submit button
  66  |     const submitBtn = page.locator('button[type="submit"]').first();
  67  |     await expect(submitBtn).toBeVisible();
  68  | 
  69  |     // Link đến trang đăng ký
  70  |     const registerLink = page.locator('a[href="/dang-ky"]');
  71  |     await expect(registerLink).toBeVisible();
  72  | 
  73  |     // Link quên mật khẩu
  74  |     const forgotLink = page.locator('a[href="/quen-mat-khau"]');
  75  |     await expect(forgotLink).toBeVisible();
  76  |   });
  77  | 
  78  |   // ── TC-AUTH-02 ──────────────────────────────────────────────────────────
  79  |   test('TC-AUTH-02: Submit form rỗng hiển thị lỗi validation', async ({ page }) => {
  80  |     await page.goto('/dang-nhap');
  81  |     await page.waitForLoadState('networkidle');
  82  | 
  83  |     // Click submit khi form trống
  84  |     const submitBtn = page.locator('button[type="submit"]').first();
  85  |     await submitBtn.click();
  86  | 
  87  |     // Kỳ vọng hiển thị thông báo lỗi (vì email/password trống)
  88  |     await expect(page.locator('body')).toContainText(/email|mật khẩu|trống|vui lòng/i);
  89  |   });
  90  | 
  91  |   // ── TC-AUTH-03 ──────────────────────────────────────────────────────────
  92  |   test('TC-AUTH-03: Toggle hiển thị/ẩn mật khẩu hoạt động', async ({ page }) => {
  93  |     await page.goto('/dang-nhap');
  94  |     await page.waitForLoadState('networkidle');
  95  | 
  96  |     const pwInput = page.locator('input[type="password"]').first();
  97  |     await expect(pwInput).toHaveAttribute('type', 'password');
  98  | 
  99  |     // Click icon toggle (button trong vùng password)
  100 |     const toggleBtn = page.locator('button[type="button"]').first();
  101 |     await toggleBtn.click();
  102 | 
  103 |     // Password field thành text
  104 |     const pwInputAfter = page.locator('input[type="text"]').nth(1);
  105 |     await expect(pwInputAfter).toBeVisible();
  106 |   });
  107 | 
  108 |   // ── TC-AUTH-04 ──────────────────────────────────────────────────────────
  109 |   test('TC-AUTH-04: Đăng nhập sai credentials hiển thị lỗi', async ({ page }) => {
  110 |     await page.goto('/dang-nhap');
  111 |     await page.waitForLoadState('networkidle');
  112 | 
  113 |     const emailInput = page.locator('input[type="text"]').first();
  114 |     await emailInput.fill('wrong@email.com');
  115 | 
  116 |     const pwInput = page.locator('input[type="password"]').first();
  117 |     await pwInput.fill('wrongpassword123');
  118 | 
  119 |     // Dismiss bất kỳ alert nào
  120 |     page.on('dialog', async (d) => await d.dismiss());
  121 | 
  122 |     const submitBtn = page.locator('button[type="submit"]').first();
  123 |     await submitBtn.click();
  124 | 
  125 |     // Sau khi lỗi: vẫn ở trang /dang-nhap hoặc hiển thị thông báo lỗi
  126 |     await page.waitForTimeout(3000);
  127 |     const currentUrl = page.url();
  128 |     const isStillOnLogin =
  129 |       currentUrl.includes('/dang-nhap') ||
  130 |       currentUrl === 'http://localhost:5173/' ||
  131 |       currentUrl.includes('localhost:5173');
  132 | 
  133 |     expect(isStillOnLogin).toBeTruthy();
  134 |   });
  135 | 
  136 |   // ── TC-AUTH-05 ──────────────────────────────────────────────────────────
  137 |   test('TC-AUTH-05: Trang đăng ký render đầy đủ các phần tử', async ({ page }) => {
  138 |     await page.goto('/dang-ky');
  139 |     await page.waitForLoadState('networkidle');
  140 | 
  141 |     // Heading
  142 |     await expect(page.locator('h2')).toBeVisible();
  143 | 
  144 |     // Inputs: name, email, phone, password, confirm password
  145 |     const inputs = page.locator('input');
  146 |     const count = await inputs.count();
  147 |     expect(count).toBeGreaterThanOrEqual(4);
  148 | 
  149 |     // Submit button
  150 |     const submitBtn = page.locator('button[type="submit"]').first();
  151 |     await expect(submitBtn).toBeVisible();
  152 | 
  153 |     // Link về đăng nhập
  154 |     const loginLink = page.locator('a[href="/dang-nhap"]');
> 155 |     await expect(loginLink).toBeVisible();
      |                             ^ Error: expect(locator).toBeVisible() failed
  156 |   });
  157 | 
  158 |   // ── TC-AUTH-06 ──────────────────────────────────────────────────────────
  159 |   test('TC-AUTH-06: Trang quên mật khẩu render đúng', async ({ page }) => {
  160 |     await page.goto('/quen-mat-khau');
  161 |     await page.waitForLoadState('networkidle');
  162 | 
  163 |     // Heading hoặc form
  164 |     await expect(page.locator('body')).toContainText(/quên|mật khẩu|forgot|email/i);
  165 | 
  166 |     // Ít nhất 1 input email
  167 |     const emailInput = page.locator('input[type="email"], input[type="text"]').first();
  168 |     await expect(emailInput).toBeVisible();
  169 |   });
  170 | 
  171 |   // ── TC-AUTH-07 ──────────────────────────────────────────────────────────
  172 |   test('TC-AUTH-07: Điều hướng từ đăng nhập sang đăng ký', async ({ page }) => {
  173 |     await page.goto('/dang-nhap');
  174 |     await page.waitForLoadState('networkidle');
  175 | 
  176 |     const registerLink = page.locator('a[href="/dang-ky"]');
  177 |     await registerLink.click();
  178 | 
  179 |     await expect(page).toHaveURL(/dang-ky/);
  180 |   });
  181 | 
  182 |   // ── TC-AUTH-08 ──────────────────────────────────────────────────────────
  183 |   test('TC-AUTH-08: Link "Về trang chủ" hoạt động từ trang đăng nhập', async ({ page }) => {
  184 |     await page.goto('/dang-nhap');
  185 |     await page.waitForLoadState('networkidle');
  186 | 
  187 |     const backLink = page.locator('a[href="/"]').first();
  188 |     await backLink.click();
  189 | 
  190 |     await expect(page).toHaveURL('http://localhost:5173/');
  191 |   });
  192 | 
  193 | });
  194 | 
  195 | // ─── Access Control Tests ────────────────────────────────────────────────────
  196 | 
  197 | test.describe('🛡️ SYS-AUTH: Access Control & Protected Routes', () => {
  198 | 
  199 |   test('TC-ACCESS-01: Truy cập /admin khi chưa đăng nhập - bị chặn', async ({ page }) => {
  200 |     await page.goto('/dang-nhap');
  201 |     await page.evaluate(() => {
  202 |       localStorage.clear();
  203 |       sessionStorage.clear();
  204 |     });
  205 | 
  206 |     await page.goto('/admin');
  207 |     await page.waitForLoadState('networkidle');
  208 | 
  209 |     // Phải redirect về đăng nhập hoặc hiển thị nội dung chặn
  210 |     const currentUrl = page.url();
  211 |     const isBlocked =
  212 |       currentUrl.includes('/dang-nhap') ||
  213 |       currentUrl.includes('/') ||
  214 |       (await page.locator('body').textContent())?.includes('đăng nhập');
  215 | 
  216 |     expect(isBlocked).toBeTruthy();
  217 |   });
  218 | 
  219 |   test('TC-ACCESS-02: Truy cập /staff khi chưa đăng nhập - bị chặn', async ({ page }) => {
  220 |     await page.goto('/dang-nhap');
  221 |     await page.evaluate(() => {
  222 |       localStorage.clear();
  223 |       sessionStorage.clear();
  224 |     });
  225 | 
  226 |     await page.goto('/staff');
  227 |     await page.waitForLoadState('networkidle');
  228 | 
  229 |     const currentUrl = page.url();
  230 |     const isBlocked =
  231 |       currentUrl.includes('/dang-nhap') ||
  232 |       currentUrl.includes('/') ||
  233 |       (await page.locator('body').textContent())?.includes('đăng nhập');
  234 | 
  235 |     expect(isBlocked).toBeTruthy();
  236 |   });
  237 | 
  238 |   test('TC-ACCESS-03: Truy cập /chef khi chưa đăng nhập - bị chặn', async ({ page }) => {
  239 |     await page.goto('/dang-nhap');
  240 |     await page.evaluate(() => {
  241 |       localStorage.clear();
  242 |       sessionStorage.clear();
  243 |     });
  244 | 
  245 |     await page.goto('/chef');
  246 |     await page.waitForLoadState('networkidle');
  247 | 
  248 |     const currentUrl = page.url();
  249 |     const isBlocked =
  250 |       currentUrl.includes('/dang-nhap') ||
  251 |       currentUrl.includes('/') ||
  252 |       (await page.locator('body').textContent())?.includes('đăng nhập');
  253 | 
  254 |     expect(isBlocked).toBeTruthy();
  255 |   });
```