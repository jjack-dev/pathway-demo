import { test, expect } from '@playwright/test';
import { MOCK_TRAINER, mockAuthAs } from './helpers';

/**
 * Trainer Portal Tests (mock mode)
 *
 * Verifies:
 * - Dashboard renders with stats
 * - Programs list renders
 * - Program creation form renders
 * - Ratings page renders
 * - Analytics page renders
 * - Organization page renders
 * - Desktop shell layout is present
 */

test.use({ viewport: { width: 1280, height: 800 } });

test.describe('Trainer Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await mockAuthAs(page, MOCK_TRAINER);
  });

  test('renders dashboard with stats', async ({ page }) => {
    await page.goto('/trainer/dashboard');
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible({ timeout: 10000 });
    await expect(page.getByText('Active Programs')).toBeVisible();
    await expect(page.getByText('Total Enrolled')).toBeVisible();
  });

  test('renders desktop shell with sidebar navigation', async ({ page }) => {
    await page.goto('/trainer/dashboard');
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible({ timeout: 10000 });
    await expect(page.getByRole('button', { name: 'Programs' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Ratings' })).toBeVisible();
  });
});

test.describe('Trainer Programs', () => {
  test.beforeEach(async ({ page }) => {
    await mockAuthAs(page, MOCK_TRAINER);
  });

  test('programs list renders with mock data', async ({ page }) => {
    await page.goto('/trainer/programs');
    await expect(page.getByRole('heading', { name: 'Training Programs' })).toBeVisible({ timeout: 10000 });
    await expect(page.getByText('Excel Certification Program')).toBeVisible();
    await expect(page.getByText('Data Analytics Bootcamp')).toBeVisible();
  });

  test('program creation form renders', async ({ page }) => {
    await page.goto('/trainer/programs/new');
    await expect(page.getByRole('heading', { name: 'Create Program' })).toBeVisible({ timeout: 10000 });
  });
});

test.describe('Trainer Ratings', () => {
  test.beforeEach(async ({ page }) => {
    await mockAuthAs(page, MOCK_TRAINER);
  });

  test('ratings page renders with mock reviews', async ({ page }) => {
    await page.goto('/trainer/ratings');
    await expect(page.getByRole('heading', { name: 'Ratings' })).toBeVisible({ timeout: 10000 });
    await expect(page.getByText('Excel Certification Program').first()).toBeVisible();
  });
});

test.describe('Trainer Analytics', () => {
  test.beforeEach(async ({ page }) => {
    await mockAuthAs(page, MOCK_TRAINER);
  });

  test('analytics page renders', async ({ page }) => {
    await page.goto('/trainer/analytics');
    await expect(page.getByRole('heading', { name: 'Analytics' })).toBeVisible({ timeout: 10000 });
  });
});

test.describe('Trainer Organization', () => {
  test.beforeEach(async ({ page }) => {
    await mockAuthAs(page, MOCK_TRAINER);
  });

  test('organization page renders', async ({ page }) => {
    await page.goto('/trainer/organization');
    await expect(page.getByRole('heading', { name: 'Organization' })).toBeVisible({ timeout: 10000 });
  });
});
