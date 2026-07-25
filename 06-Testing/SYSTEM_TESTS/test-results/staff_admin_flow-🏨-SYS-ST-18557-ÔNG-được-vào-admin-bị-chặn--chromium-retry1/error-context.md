# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: staff_admin_flow.spec.ts >> 🏨 SYS-STAFF: Staff/Receptionist Dashboard >> TC-STAFF-04: Staff KHÔNG được vào /admin (bị chặn)
- Location: e2e\staff_admin_flow.spec.ts:154:7

# Error details

```
Error: expect(received).toBeTruthy()

Received: false
```

# Page snapshot

```yaml
- generic [ref=e4]:
  - complementary [ref=e5]:
    - generic [ref=e6]:
      - generic [ref=e8]:
        - img [ref=e10]
        - generic [ref=e13]:
          - heading "Quản Trị Resort" [level=2] [ref=e14]
          - generic [ref=e15]: LỄ TÂN PANEL
      - navigation [ref=e16]:
        - generic [ref=e17]:
          - button "Vận Hành Đặt Phòng" [ref=e18] [cursor=pointer]:
            - generic [ref=e19]: Vận Hành Đặt Phòng
            - img [ref=e21]
          - generic [ref=e23]:
            - button "Quản Lý Đặt Phòng" [ref=e24] [cursor=pointer]:
              - generic [ref=e25]:
                - img [ref=e26]
                - generic [ref=e28]: Quản Lý Đặt Phòng
            - button "Sơ Đồ Phòng Trực" [ref=e29] [cursor=pointer]:
              - generic [ref=e30]:
                - img [ref=e31]
                - generic [ref=e33]: Sơ Đồ Phòng Trực
            - button "Chi Tiết & Lịch Trình" [ref=e34] [cursor=pointer]:
              - generic [ref=e35]:
                - img [ref=e36]
                - generic [ref=e39]: Chi Tiết & Lịch Trình
        - generic [ref=e40]:
          - button "Dịch Vụ & Thanh Toán" [ref=e41] [cursor=pointer]:
            - generic [ref=e42]: Dịch Vụ & Thanh Toán
            - img [ref=e44]
          - generic [ref=e46]:
            - button "Dịch Vụ Phát Sinh" [ref=e47] [cursor=pointer]:
              - generic [ref=e48]:
                - img [ref=e49]
                - generic [ref=e56]: Dịch Vụ Phát Sinh
            - button "Thanh Toán & Hóa Đơn" [ref=e57] [cursor=pointer]:
              - generic [ref=e58]:
                - img [ref=e59]
                - generic [ref=e61]: Thanh Toán & Hóa Đơn
        - generic [ref=e62]:
          - button "Hỗ Trợ & Điều Hành" [ref=e63] [cursor=pointer]:
            - generic [ref=e64]: Hỗ Trợ & Điều Hành
            - img [ref=e66]
          - generic [ref=e68]:
            - button "Hỗ Trợ Khách Hàng" [ref=e69] [cursor=pointer]:
              - generic [ref=e70]:
                - img [ref=e71]
                - generic [ref=e73]: Hỗ Trợ Khách Hàng
            - button "Lịch Làm & Điểm Danh" [ref=e74] [cursor=pointer]:
              - generic [ref=e75]:
                - img [ref=e76]
                - generic [ref=e79]: Lịch Làm & Điểm Danh
            - button "Hồ Sơ Của Tôi" [ref=e80] [cursor=pointer]:
              - generic [ref=e81]:
                - img [ref=e82]
                - generic [ref=e85]: Hồ Sơ Của Tôi
      - generic [ref=e86]:
        - link "Thông tin cá nhân" [ref=e87] [cursor=pointer]:
          - /url: /tai-khoan
          - img [ref=e88]
          - generic [ref=e91]: Thông tin cá nhân
        - button "Đăng xuất hệ thống" [ref=e92] [cursor=pointer]:
          - img [ref=e93]
          - generic [ref=e96]: Đăng xuất hệ thống
  - main [ref=e97]:
    - generic [ref=e98]:
      - heading "Quản Lý Đơn Đặt Phòng" [level=1] [ref=e100]
      - generic [ref=e102]:
        - generic [ref=e104]: Ca Trực Sáng
        - generic [ref=e105]: "|"
        - generic [ref=e106]: Chưa điểm danh vào
    - generic [ref=e110]:
      - img [ref=e112]
      - generic [ref=e115]:
        - heading "Chưa Điểm Danh Vào Ca" [level=3] [ref=e116]
        - paragraph [ref=e117]: Theo quy định vận hành của Ngũ Sơn Resort, bạn cần thực hiện điểm danh vào ca trực trước khi thao tác các tác vụ đặt phòng và check-in khách hàng.
      - button "Điểm danh vào ca trực ngay" [ref=e119] [cursor=pointer]
```

# Test source

```ts
  66  | 
  67  |   test('TC-ADMIN-04: Roster page chứa nội dung lịch phân công', async ({ page }) => {
  68  |     await page.goto('/admin/roster');
  69  |     await page.waitForLoadState('networkidle');
  70  | 
  71  |     // Phải có nội dung liên quan đến lịch / phân công
  72  |     await expect(page.locator('body')).toContainText(
  73  |       /lịch|phân công|roster|nhân viên|staff|ngày|tháng|ca/i
  74  |     );
  75  |   });
  76  | 
  77  |   test('TC-ADMIN-05: Admin dashboard có sidebar navigation', async ({ page }) => {
  78  |     await page.goto('/admin');
  79  |     await page.waitForLoadState('networkidle');
  80  | 
  81  |     // Sidebar hoặc menu bên
  82  |     const sidebar = page.locator('aside, [class*="sidebar"], [class*="side"]');
  83  |     const hasSidebar = await sidebar.count() > 0;
  84  | 
  85  |     if (hasSidebar) {
  86  |       await expect(sidebar.first()).toBeVisible();
  87  |     } else {
  88  |       // Nếu không có sidebar, ít nhất phải có navigation links
  89  |       const navLinks = page.locator('nav a, header a');
  90  |       const count = await navLinks.count();
  91  |       expect(count).toBeGreaterThanOrEqual(1);
  92  |     }
  93  |   });
  94  | 
  95  | });
  96  | 
  97  | // ─── Manager Dashboard ────────────────────────────────────────────────────────
  98  | 
  99  | test.describe('📊 SYS-MANAGER: Manager Dashboard Flow', () => {
  100 | 
  101 |   test.beforeEach(async ({ page }) => {
  102 |     await mockAuth(page, 'MANAGER');
  103 |   });
  104 | 
  105 |   test('TC-MGR-01: Manager có thể truy cập /admin dashboard', async ({ page }) => {
  106 |     await page.goto('/admin');
  107 |     await page.waitForLoadState('networkidle');
  108 | 
  109 |     const url = page.url();
  110 |     expect(url).toContain('/admin');
  111 |     await expect(page.locator('body')).not.toBeEmpty();
  112 |   });
  113 | 
  114 | });
  115 | 
  116 | // ─── Staff/Receptionist Dashboard ────────────────────────────────────────────
  117 | 
  118 | test.describe('🏨 SYS-STAFF: Staff/Receptionist Dashboard', () => {
  119 | 
  120 |   test.beforeEach(async ({ page }) => {
  121 |     await mockAuth(page, 'STAFF');
  122 |   });
  123 | 
  124 |   test('TC-STAFF-01: Staff có thể truy cập /staff dashboard', async ({ page }) => {
  125 |     await page.goto('/staff');
  126 |     await page.waitForLoadState('networkidle');
  127 | 
  128 |     const url = page.url();
  129 |     expect(url).toContain('/staff');
  130 |     await expect(page.locator('body')).not.toBeEmpty();
  131 |   });
  132 | 
  133 |   test('TC-STAFF-02: Staff dashboard chứa nội dung quản lý', async ({ page }) => {
  134 |     await page.goto('/staff');
  135 |     await page.waitForLoadState('networkidle');
  136 | 
  137 |     // Phải có nội dung quản lý đặt phòng / khách hàng
  138 |     await expect(page.locator('body')).toContainText(
  139 |       /booking|đặt phòng|check.in|check.out|khách|phòng|lịch/i
  140 |     );
  141 |   });
  142 | 
  143 |   test('TC-STAFF-03: Receptionist có thể truy cập /staff', async ({ page }) => {
  144 |     // Override role thành RECEPTIONIST
  145 |     await mockAuth(page, 'RECEPTIONIST');
  146 |     await page.goto('/staff');
  147 |     await page.waitForLoadState('networkidle');
  148 | 
  149 |     const url = page.url();
  150 |     expect(url).toContain('/staff');
  151 |     await expect(page.locator('body')).not.toBeEmpty();
  152 |   });
  153 | 
  154 |   test('TC-STAFF-04: Staff KHÔNG được vào /admin (bị chặn)', async ({ page }) => {
  155 |     await page.goto('/admin');
  156 |     await page.waitForLoadState('networkidle');
  157 | 
  158 |     const url = page.url();
  159 |     // Staff phải bị redirect hoặc thấy trang từ chối
  160 |     const isBlocked = url.includes('/dang-nhap') || url === 'http://localhost:5173/';
  161 |     const bodyText = await page.locator('body').textContent();
  162 |     const hasBlockedMessage = bodyText?.toLowerCase().includes('không có quyền') ||
  163 |       bodyText?.toLowerCase().includes('access denied') ||
  164 |       bodyText?.toLowerCase().includes('forbidden');
  165 | 
> 166 |     expect(isBlocked || hasBlockedMessage).toBeTruthy();
      |                                            ^ Error: expect(received).toBeTruthy()
  167 |   });
  168 | 
  169 | });
  170 | 
  171 | // ─── Chef Dashboard ───────────────────────────────────────────────────────────
  172 | 
  173 | test.describe('👨‍🍳 SYS-CHEF: Chef Kitchen Dashboard', () => {
  174 | 
  175 |   test.beforeEach(async ({ page }) => {
  176 |     await mockAuth(page, 'CHEF');
  177 |   });
  178 | 
  179 |   test('TC-CHEF-01: Chef có thể truy cập /chef dashboard', async ({ page }) => {
  180 |     await page.goto('/chef');
  181 |     await page.waitForLoadState('networkidle');
  182 | 
  183 |     const url = page.url();
  184 |     expect(url).toContain('/chef');
  185 |     await expect(page.locator('body')).not.toBeEmpty();
  186 |   });
  187 | 
  188 |   test('TC-CHEF-02: Chef dashboard chứa nội dung quản lý bếp', async ({ page }) => {
  189 |     await page.goto('/chef');
  190 |     await page.waitForLoadState('networkidle');
  191 | 
  192 |     await expect(page.locator('body')).toContainText(
  193 |       /order|món|bếp|kitchen|đặt món|phục vụ|dị ứng|allergy/i
  194 |     );
  195 |   });
  196 | 
  197 |   test('TC-CHEF-03: Chef KHÔNG được vào /admin (bị chặn)', async ({ page }) => {
  198 |     await page.goto('/admin');
  199 |     await page.waitForLoadState('networkidle');
  200 | 
  201 |     const url = page.url();
  202 |     const isBlocked = url.includes('/dang-nhap') || url === 'http://localhost:5173/';
  203 |     const bodyText = await page.locator('body').textContent();
  204 |     const hasBlockedMessage = bodyText?.toLowerCase().includes('không có quyền') ||
  205 |       bodyText?.toLowerCase().includes('access denied') ||
  206 |       bodyText?.toLowerCase().includes('forbidden');
  207 | 
  208 |     expect(isBlocked || hasBlockedMessage).toBeTruthy();
  209 |   });
  210 | 
  211 | });
  212 | 
  213 | // ─── Specialist Dashboard ────────────────────────────────────────────────────
  214 | 
  215 | test.describe('💆 SYS-SPECIALIST: Specialist (Spa/Yoga/Physio) Dashboard', () => {
  216 | 
  217 |   test.beforeEach(async ({ page }) => {
  218 |     await mockAuth(page, 'SPA', 'spa');
  219 |   });
  220 | 
  221 |   test('TC-SPEC-01: Specialist có thể truy cập /specialist dashboard', async ({ page }) => {
  222 |     await page.goto('/specialist');
  223 |     await page.waitForLoadState('networkidle');
  224 | 
  225 |     const url = page.url();
  226 |     expect(url).toContain('/specialist');
  227 |     await expect(page.locator('body')).not.toBeEmpty();
  228 |   });
  229 | 
  230 |   test('TC-SPEC-02: Specialist dashboard chứa nội dung lịch làm việc', async ({ page }) => {
  231 |     await page.goto('/specialist');
  232 |     await page.waitForLoadState('networkidle');
  233 | 
  234 |     await expect(page.locator('body')).toContainText(
  235 |       /lịch|schedule|buổi|session|khách|booking|đặt lịch/i
  236 |     );
  237 |   });
  238 | 
  239 |   test('TC-SPEC-03: Yoga specialist có thể truy cập /specialist', async ({ page }) => {
  240 |     await mockAuth(page, 'YOGA', 'yoga');
  241 |     await page.goto('/specialist');
  242 |     await page.waitForLoadState('networkidle');
  243 | 
  244 |     const url = page.url();
  245 |     expect(url).toContain('/specialist');
  246 |     await expect(page.locator('body')).not.toBeEmpty();
  247 |   });
  248 | 
  249 |   test('TC-SPEC-04: Physio specialist có thể truy cập /specialist', async ({ page }) => {
  250 |     await mockAuth(page, 'PHYSIO', 'physio');
  251 |     await page.goto('/specialist');
  252 |     await page.waitForLoadState('networkidle');
  253 | 
  254 |     const url = page.url();
  255 |     expect(url).toContain('/specialist');
  256 |     await expect(page.locator('body')).not.toBeEmpty();
  257 |   });
  258 | 
  259 | });
  260 | 
  261 | // ─── Guest/Customer Dashboard ─────────────────────────────────────────────────
  262 | 
  263 | test.describe('🧑‍💼 SYS-GUEST: Guest/Customer Dashboard', () => {
  264 | 
  265 |   test.beforeEach(async ({ page }) => {
  266 |     await mockAuth(page, 'CUSTOMER');
```