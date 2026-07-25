# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: staff_admin_flow.spec.ts >> 👨‍🍳 SYS-CHEF: Chef Kitchen Dashboard >> TC-CHEF-03: Chef KHÔNG được vào /admin (bị chặn)
- Location: e2e\staff_admin_flow.spec.ts:197:7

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
          - generic [ref=e15]: EXECUTIVE CHEF PANEL
      - navigation [ref=e16]:
        - generic [ref=e17]:
          - button "Vận Hành Bếp" [ref=e18] [cursor=pointer]:
            - generic [ref=e19]: Vận Hành Bếp
            - img [ref=e21]
          - generic [ref=e23]:
            - button "1. Bếp tổng quan" [ref=e24] [cursor=pointer]:
              - generic [ref=e25]:
                - img [ref=e26]
                - generic [ref=e31]: 1. Bếp tổng quan
            - button "4. Đơn đặt món" [ref=e32] [cursor=pointer]:
              - generic [ref=e33]:
                - img [ref=e34]
                - generic [ref=e37]: 4. Đơn đặt món
            - button "5. Đơn Combo Đặt Trước 8" [ref=e38] [cursor=pointer]:
              - generic [ref=e39]:
                - img [ref=e40]
                - generic [ref=e44]: 5. Đơn Combo Đặt Trước
              - generic [ref=e45]: "8"
        - generic [ref=e46]:
          - button "Thực Đơn & An Toàn" [ref=e47] [cursor=pointer]:
            - generic [ref=e48]: Thực Đơn & An Toàn
            - img [ref=e50]
          - generic [ref=e52]:
            - button "3. Thực đơn hôm nay 105" [ref=e53] [cursor=pointer]:
              - generic [ref=e54]:
                - img [ref=e55]
                - generic [ref=e58]: 3. Thực đơn hôm nay
              - generic [ref=e59]: "105"
            - button "6. Danh mục món ăn" [ref=e60] [cursor=pointer]:
              - generic [ref=e61]:
                - img [ref=e62]
                - generic [ref=e65]: 6. Danh mục món ăn
            - button "2. Cảnh báo dị ứng 1" [ref=e66] [cursor=pointer]:
              - generic [ref=e67]:
                - img [ref=e68]
                - generic [ref=e70]: 2. Cảnh báo dị ứng
              - generic [ref=e71]: "1"
        - generic [ref=e72]:
          - button "Bàn & Kho Vật Tư" [ref=e73] [cursor=pointer]:
            - generic [ref=e74]: Bàn & Kho Vật Tư
            - img [ref=e76]
          - generic [ref=e78]:
            - button "8. Quản Lý Bàn" [ref=e79] [cursor=pointer]:
              - generic [ref=e80]:
                - img [ref=e81]
                - generic [ref=e86]: 8. Quản Lý Bàn
            - button "7. Kho & Gọi hàng 2" [ref=e87] [cursor=pointer]:
              - generic [ref=e88]:
                - img [ref=e89]
                - generic [ref=e93]: 7. Kho & Gọi hàng
              - generic [ref=e94]: "2"
      - generic [ref=e95]:
        - link "Thông tin cá nhân" [ref=e96] [cursor=pointer]:
          - /url: /tai-khoan
          - img [ref=e97]
          - generic [ref=e100]: Thông tin cá nhân
        - button "Đăng xuất hệ thống" [ref=e101] [cursor=pointer]:
          - img [ref=e102]
          - generic [ref=e105]: Đăng xuất hệ thống
  - main [ref=e106]:
    - generic [ref=e107]:
      - generic [ref=e108]:
        - heading "1. Bảng Giám Sát Vận Hành Bếp Resort" [level=2] [ref=e109]
        - paragraph [ref=e110]: "Tiêu chuẩn vận hành: Tuyệt đối an toàn sức khỏe & Vệ sinh an toàn thực phẩm"
      - generic [ref=e112]:
        - img [ref=e113]
        - generic [ref=e115]: Nhà bếp hoạt động
    - generic [ref=e116]:
      - generic [ref=e117]:
        - generic [ref=e118]:
          - generic [ref=e119]:
            - paragraph [ref=e120]: Đơn hàng hiện tại
            - img [ref=e122]
          - generic [ref=e125]:
            - generic [ref=e126]: 4 đơn
            - generic [ref=e127]: "Tổng số suất: 72 phần"
        - generic [ref=e128]:
          - generic [ref=e129]:
            - paragraph [ref=e130]: Cảnh báo dị ứng
            - img [ref=e132]
          - generic [ref=e134]:
            - generic [ref=e135]: 1 khách ở
            - generic [ref=e136]: Cực kỳ quan trọng
        - generic [ref=e137]:
          - generic [ref=e138]:
            - paragraph [ref=e139]: Nguyên liệu sắp hết
            - img [ref=e141]
          - generic [ref=e145]:
            - generic [ref=e146]: 2 loại
            - generic [ref=e147]: Kho tủ mát bếp trực
        - generic [ref=e148]:
          - generic [ref=e149]:
            - paragraph [ref=e150]: Món thực đơn ngày
            - img [ref=e152]
          - generic [ref=e155]:
            - generic [ref=e156]: 105 món
            - generic [ref=e157]: Đang mở phục vụ
      - generic [ref=e159]:
        - img [ref=e161]
        - generic [ref=e163]:
          - heading "Chỉ thị Bếp Trưởng Về An Toàn Dị Ứng Khách Lưu Trú" [level=3] [ref=e164]
          - paragraph [ref=e165]:
            - text: Yêu cầu toàn bộ nhân viên bếp đối chiếu nghiêm ngặt danh sách gọi món với hồ sơ dị ứng bên dưới. Mọi món ăn của khách có ghi nhận dị ứng
            - strong [ref=e166]: tuyệt đối không để nhiễm chéo
            - text: công cụ nấu, dầu chiên, hoặc thớt thái.
          - generic [ref=e168]:
            - generic [ref=e169]:
              - generic [ref=e170]:
                - generic [ref=e171]: "PHÒNG #S102"
                - generic [ref=e172]: Chay (Vegetarian)
              - heading "Phuong Anh" [level=4] [ref=e173]
            - generic [ref=e174]:
              - generic [ref=e175]: Đậu phộng
              - generic [ref=e176]: Đậu nành
              - generic [ref=e177]: eggs
              - generic [ref=e179]: peanuts
              - generic [ref=e180]: dairy
              - generic [ref=e181]: fish
              - generic [ref=e182]: soy
              - generic [ref=e183]: dairy
              - generic [ref=e184]: eggs
      - generic [ref=e185]:
        - generic [ref=e188]:
          - heading "Phản Hồi & Đánh Giá Món Ăn" [level=3] [ref=e189]
          - generic [ref=e190]: 0 bình luận
        - generic [ref=e191]:
          - generic [ref=e192]:
            - generic [ref=e193]:
              - heading "Đơn Gọi Món Đang Chờ Nấu" [level=3] [ref=e194]
              - button "Xem KDS Queue" [ref=e195]
            - generic [ref=e196]:
              - generic [ref=e197]:
                - generic [ref=e198]:
                  - generic [ref=e199]:
                    - generic [ref=e200]: ORD-27
                    - generic [ref=e201]: "|"
                    - generic [ref=e202]: Bàn T-01 (PACKAGE MEAL)
                  - generic [ref=e203]:
                    - generic [ref=e204]: 2x Ginseng Chicken Soup
                    - generic [ref=e205]: 2x Green Detox Juice
                    - generic [ref=e206]: 2x Nước Ép Green Detox
                    - generic [ref=e207]: 2x Nước Ép Green Detox
                    - generic [ref=e208]: 2x Trà Thảo Mộc Hoa Cúc
                    - generic [ref=e209]: 2x Cơm Gạo Lứt Ngũ Sắc
                    - generic [ref=e210]: 6x Cơm Gạo Lứt Ngũ Sắc
                  - generic [ref=e211]: "Lưu ý từ khách: [Period: Breakfast, Date: 2026-07-26]; [Period: Lunch, Date: 2026-07-26]; [Period: Dinner, Date: 2026-07-26]"
                - generic [ref=e212]: Chờ nhận
              - generic [ref=e213]:
                - generic [ref=e214]:
                  - generic [ref=e215]:
                    - generic [ref=e216]: ORD-29
                    - generic [ref=e217]: "|"
                    - generic [ref=e218]: Bàn T-02 (PACKAGE MEAL)
                  - generic [ref=e219]:
                    - generic [ref=e220]: 2x Organic Avocado Quinoa Salad
                    - generic [ref=e221]: 2x Green Detox Juice
                    - generic [ref=e222]: 2x Nước Ép Green Detox
                    - generic [ref=e223]: 2x Trà Thảo Mộc Hoa Cúc
                    - generic [ref=e224]: 2x Organic Avocado Quinoa Salad
                    - generic [ref=e225]: 2x Cơm Gạo Lứt Ngũ Sắc
                    - generic [ref=e226]: 4x Cơm Gạo Lứt Ngũ Sắc
                    - generic [ref=e227]: 2x Súp Bí Đỏ Hạnh Nhân
                  - generic [ref=e228]: "Lưu ý từ khách: [Period: Breakfast, Date: 2026-07-26]; [Period: Lunch, Date: 2026-07-26]; [Period: Dinner, Date: 2026-07-26]"
                - generic [ref=e229]: Chờ nhận
              - generic [ref=e230]:
                - generic [ref=e231]:
                  - generic [ref=e232]:
                    - generic [ref=e233]: ORD-31
                    - generic [ref=e234]: "|"
                    - generic [ref=e235]: Bàn T-03 (PACKAGE MEAL)
                  - generic [ref=e236]:
                    - generic [ref=e237]: 2x Cháo sườn non hạt sen
                    - generic [ref=e238]: 2x Sữa chua trái cây nhiệt đới
                    - generic [ref=e239]: 2x Salad bơ tôm áp chảo
                    - generic [ref=e240]: 2x Gà viên chiên giòn mật ong
                    - generic [ref=e241]: 2x Mì Udon nước dùng rau ngọt
                    - generic [ref=e242]: 2x Salad xà lách Caesar
                    - generic [ref=e243]: 2x Sữa chua trái cây nhiệt đới
                    - generic [ref=e244]: 2x Súp bí đỏ kem tươi
                    - generic [ref=e245]: 2x Salad bơ bưởi tôm sông
                  - generic [ref=e246]: "Lưu ý từ khách: [Period: Breakfast, Date: 2026-07-26]; [Period: Lunch, Date: 2026-07-26]; [Period: Dinner, Date: 2026-07-26]"
                - generic [ref=e247]: Chờ nhận
          - generic [ref=e248]:
            - heading "Tip Vận Hành Bếp:" [level=4] [ref=e249]
            - paragraph [ref=e250]: Sử dụng lò hấp chuẩn nhiệt độ 85°C đối với nấm đùi gà để giữ trọn vẹn vị thanh đạm thực dưỡng của resort.
```

# Test source

```ts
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
  166 |     expect(isBlocked || hasBlockedMessage).toBeTruthy();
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
> 208 |     expect(isBlocked || hasBlockedMessage).toBeTruthy();
      |                                            ^ Error: expect(received).toBeTruthy()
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
  267 |   });
  268 | 
  269 |   test('TC-GUEST-01: Customer có thể truy cập /guest-dashboard', async ({ page }) => {
  270 |     await page.goto('/guest-dashboard');
  271 |     await page.waitForLoadState('networkidle');
  272 | 
  273 |     const url = page.url();
  274 |     expect(url).toContain('guest-dashboard');
  275 |     await expect(page.locator('body')).not.toBeEmpty();
  276 |   });
  277 | 
  278 |   test('TC-GUEST-02: Guest dashboard chứa thông tin đặt phòng', async ({ page }) => {
  279 |     await page.goto('/guest-dashboard');
  280 |     await page.waitForLoadState('networkidle');
  281 | 
  282 |     await expect(page.locator('body')).toContainText(
  283 |       /booking|đặt phòng|lịch sử|hóa đơn|hồ sơ|phòng/i
  284 |     );
  285 |   });
  286 | 
  287 |   test('TC-GUEST-03: Customer KHÔNG được vào /admin (bị chặn)', async ({ page }) => {
  288 |     await page.goto('/admin');
  289 |     await page.waitForLoadState('networkidle');
  290 | 
  291 |     const url = page.url();
  292 |     const isBlocked = url.includes('/dang-nhap') || url === 'http://localhost:5173/';
  293 |     const bodyText = await page.locator('body').textContent();
  294 |     const hasBlockedMessage = bodyText?.toLowerCase().includes('không có quyền') ||
  295 |       bodyText?.toLowerCase().includes('access denied') ||
  296 |       bodyText?.toLowerCase().includes('forbidden');
  297 | 
  298 |     expect(isBlocked || hasBlockedMessage).toBeTruthy();
  299 |   });
  300 | 
  301 |   test('TC-GUEST-04: Customer có thể truy cập trang hồ sơ sức khỏe', async ({ page }) => {
  302 |     await page.goto('/ho-so-suc-khoe');
  303 |     await page.waitForLoadState('networkidle');
  304 | 
  305 |     const url = page.url();
  306 |     expect(url).toContain('ho-so-suc-khoe');
  307 |     await expect(page.locator('body')).not.toBeEmpty();
  308 |   });
```