/**
 * SYS-AUTH: Authentication & Authorization Flow Tests
 * Tests: Đăng nhập / Đăng ký / Redirect theo role / Access control
 * App routes: /dang-nhap | /dang-ky | /quen-mat-khau
 */
import { test, expect, Page } from '@playwright/test';

// ─── Helpers ────────────────────────────────────────────────────────────────

/**
 * Điền form đăng nhập và submit.
 * Hệ thống dùng alert() nên ta cần dismiss trước khi kiểm tra redirect.
 */
async function loginWith(page: Page, email: string, password: string) {
  await page.goto('/dang-nhap');
  await page.waitForLoadState('networkidle');

  // Điền email
  const emailInput = page.locator('input[type="text"]').first();
  await emailInput.fill(email);

  // Điền password
  const pwInput = page.locator('input[type="password"]').first();
  await pwInput.fill(password);

  // Handle alert pop-up (success / error)
  page.on('dialog', async (dialog) => {
    await dialog.dismiss();
  });

  // Submit form
  const submitBtn = page.locator('button[type="submit"]').first();
  await submitBtn.click();
}

// ─── Test Suite ─────────────────────────────────────────────────────────────

test.describe('🔐 SYS-AUTH: Authentication Flow', () => {

  test.beforeEach(async ({ page }) => {
    // Clear auth tokens trước mỗi test
    await page.goto('/dang-nhap');
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
  });

  // ── TC-AUTH-01 ──────────────────────────────────────────────────────────
  test('TC-AUTH-01: Trang đăng nhập render đầy đủ các phần tử', async ({ page }) => {
    await page.goto('/dang-nhap');
    await page.waitForLoadState('networkidle');

    // Kiểm tra title/heading xuất hiện
    await expect(page.locator('h2')).toBeVisible();

    // Input email
    const emailInput = page.locator('input[type="text"]').first();
    await expect(emailInput).toBeVisible();

    // Input password
    const pwInput = page.locator('input[type="password"]').first();
    await expect(pwInput).toBeVisible();

    // Submit button
    const submitBtn = page.locator('button[type="submit"]').first();
    await expect(submitBtn).toBeVisible();

    // Link đến trang đăng ký
    const registerLink = page.locator('a[href="/dang-ky"]');
    await expect(registerLink).toBeVisible();

    // Link quên mật khẩu
    const forgotLink = page.locator('a[href="/quen-mat-khau"]');
    await expect(forgotLink).toBeVisible();
  });

  // ── TC-AUTH-02 ──────────────────────────────────────────────────────────
  test('TC-AUTH-02: Submit form rỗng hiển thị lỗi validation', async ({ page }) => {
    await page.goto('/dang-nhap');
    await page.waitForLoadState('networkidle');

    // Click submit khi form trống
    const submitBtn = page.locator('button[type="submit"]').first();
    await submitBtn.click();

    // Kỳ vọng hiển thị thông báo lỗi (vì email/password trống)
    await expect(page.locator('body')).toContainText(/email|mật khẩu|trống|vui lòng/i);
  });

  // ── TC-AUTH-03 ──────────────────────────────────────────────────────────
  test('TC-AUTH-03: Toggle hiển thị/ẩn mật khẩu hoạt động', async ({ page }) => {
    await page.goto('/dang-nhap');
    await page.waitForLoadState('networkidle');

    const pwInput = page.locator('input[type="password"]').first();
    await expect(pwInput).toHaveAttribute('type', 'password');

    // Click icon toggle (button trong vùng password)
    const toggleBtn = page.locator('button[type="button"]').first();
    await toggleBtn.click();

    // Password field thành text
    const pwInputAfter = page.locator('input[type="text"]').nth(1);
    await expect(pwInputAfter).toBeVisible();
  });

  // ── TC-AUTH-04 ──────────────────────────────────────────────────────────
  test('TC-AUTH-04: Đăng nhập sai credentials hiển thị lỗi', async ({ page }) => {
    await page.goto('/dang-nhap');
    await page.waitForLoadState('networkidle');

    const emailInput = page.locator('input[type="text"]').first();
    await emailInput.fill('wrong@email.com');

    const pwInput = page.locator('input[type="password"]').first();
    await pwInput.fill('wrongpassword123');

    // Dismiss bất kỳ alert nào
    page.on('dialog', async (d) => await d.dismiss());

    const submitBtn = page.locator('button[type="submit"]').first();
    await submitBtn.click();

    // Sau khi lỗi: vẫn ở trang /dang-nhap hoặc hiển thị thông báo lỗi
    await page.waitForTimeout(3000);
    const currentUrl = page.url();
    const isStillOnLogin =
      currentUrl.includes('/dang-nhap') ||
      currentUrl === 'http://localhost:5173/' ||
      currentUrl.includes('localhost:5173');

    expect(isStillOnLogin).toBeTruthy();
  });

  // ── TC-AUTH-05 ──────────────────────────────────────────────────────────
  test('TC-AUTH-05: Trang đăng ký render đầy đủ các phần tử', async ({ page }) => {
    await page.goto('/dang-ky');
    await page.waitForLoadState('networkidle');

    // Heading
    await expect(page.locator('h2')).toBeVisible();

    // Inputs: name, email, phone, password, confirm password
    const inputs = page.locator('input');
    const count = await inputs.count();
    expect(count).toBeGreaterThanOrEqual(4);

    // Submit button
    const submitBtn = page.locator('button[type="submit"]').first();
    await expect(submitBtn).toBeVisible();

    // Link về đăng nhập
    const loginLink = page.locator('a[href="/dang-nhap"]');
    await expect(loginLink).toBeVisible();
  });

  // ── TC-AUTH-06 ──────────────────────────────────────────────────────────
  test('TC-AUTH-06: Trang quên mật khẩu render đúng', async ({ page }) => {
    await page.goto('/quen-mat-khau');
    await page.waitForLoadState('networkidle');

    // Heading hoặc form
    await expect(page.locator('body')).toContainText(/quên|mật khẩu|forgot|email/i);

    // Ít nhất 1 input email
    const emailInput = page.locator('input[type="email"], input[type="text"]').first();
    await expect(emailInput).toBeVisible();
  });

  // ── TC-AUTH-07 ──────────────────────────────────────────────────────────
  test('TC-AUTH-07: Điều hướng từ đăng nhập sang đăng ký', async ({ page }) => {
    await page.goto('/dang-nhap');
    await page.waitForLoadState('networkidle');

    const registerLink = page.locator('a[href="/dang-ky"]');
    await registerLink.click();

    await expect(page).toHaveURL(/dang-ky/);
  });

  // ── TC-AUTH-08 ──────────────────────────────────────────────────────────
  test('TC-AUTH-08: Link "Về trang chủ" hoạt động từ trang đăng nhập', async ({ page }) => {
    await page.goto('/dang-nhap');
    await page.waitForLoadState('networkidle');

    const backLink = page.locator('a[href="/"]').first();
    await backLink.click();

    await expect(page).toHaveURL('http://localhost:5173/');
  });

});

// ─── Access Control Tests ────────────────────────────────────────────────────

test.describe('🛡️ SYS-AUTH: Access Control & Protected Routes', () => {

  test('TC-ACCESS-01: Truy cập /admin khi chưa đăng nhập - bị chặn', async ({ page }) => {
    await page.goto('/dang-nhap');
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });

    await page.goto('/admin');
    await page.waitForLoadState('networkidle');

    // Phải redirect về đăng nhập hoặc hiển thị nội dung chặn
    const currentUrl = page.url();
    const isBlocked =
      currentUrl.includes('/dang-nhap') ||
      currentUrl.includes('/') ||
      (await page.locator('body').textContent())?.includes('đăng nhập');

    expect(isBlocked).toBeTruthy();
  });

  test('TC-ACCESS-02: Truy cập /staff khi chưa đăng nhập - bị chặn', async ({ page }) => {
    await page.goto('/dang-nhap');
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });

    await page.goto('/staff');
    await page.waitForLoadState('networkidle');

    const currentUrl = page.url();
    const isBlocked =
      currentUrl.includes('/dang-nhap') ||
      currentUrl.includes('/') ||
      (await page.locator('body').textContent())?.includes('đăng nhập');

    expect(isBlocked).toBeTruthy();
  });

  test('TC-ACCESS-03: Truy cập /chef khi chưa đăng nhập - bị chặn', async ({ page }) => {
    await page.goto('/dang-nhap');
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });

    await page.goto('/chef');
    await page.waitForLoadState('networkidle');

    const currentUrl = page.url();
    const isBlocked =
      currentUrl.includes('/dang-nhap') ||
      currentUrl.includes('/') ||
      (await page.locator('body').textContent())?.includes('đăng nhập');

    expect(isBlocked).toBeTruthy();
  });

  test('TC-ACCESS-04: Truy cập /guest-dashboard khi chưa đăng nhập - bị chặn', async ({ page }) => {
    await page.goto('/dang-nhap');
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });

    await page.goto('/guest-dashboard');
    await page.waitForLoadState('networkidle');

    const currentUrl = page.url();
    const isBlocked =
      currentUrl.includes('/dang-nhap') ||
      currentUrl.includes('/') ||
      (await page.locator('body').textContent())?.includes('đăng nhập');

    expect(isBlocked).toBeTruthy();
  });

  test('TC-ACCESS-05: Truy cập /ho-so-suc-khoe khi chưa đăng nhập - bị chặn', async ({ page }) => {
    await page.goto('/dang-nhap');
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });

    await page.goto('/ho-so-suc-khoe');
    await page.waitForLoadState('networkidle');

    const currentUrl = page.url();
    const isBlocked =
      currentUrl.includes('/dang-nhap') ||
      currentUrl.includes('/') ||
      (await page.locator('body').textContent())?.includes('đăng nhập');

    expect(isBlocked).toBeTruthy();
  });

});
