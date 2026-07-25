/**
 * SYS-PUBLIC: Public Pages Navigation & Content Tests
 * Tests: Trang chủ, Phòng ở, Spa, Nhà hàng, Yoga, Trị liệu, Khuyến mãi
 * App routes: / | /phong-o | /spa | /nha-hang | /yoga | /vat-ly-tri-lieu | /khuyen-mai
 */
import { test, expect } from '@playwright/test';

test.describe('🏠 SYS-PUBLIC: Trang chủ (Home Page)', () => {

  test('TC-HOME-01: Trang chủ load thành công, title đúng', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Kiểm tra page có nội dung (không blank)
    await expect(page.locator('body')).not.toBeEmpty();

    // Phải có header navigation
    await expect(page.locator('header, nav')).toBeVisible();
  });

  test('TC-HOME-02: Header navigation chứa các link chính', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Kiểm tra có ít nhất 3 navigation links
    const navLinks = page.locator('header a, nav a');
    const count = await navLinks.count();
    expect(count).toBeGreaterThanOrEqual(3);
  });

  test('TC-HOME-03: Link đến trang đăng nhập tồn tại', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Tìm link đến /dang-nhap
    const loginLink = page.locator('a[href="/dang-nhap"]').first();
    await expect(loginLink).toBeVisible();
  });

  test('TC-HOME-04: Footer tồn tại và có nội dung', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    await expect(page.locator('footer')).toBeVisible();
  });

  test('TC-HOME-05: Trang có hero section / banner chính', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Ít nhất 1 heading h1 hoặc h2
    const headings = page.locator('h1, h2');
    const count = await headings.count();
    expect(count).toBeGreaterThanOrEqual(1);
  });

  test('TC-HOME-06: Điều hướng sang trang Phòng ở', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const roomLink = page.locator('a[href="/phong-o"]').first();
    await roomLink.click();

    await expect(page).toHaveURL(/phong-o/);
  });

});

// ─── Rooms Page ──────────────────────────────────────────────────────────────

test.describe('🏡 SYS-PUBLIC: Trang Phòng ở (RoomsPage)', () => {

  test('TC-ROOMS-01: Trang /phong-o load thành công', async ({ page }) => {
    await page.goto('/phong-o');
    await page.waitForLoadState('networkidle');

    await expect(page.locator('body')).not.toBeEmpty();
    await expect(page.locator('header, nav')).toBeVisible();
  });

  test('TC-ROOMS-02: Danh sách phòng hiển thị (ít nhất 1 phòng)', async ({ page }) => {
    await page.goto('/phong-o');
    await page.waitForLoadState('networkidle');

    // Tìm các card phòng (div có chứa thông tin phòng)
    const roomCards = page.locator('[class*="card"], [class*="room"], article, section > div > div');
    const count = await roomCards.count();
    expect(count).toBeGreaterThanOrEqual(1);
  });

  test('TC-ROOMS-03: Filter category buttons tồn tại', async ({ page }) => {
    await page.goto('/phong-o');
    await page.waitForLoadState('networkidle');

    // Có ít nhất 2 filter buttons (Tất cả, Bungalow, Villa,...)
    const buttons = page.locator('button');
    const count = await buttons.count();
    expect(count).toBeGreaterThanOrEqual(2);
  });

  test('TC-ROOMS-04: Nội dung trang chứa từ khóa phòng nghỉ', async ({ page }) => {
    await page.goto('/phong-o');
    await page.waitForLoadState('networkidle');

    // Phải có nội dung tiếng Việt về phòng nghỉ
    await expect(page.locator('body')).toContainText(/phòng|bungalow|villa|nghỉ|giá/i);
  });

  test('TC-ROOMS-05: Bộ lọc "Tất cả" hoạt động', async ({ page }) => {
    await page.goto('/phong-o');
    await page.waitForLoadState('networkidle');

    // Tìm button "Tất cả" hoặc "All"
    const allBtn = page.locator('button').filter({ hasText: /tất cả|all/i }).first();
    if (await allBtn.count() > 0) {
      await allBtn.click();
      await page.waitForTimeout(500);
      // Sau click vẫn có nội dung
      await expect(page.locator('body')).toContainText(/phòng|bungalow|villa/i);
    } else {
      // Nếu không tìm thấy button, test vẫn pass (optional test)
      test.skip();
    }
  });

});

// ─── Spa Page ────────────────────────────────────────────────────────────────

test.describe('💆 SYS-PUBLIC: Trang Spa', () => {

  test('TC-SPA-01: Trang /spa load thành công', async ({ page }) => {
    await page.goto('/spa');
    await page.waitForLoadState('networkidle');

    await expect(page.locator('body')).not.toBeEmpty();
    await expect(page.locator('body')).toContainText(/spa|trị liệu|massage|dịch vụ/i);
  });

  test('TC-SPA-02: Header và footer tồn tại trên trang Spa', async ({ page }) => {
    await page.goto('/spa');
    await page.waitForLoadState('networkidle');

    await expect(page.locator('header, nav')).toBeVisible();
    await expect(page.locator('footer')).toBeVisible();
  });

  test('TC-SPA-03: Có heading mô tả dịch vụ spa', async ({ page }) => {
    await page.goto('/spa');
    await page.waitForLoadState('networkidle');

    const headings = page.locator('h1, h2, h3');
    const count = await headings.count();
    expect(count).toBeGreaterThanOrEqual(1);
  });

});

// ─── Restaurant Page ─────────────────────────────────────────────────────────

test.describe('🍽️ SYS-PUBLIC: Trang Nhà hàng', () => {

  test('TC-REST-01: Trang /nha-hang load thành công', async ({ page }) => {
    await page.goto('/nha-hang');
    await page.waitForLoadState('networkidle');

    await expect(page.locator('body')).not.toBeEmpty();
    await expect(page.locator('body')).toContainText(/nhà hàng|restaurant|thực đơn|món|ăn/i);
  });

  test('TC-REST-02: Header và footer tồn tại', async ({ page }) => {
    await page.goto('/nha-hang');
    await page.waitForLoadState('networkidle');

    await expect(page.locator('header, nav')).toBeVisible();
    await expect(page.locator('footer')).toBeVisible();
  });

});

// ─── Yoga Page ───────────────────────────────────────────────────────────────

test.describe('🧘 SYS-PUBLIC: Trang Yoga', () => {

  test('TC-YOGA-01: Trang /yoga load thành công', async ({ page }) => {
    await page.goto('/yoga');
    await page.waitForLoadState('networkidle');

    await expect(page.locator('body')).not.toBeEmpty();
    await expect(page.locator('body')).toContainText(/yoga|thiền|lớp học|sức khỏe/i);
  });

  test('TC-YOGA-02: Header và footer tồn tại', async ({ page }) => {
    await page.goto('/yoga');
    await page.waitForLoadState('networkidle');

    await expect(page.locator('header, nav')).toBeVisible();
    await expect(page.locator('footer')).toBeVisible();
  });

});

// ─── Therapy Page ────────────────────────────────────────────────────────────

test.describe('🩺 SYS-PUBLIC: Trang Vật lý trị liệu', () => {

  test('TC-THERAPY-01: Trang /vat-ly-tri-lieu load thành công', async ({ page }) => {
    await page.goto('/vat-ly-tri-lieu');
    await page.waitForLoadState('networkidle');

    await expect(page.locator('body')).not.toBeEmpty();
    await expect(page.locator('body')).toContainText(/trị liệu|vật lý|therapy|phục hồi/i);
  });

});

// ─── Promotions Page ─────────────────────────────────────────────────────────

test.describe('🎁 SYS-PUBLIC: Trang Khuyến mãi', () => {

  test('TC-PROMO-01: Trang /khuyen-mai load thành công', async ({ page }) => {
    await page.goto('/khuyen-mai');
    await page.waitForLoadState('networkidle');

    await expect(page.locator('body')).not.toBeEmpty();
    await expect(page.locator('body')).toContainText(/khuyến mãi|ưu đãi|promotion|giảm giá/i);
  });

});

// ─── Navigation Cross-linking ─────────────────────────────────────────────────

test.describe('🔗 SYS-PUBLIC: Cross-page Navigation', () => {

  test('TC-NAV-01: Điều hướng từ Home sang Spa qua header', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const spaLink = page.locator('a[href="/spa"]').first();
    await spaLink.click();

    await expect(page).toHaveURL(/spa/);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('body')).toContainText(/spa|trị liệu|massage/i);
  });

  test('TC-NAV-02: Điều hướng từ Spa về trang chủ', async ({ page }) => {
    await page.goto('/spa');
    await page.waitForLoadState('networkidle');

    const homeLink = page.locator('a[href="/"]').first();
    await homeLink.click();

    await expect(page).toHaveURL('http://localhost:5173/');
  });

  test('TC-NAV-03: Điều hướng từ Phòng ở sang trang Đăng nhập', async ({ page }) => {
    await page.goto('/phong-o');
    await page.waitForLoadState('networkidle');

    const loginLink = page.locator('a[href="/dang-nhap"]').first();
    await loginLink.click();

    await expect(page).toHaveURL(/dang-nhap/);
  });

  test('TC-NAV-04: Trang 404/không tồn tại không crash app', async ({ page }) => {
    // Navigate đến URL không tồn tại - không được crash
    await page.goto('/trang-khong-ton-tai');
    await page.waitForLoadState('networkidle');

    // App vẫn chạy (có body content)
    await expect(page.locator('body')).not.toBeEmpty();
  });

});
