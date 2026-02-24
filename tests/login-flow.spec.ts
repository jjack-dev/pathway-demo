import { test, expect } from '@playwright/test';
import { mockAuthUnauthenticated } from './helpers';

/**
 * Login Flow Tests
 *
 * Verifies:
 * - Role selector (User / Employer / Training Provider)
 * - Desktop split-screen layout for employer/trainer
 * - Portal query param (?portal=employer) pre-selects role
 * - Auth method selection (email / phone)
 * - OTP input flow
 */

test.describe('Login Page — Role Selection', () => {
  test.beforeEach(async ({ page }) => {
    await mockAuthUnauthenticated(page);
  });

  test('shows role selector with three options', async ({ page }) => {
    await page.goto('/login');
    await expect(page.getByText('Sign up or log in')).toBeVisible({ timeout: 5000 });
    await expect(page.getByText('User')).toBeVisible();
    await expect(page.getByText('Employer')).toBeVisible();
    await expect(page.getByText('Training Provider')).toBeVisible();
  });

  test('selecting User shows auth method buttons', async ({ page }) => {
    await page.goto('/login');
    await page.getByText('User').click();
    await expect(page.getByText('Continue with email')).toBeVisible();
    await expect(page.getByText('Continue with phone')).toBeVisible();
  });

  test('selecting Employer shows auth method buttons', async ({ page }) => {
    await page.goto('/login');
    await page.getByText('Employer').click();
    await expect(page.getByText('Continue with email')).toBeVisible();
    await expect(page.getByText('Continue with phone')).toBeVisible();
  });

  test('selecting Training Provider shows auth method buttons', async ({ page }) => {
    await page.goto('/login');
    await page.getByText('Training Provider').click();
    await expect(page.getByText('Continue with email')).toBeVisible();
    await expect(page.getByText('Continue with phone')).toBeVisible();
  });

  test('back button returns to role selection', async ({ page }) => {
    await page.goto('/login');
    await page.getByText('User').click();
    await expect(page.getByText('Continue with email')).toBeVisible();
    await page.getByText('Choose a different role').click();
    await expect(page.getByText('User')).toBeVisible();
    await expect(page.getByText('Employer')).toBeVisible();
  });
});

test.describe('Login Page — Email Flow', () => {
  test.beforeEach(async ({ page }) => {
    await mockAuthUnauthenticated(page);
  });

  test('email flow shows input field', async ({ page }) => {
    await page.goto('/login');
    await page.getByText('User').click();
    await page.getByText('Continue with email').click();
    await expect(page.getByPlaceholder('you@example.com')).toBeVisible();
    await expect(page.getByText('Send verification code')).toBeVisible();
  });

  test('phone flow shows input field', async ({ page }) => {
    await page.goto('/login');
    await page.getByText('User').click();
    await page.getByText('Continue with phone').click();
    await expect(page.getByPlaceholder('(956) 555-0123')).toBeVisible();
  });

  test('send button is disabled with empty input', async ({ page }) => {
    await page.goto('/login');
    await page.getByText('User').click();
    await page.getByText('Continue with email').click();
    const sendBtn = page.getByRole('button', { name: 'Send verification code' });
    await expect(sendBtn).toBeDisabled();
  });
});

test.describe('Login Page — Portal Query Param', () => {
  test.beforeEach(async ({ page }) => {
    await mockAuthUnauthenticated(page);
  });

  test('?portal=employer skips role selection and shows auth methods', async ({ page }) => {
    await page.goto('/login?portal=employer');
    await expect(page.getByText('Continue with email')).toBeVisible({ timeout: 5000 });
    await expect(page.getByText('I am a...')).not.toBeVisible();
  });
});

test.describe('Login Page — Desktop Layout', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test.beforeEach(async ({ page }) => {
    await mockAuthUnauthenticated(page);
  });

  test('employer login shows split-screen desktop layout', async ({ page }) => {
    await page.goto('/login');
    await page.getByText('Employer').click();
    await expect(page.getByText('Built for Employers in the Rio Grande Valley')).toBeVisible({ timeout: 5000 });
    await expect(page.getByText('Post unlimited job listings')).toBeVisible();
  });

  test('trainer login shows split-screen desktop layout', async ({ page }) => {
    await page.goto('/login');
    await page.getByText('Training Provider').click();
    await expect(page.getByText('Built for Training Providers in the Rio Grande Valley')).toBeVisible({ timeout: 5000 });
    await expect(page.getByText('Manage training programs', { exact: true })).toBeVisible();
  });

  test('back to role selection works from desktop layout', async ({ page }) => {
    await page.goto('/login');
    await page.getByText('Employer').click();
    await expect(page.getByText('Built for Employers')).toBeVisible({ timeout: 5000 });
    await page.getByText('Back to role selection').click();
    await expect(page.getByText('User')).toBeVisible();
  });
});
