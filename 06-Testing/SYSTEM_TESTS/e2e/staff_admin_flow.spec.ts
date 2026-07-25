/**
 * SYS-STAFF: Staff & Admin Dashboard Flow Tests
 * Kiểm thử luồng dành cho Nhân viên / Admin (mock auth via localStorage)
 * Routes: /admin | /admin/roster | /staff | /chef | /specialist
 */
import { test, expect, Page } from '@playwright/test';

// ─── Helper: Mock auth token vào localStorage ────────────────────────────────

async function mockAuth(page: Page, role: string, specialty?: string) {
  await page.goto('/dang-nhap');
  await page.evaluate(
    ({ r, sp }) => {
      localStorage.clear();
      sessionStorage.clear();
      // Giả lập đăng nhập thành công bằng cách set token vào storage
      localStorage.setItem('token', 'mock-test-token-playwright');
      localStorage.setItem('userRole', r);
      localStorage.setItem('userEmail', `${r.toLowerCase()}@nguson.test`);
      localStorage.setItem('userFullName', `Test ${r}`);
      if (sp) localStorage.setItem('specialistRole', sp);
    },
    { r: role, sp: specialty }
  );
}

// ─── Admin Dashboard ──────────────────────────────────────────────────────────

test.describe('👑 SYS-ADMIN: Admin Dashboard Flow', () => {

  test.beforeEach(async ({ page }) => {
    await mockAuth(page, 'ADMIN');
  });

  test('TC-ADMIN-01: Admin có thể truy cập /admin dashboard', async ({ page }) => {
    await page.goto('/admin');
    await page.waitForLoadState('networkidle');

    // Kiểm tra không bị redirect về đăng nhập
    const url = page.url();
    expect(url).toContain('/admin');

    // Có nội dung admin dashboard
    await expect(page.locator('body')).not.toBeEmpty();
  });

  test('TC-ADMIN-02: Admin dashboard chứa nội dung quản trị', async ({ page }) => {
    await page.goto('/admin');
    await page.waitForLoadState('networkidle');

    // Phải có nội dung dashboard (sidebar, tabs, hoặc các metric cards)
    const bodyText = await page.locator('body').textContent();
    // Kiểm tra có ít nhất 100 ký tự (tức là page có nội dung thực)
    expect(bodyText?.length).toBeGreaterThan(100);
  });

  test('TC-ADMIN-03: Admin có thể truy cập /admin/roster', async ({ page }) => {
    await page.goto('/admin/roster');
    await page.waitForLoadState('networkidle');

    const url = page.url();
    expect(url).toContain('/admin');

    await expect(page.locator('body')).not.toBeEmpty();
  });

  test('TC-ADMIN-04: Roster page chứa nội dung lịch phân công', async ({ page }) => {
    await page.goto('/admin/roster');
    await page.waitForLoadState('networkidle');

    // Phải có nội dung liên quan đến lịch / phân công
    await expect(page.locator('body')).toContainText(
      /lịch|phân công|roster|nhân viên|staff|ngày|tháng|ca/i
    );
  });

  test('TC-ADMIN-05: Admin dashboard có sidebar navigation', async ({ page }) => {
    await page.goto('/admin');
    await page.waitForLoadState('networkidle');

    // Sidebar hoặc menu bên
    const sidebar = page.locator('aside, [class*="sidebar"], [class*="side"]');
    const hasSidebar = await sidebar.count() > 0;

    if (hasSidebar) {
      await expect(sidebar.first()).toBeVisible();
    } else {
      // Nếu không có sidebar, ít nhất phải có navigation links
      const navLinks = page.locator('nav a, header a');
      const count = await navLinks.count();
      expect(count).toBeGreaterThanOrEqual(1);
    }
  });

});

// ─── Manager Dashboard ────────────────────────────────────────────────────────

test.describe('📊 SYS-MANAGER: Manager Dashboard Flow', () => {

  test.beforeEach(async ({ page }) => {
    await mockAuth(page, 'MANAGER');
  });

  test('TC-MGR-01: Manager có thể truy cập /admin dashboard', async ({ page }) => {
    await page.goto('/admin');
    await page.waitForLoadState('networkidle');

    const url = page.url();
    expect(url).toContain('/admin');
    await expect(page.locator('body')).not.toBeEmpty();
  });

});

// ─── Staff/Receptionist Dashboard ────────────────────────────────────────────

test.describe('🏨 SYS-STAFF: Staff/Receptionist Dashboard', () => {

  test.beforeEach(async ({ page }) => {
    await mockAuth(page, 'STAFF');
  });

  test('TC-STAFF-01: Staff có thể truy cập /staff dashboard', async ({ page }) => {
    await page.goto('/staff');
    await page.waitForLoadState('networkidle');

    const url = page.url();
    expect(url).toContain('/staff');
    await expect(page.locator('body')).not.toBeEmpty();
  });

  test('TC-STAFF-02: Staff dashboard chứa nội dung quản lý', async ({ page }) => {
    await page.goto('/staff');
    await page.waitForLoadState('networkidle');

    // Phải có nội dung quản lý đặt phòng / khách hàng
    await expect(page.locator('body')).toContainText(
      /booking|đặt phòng|check.in|check.out|khách|phòng|lịch/i
    );
  });

  test('TC-STAFF-03: Receptionist có thể truy cập /staff', async ({ page }) => {
    // Override role thành RECEPTIONIST
    await mockAuth(page, 'RECEPTIONIST');
    await page.goto('/staff');
    await page.waitForLoadState('networkidle');

    const url = page.url();
    expect(url).toContain('/staff');
    await expect(page.locator('body')).not.toBeEmpty();
  });

  test('TC-STAFF-04: Staff KHÔNG được vào /admin (bị chặn)', async ({ page }) => {
    await page.goto('/admin');
    await page.waitForLoadState('networkidle');

    const url = page.url();
    // Staff phải bị redirect hoặc thấy trang từ chối
    const isBlocked = url.includes('/dang-nhap') || url === 'http://localhost:5173/';
    const bodyText = await page.locator('body').textContent();
    const hasBlockedMessage = bodyText?.toLowerCase().includes('không có quyền') ||
      bodyText?.toLowerCase().includes('access denied') ||
      bodyText?.toLowerCase().includes('forbidden');

    expect(isBlocked || hasBlockedMessage).toBeTruthy();
  });

});

// ─── Chef Dashboard ───────────────────────────────────────────────────────────

test.describe('👨‍🍳 SYS-CHEF: Chef Kitchen Dashboard', () => {

  test.beforeEach(async ({ page }) => {
    await mockAuth(page, 'CHEF');
  });

  test('TC-CHEF-01: Chef có thể truy cập /chef dashboard', async ({ page }) => {
    await page.goto('/chef');
    await page.waitForLoadState('networkidle');

    const url = page.url();
    expect(url).toContain('/chef');
    await expect(page.locator('body')).not.toBeEmpty();
  });

  test('TC-CHEF-02: Chef dashboard chứa nội dung quản lý bếp', async ({ page }) => {
    await page.goto('/chef');
    await page.waitForLoadState('networkidle');

    await expect(page.locator('body')).toContainText(
      /order|món|bếp|kitchen|đặt món|phục vụ|dị ứng|allergy/i
    );
  });

  test('TC-CHEF-03: Chef KHÔNG được vào /admin (bị chặn)', async ({ page }) => {
    await page.goto('/admin');
    await page.waitForLoadState('networkidle');

    const url = page.url();
    const isBlocked = url.includes('/dang-nhap') || url === 'http://localhost:5173/';
    const bodyText = await page.locator('body').textContent();
    const hasBlockedMessage = bodyText?.toLowerCase().includes('không có quyền') ||
      bodyText?.toLowerCase().includes('access denied') ||
      bodyText?.toLowerCase().includes('forbidden');

    expect(isBlocked || hasBlockedMessage).toBeTruthy();
  });

});

// ─── Specialist Dashboard ────────────────────────────────────────────────────

test.describe('💆 SYS-SPECIALIST: Specialist (Spa/Yoga/Physio) Dashboard', () => {

  test.beforeEach(async ({ page }) => {
    await mockAuth(page, 'SPA', 'spa');
  });

  test('TC-SPEC-01: Specialist có thể truy cập /specialist dashboard', async ({ page }) => {
    await page.goto('/specialist');
    await page.waitForLoadState('networkidle');

    const url = page.url();
    expect(url).toContain('/specialist');
    await expect(page.locator('body')).not.toBeEmpty();
  });

  test('TC-SPEC-02: Specialist dashboard chứa nội dung lịch làm việc', async ({ page }) => {
    await page.goto('/specialist');
    await page.waitForLoadState('networkidle');

    await expect(page.locator('body')).toContainText(
      /lịch|schedule|buổi|session|khách|booking|đặt lịch/i
    );
  });

  test('TC-SPEC-03: Yoga specialist có thể truy cập /specialist', async ({ page }) => {
    await mockAuth(page, 'YOGA', 'yoga');
    await page.goto('/specialist');
    await page.waitForLoadState('networkidle');

    const url = page.url();
    expect(url).toContain('/specialist');
    await expect(page.locator('body')).not.toBeEmpty();
  });

  test('TC-SPEC-04: Physio specialist có thể truy cập /specialist', async ({ page }) => {
    await mockAuth(page, 'PHYSIO', 'physio');
    await page.goto('/specialist');
    await page.waitForLoadState('networkidle');

    const url = page.url();
    expect(url).toContain('/specialist');
    await expect(page.locator('body')).not.toBeEmpty();
  });

});

// ─── Guest/Customer Dashboard ─────────────────────────────────────────────────

test.describe('🧑‍💼 SYS-GUEST: Guest/Customer Dashboard', () => {

  test.beforeEach(async ({ page }) => {
    await mockAuth(page, 'CUSTOMER');
  });

  test('TC-GUEST-01: Customer có thể truy cập /guest-dashboard', async ({ page }) => {
    await page.goto('/guest-dashboard');
    await page.waitForLoadState('networkidle');

    const url = page.url();
    expect(url).toContain('guest-dashboard');
    await expect(page.locator('body')).not.toBeEmpty();
  });

  test('TC-GUEST-02: Guest dashboard chứa thông tin đặt phòng', async ({ page }) => {
    await page.goto('/guest-dashboard');
    await page.waitForLoadState('networkidle');

    await expect(page.locator('body')).toContainText(
      /booking|đặt phòng|lịch sử|hóa đơn|hồ sơ|phòng/i
    );
  });

  test('TC-GUEST-03: Customer KHÔNG được vào /admin (bị chặn)', async ({ page }) => {
    await page.goto('/admin');
    await page.waitForLoadState('networkidle');

    const url = page.url();
    const isBlocked = url.includes('/dang-nhap') || url === 'http://localhost:5173/';
    const bodyText = await page.locator('body').textContent();
    const hasBlockedMessage = bodyText?.toLowerCase().includes('không có quyền') ||
      bodyText?.toLowerCase().includes('access denied') ||
      bodyText?.toLowerCase().includes('forbidden');

    expect(isBlocked || hasBlockedMessage).toBeTruthy();
  });

  test('TC-GUEST-04: Customer có thể truy cập trang hồ sơ sức khỏe', async ({ page }) => {
    await page.goto('/ho-so-suc-khoe');
    await page.waitForLoadState('networkidle');

    const url = page.url();
    expect(url).toContain('ho-so-suc-khoe');
    await expect(page.locator('body')).not.toBeEmpty();
  });

  test('TC-GUEST-05: Customer có thể truy cập trang đặt lịch', async ({ page }) => {
    await page.goto('/dat-lich');
    await page.waitForLoadState('networkidle');

    const url = page.url();
    expect(url).toContain('dat-lich');
    await expect(page.locator('body')).not.toBeEmpty();
  });

});
