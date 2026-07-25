# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: auth_flow.spec.ts >> 🔐 SYS-AUTH: Authentication Flow >> TC-AUTH-03: Toggle hiển thị/ẩn mật khẩu hoạt động
- Location: e2e\auth_flow.spec.ts:92:7

# Error details

```
TimeoutError: locator.click: Timeout 10000ms exceeded.
Call log:
  - waiting for locator('button[type="button"]').first()
    - locator resolved to <button type="button" aria-expanded="false" aria-controls="mobile-menu" class="inline-flex items-center justify-center p-2 rounded-md transition-colors text-sage-800 hover:bg-primary-50">…</button>
  - attempting click action
    2 × waiting for element to be visible, enabled and stable
      - element is not visible
    - retrying click action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and stable
      - element is not visible
    - retrying click action
      - waiting 100ms
    16 × waiting for element to be visible, enabled and stable
       - element is not visible
     - retrying click action
       - waiting 500ms
    - waiting for element to be visible, enabled and stable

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
        - heading "Chào Mừng Trở Lại" [level=2] [ref=e53]
        - paragraph [ref=e54]: Đăng nhập tài khoản để tiếp tục hành trình chăm sóc sức khỏe hoàng gia tại Ngũ Sơn Resort.
      - generic [ref=e55]:
        - generic [ref=e57]:
          - generic: Email / Số Điện Thoại
          - img [ref=e59]
          - textbox [ref=e62]
        - generic [ref=e64]:
          - generic: Mật Khẩu
          - img [ref=e66]
          - textbox [ref=e69]
          - button [ref=e70] [cursor=pointer]:
            - img [ref=e71]
        - generic [ref=e74]:
          - generic [ref=e75] [cursor=pointer]:
            - checkbox "Ghi nhớ đăng nhập" [ref=e76]
            - generic [ref=e77]: Ghi nhớ đăng nhập
          - link "Quên mật khẩu?" [ref=e78] [cursor=pointer]:
            - /url: /quen-mat-khau
        - button "Đăng Nhập" [ref=e80] [cursor=pointer]
      - generic [ref=e85]: Hoặc đăng nhập bằng
      - button "Đăng nhập với Google" [ref=e87] [cursor=pointer]:
        - img [ref=e88]
        - generic [ref=e90]: Đăng nhập với Google
      - generic [ref=e91]:
        - text: Bạn chưa có tài khoản?
        - link "Đăng ký ngay" [ref=e92] [cursor=pointer]:
          - /url: /dang-ky
  - contentinfo [ref=e93]:
    - generic [ref=e96]:
      - generic [ref=e97]:
        - generic [ref=e98]:
          - generic [ref=e99]:
            - img [ref=e101]
            - generic [ref=e104]: Ngũ Sơn Resort
          - paragraph [ref=e105]: Nơi kết hợp tinh hoa của thiên nhiên núi rừng và các liệu pháp trị liệu cổ truyền, giúp khơi nguồn sức sống mới và nuôi dưỡng tâm hồn bạn.
          - generic [ref=e106]:
            - link "Facebook" [ref=e107] [cursor=pointer]:
              - /url: "#"
              - img [ref=e108]
            - link "Instagram" [ref=e110] [cursor=pointer]:
              - /url: "#"
              - img [ref=e111]
            - link "Youtube" [ref=e114] [cursor=pointer]:
              - /url: "#"
              - img [ref=e115]
        - generic [ref=e118]:
          - heading "Khám Phá" [level=4] [ref=e119]
          - list [ref=e120]:
            - listitem [ref=e121]:
              - link "Trang chủ" [ref=e122] [cursor=pointer]:
                - /url: /
            - listitem [ref=e123]:
              - link "Liệu Trình Chữa Lành" [ref=e124] [cursor=pointer]:
                - /url: /#services
            - listitem [ref=e125]:
              - link "Phòng nghỉ" [ref=e126] [cursor=pointer]:
                - /url: /phong-o
            - listitem [ref=e127]:
              - link "Đặt lịch" [ref=e128] [cursor=pointer]:
                - /url: /dat-lich
        - generic [ref=e129]:
          - heading "Liệu Trình Chữa Lành" [level=4] [ref=e130]
          - list [ref=e131]:
            - listitem [ref=e132]: Ẩm thực thực dưỡng organic
            - listitem [ref=e133]: Massage & Spa thảo dược
            - listitem [ref=e134]: Yoga thở & Thiền định phục hồi
            - listitem [ref=e135]: Vật lý trị liệu cột sống
        - generic [ref=e136]:
          - heading "Liên Hệ" [level=4] [ref=e137]
          - list [ref=e138]:
            - listitem [ref=e139]:
              - img [ref=e140]
              - generic [ref=e143]: Thung Lũng Ngũ Sơn, Xã Hòa Ninh, Huyện Hòa Vang, Đà Nẵng
            - listitem [ref=e144]:
              - img [ref=e145]
              - generic [ref=e147]: 1900 8888 (Hotline 24/7)
            - listitem [ref=e148]:
              - img [ref=e149]
              - generic [ref=e152]: info@ngusonresort.com.vn
      - generic [ref=e153]:
        - paragraph [ref=e154]: © 2026 Ngũ Sơn Resort. Tất cả các quyền được bảo lưu.
        - generic [ref=e155]:
          - link "Chính sách bảo mật" [ref=e156] [cursor=pointer]:
            - /url: "#"
          - link "Điều khoản dịch vụ" [ref=e157] [cursor=pointer]:
            - /url: "#"
```

# Test source

```ts
  1   | /**
  2   |  * SYS-AUTH: Authentication & Authorization Flow Tests
  3   |  * Tests: Đăng nhập / Đăng ký / Redirect theo role / Access control
  4   |  * App routes: /dang-nhap | /dang-ky | /quen-mat-khau
  5   |  */
  6   | import { test, expect, Page } from '@playwright/test';
  7   | 
  8   | // ─── Helpers ────────────────────────────────────────────────────────────────
  9   | 
  10  | /**
  11  |  * Điền form đăng nhập và submit.
  12  |  * Hệ thống dùng alert() nên ta cần dismiss trước khi kiểm tra redirect.
  13  |  */
  14  | async function loginWith(page: Page, email: string, password: string) {
  15  |   await page.goto('/dang-nhap');
  16  |   await page.waitForLoadState('networkidle');
  17  | 
  18  |   // Điền email
  19  |   const emailInput = page.locator('input[type="text"]').first();
  20  |   await emailInput.fill(email);
  21  | 
  22  |   // Điền password
  23  |   const pwInput = page.locator('input[type="password"]').first();
  24  |   await pwInput.fill(password);
  25  | 
  26  |   // Handle alert pop-up (success / error)
  27  |   page.on('dialog', async (dialog) => {
  28  |     await dialog.dismiss();
  29  |   });
  30  | 
  31  |   // Submit form
  32  |   const submitBtn = page.locator('button[type="submit"]').first();
  33  |   await submitBtn.click();
  34  | }
  35  | 
  36  | // ─── Test Suite ─────────────────────────────────────────────────────────────
  37  | 
  38  | test.describe('🔐 SYS-AUTH: Authentication Flow', () => {
  39  | 
  40  |   test.beforeEach(async ({ page }) => {
  41  |     // Clear auth tokens trước mỗi test
  42  |     await page.goto('/dang-nhap');
  43  |     await page.evaluate(() => {
  44  |       localStorage.clear();
  45  |       sessionStorage.clear();
  46  |     });
  47  |   });
  48  | 
  49  |   // ── TC-AUTH-01 ──────────────────────────────────────────────────────────
  50  |   test('TC-AUTH-01: Trang đăng nhập render đầy đủ các phần tử', async ({ page }) => {
  51  |     await page.goto('/dang-nhap');
  52  |     await page.waitForLoadState('networkidle');
  53  | 
  54  |     // Kiểm tra title/heading xuất hiện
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
> 101 |     await toggleBtn.click();
      |                     ^ TimeoutError: locator.click: Timeout 10000ms exceeded.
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
  155 |     await expect(loginLink).toBeVisible();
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
```