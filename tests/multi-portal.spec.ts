import { test, expect } from '@playwright/test';
import { MOCK_SEEKER, MOCK_EMPLOYER, MOCK_TRAINER, mockAuthAs, mockAuthUnauthenticated, mockSeekerAPIs } from './helpers';

/**
 * Multi-Portal Routing & Auth Guard Tests
 *
 * Verifies:
 * - Unauthenticated users are redirected to /login
 * - Public paths are accessible without auth
 * - Each role lands on the correct portal dashboard
 * - Cross-portal access is blocked (seeker can't access /org, etc.)
 */

test.describe('Auth Guard & Public Paths', () => {
  test('unauthenticated user is redirected to /login from /dashboard', async ({ page }) => {
    await mockAuthUnauthenticated(page);
    await page.goto('/dashboard');
    await page.waitForURL('**/login', { timeout: 5000 });
    expect(page.url()).toContain('/login');
  });

  test('unauthenticated user can access /login', async ({ page }) => {
    await mockAuthUnauthenticated(page);
    await page.goto('/login');
    await expect(page.getByText('Sign up or log in')).toBeVisible({ timeout: 5000 });
  });

  test('unauthenticated user can access /org (public landing)', async ({ page }) => {
    await mockAuthUnauthenticated(page);
    await page.goto('/org');
    await expect(page.locator('header').getByText('RGV Pathways')).toBeVisible({ timeout: 5000 });
  });
});

test.describe('Role-Based Portal Routing', () => {
  test('seeker is redirected from / to /dashboard', async ({ page }) => {
    await mockAuthAs(page, MOCK_SEEKER);
    await mockSeekerAPIs(page);
    await page.goto('/');
    await page.waitForURL('**/dashboard', { timeout: 5000 });
    expect(page.url()).toContain('/dashboard');
  });

  test('employer is redirected from / to /org/dashboard', async ({ page }) => {
    await mockAuthAs(page, MOCK_EMPLOYER);
    await page.goto('/');
    await page.waitForURL('**/org/dashboard', { timeout: 5000 });
    expect(page.url()).toContain('/org/dashboard');
  });

  test('trainer is redirected from / to /trainer/dashboard', async ({ page }) => {
    await mockAuthAs(page, MOCK_TRAINER);
    await page.goto('/');
    await page.waitForURL('**/trainer/dashboard', { timeout: 5000 });
    expect(page.url()).toContain('/trainer/dashboard');
  });
});

test.describe('Cross-Portal Access Prevention', () => {
  test('employer cannot access /dashboard (seeker) — redirects to /org/dashboard', async ({ page }) => {
    await mockAuthAs(page, MOCK_EMPLOYER);
    await page.goto('/dashboard');
    await page.waitForURL('**/org/dashboard', { timeout: 5000 });
    expect(page.url()).toContain('/org/dashboard');
  });

  test('trainer cannot access /dashboard (seeker) — redirects to /trainer/dashboard', async ({ page }) => {
    await mockAuthAs(page, MOCK_TRAINER);
    await page.goto('/dashboard');
    await page.waitForURL('**/trainer/dashboard', { timeout: 5000 });
    expect(page.url()).toContain('/trainer/dashboard');
  });
});
