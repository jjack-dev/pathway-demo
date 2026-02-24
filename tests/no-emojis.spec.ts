import { test, expect } from '@playwright/test';
import { MOCK_SEEKER, MOCK_EMPLOYER, MOCK_TRAINER, mockAuthAs, mockSeekerAPIs, EMOJI_REGEX } from './helpers';

/**
 * No Emojis Verification Tests
 *
 * Scans rendered page text for emoji characters across all major views.
 * Ensures the design requirement of "no emojis anywhere" is met.
 *
 * Note: ★ (U+2605 BLACK STAR) is a text character used by Lucide icons
 * for star ratings, not an emoji. We exclude it from the check.
 */

const STAR_CHAR = /★/g;

async function assertNoEmojis(page: import('@playwright/test').Page, pageName: string) {
  const bodyText = await page.locator('body').innerText();
  // Remove star characters used by rating components (not emojis)
  const cleaned = bodyText.replace(STAR_CHAR, '');
  const emojis = cleaned.match(EMOJI_REGEX);
  if (emojis) {
    const unique = [...new Set(emojis)];
    throw new Error(`Found emojis on ${pageName}: ${unique.join(', ')}`);
  }
}

test.describe('No Emojis — Seeker Pages', () => {
  test.beforeEach(async ({ page }) => {
    await mockAuthAs(page, MOCK_SEEKER);
    await mockSeekerAPIs(page);
  });

  test('dashboard has no emojis', async ({ page }) => {
    await page.goto('/dashboard');
    await page.waitForSelector('text=Recommended For You', { timeout: 10000 });
    await assertNoEmojis(page, '/dashboard');
  });

  test('jobs page has no emojis', async ({ page }) => {
    await page.goto('/jobs');
    await page.waitForSelector('text=Data Entry Specialist', { timeout: 10000 });
    await assertNoEmojis(page, '/jobs');
  });

  test('job detail has no emojis', async ({ page }) => {
    await page.goto('/job-detail?id=1');
    await page.waitForSelector('text=Job Details', { timeout: 10000 });
    await assertNoEmojis(page, '/job-detail');
  });

  test('messages page has no emojis', async ({ page }) => {
    await page.goto('/messages');
    await page.waitForTimeout(2000);
    await assertNoEmojis(page, '/messages');
  });

  test('search page has no emojis', async ({ page }) => {
    await page.goto('/search');
    await page.waitForTimeout(2000);
    await assertNoEmojis(page, '/search');
  });
});

test.describe('No Emojis — Employer Pages', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test.beforeEach(async ({ page }) => {
    await mockAuthAs(page, MOCK_EMPLOYER);
  });

  test('employer dashboard has no emojis', async ({ page }) => {
    await page.goto('/org/dashboard');
    await page.waitForSelector('h1:has-text("Dashboard")', { timeout: 10000 });
    await assertNoEmojis(page, '/org/dashboard');
  });

  test('employer jobs page has no emojis', async ({ page }) => {
    await page.goto('/org/jobs');
    await page.waitForSelector('h1:has-text("Job Postings")', { timeout: 10000 });
    await assertNoEmojis(page, '/org/jobs');
  });

  test('employer events page has no emojis', async ({ page }) => {
    await page.goto('/org/events');
    await page.waitForSelector('h1:has-text("Events")', { timeout: 10000 });
    await assertNoEmojis(page, '/org/events');
  });

  test('job creation form has no emojis', async ({ page }) => {
    await page.goto('/org/jobs/new');
    await page.waitForSelector('h1:has-text("Create Job Posting")', { timeout: 10000 });
    await assertNoEmojis(page, '/org/jobs/new');
  });
});

test.describe('No Emojis — Login Page', () => {
  test('login page has no emojis (mobile)', async ({ page }) => {
    await page.route('**/api/auth/me', route =>
      route.fulfill({ status: 401, body: '{}' })
    );
    await page.goto('/login');
    await page.waitForSelector('text=Sign up or log in', { timeout: 10000 });
    await assertNoEmojis(page, '/login');
  });

  test('login page has no emojis after selecting employer role', async ({ page }) => {
    await page.route('**/api/auth/me', route =>
      route.fulfill({ status: 401, body: '{}' })
    );
    await page.goto('/login');
    await page.waitForSelector('text=Sign up or log in', { timeout: 10000 });
    await page.getByText('Employer').click();
    await page.waitForTimeout(500);
    await assertNoEmojis(page, '/login (employer selected)');
  });
});

test.describe('No Emojis — Trainer Pages', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test.beforeEach(async ({ page }) => {
    await mockAuthAs(page, MOCK_TRAINER);
  });

  test('trainer dashboard has no emojis', async ({ page }) => {
    await page.goto('/trainer/dashboard');
    await page.waitForSelector('h1:has-text("Dashboard")', { timeout: 10000 });
    await assertNoEmojis(page, '/trainer/dashboard');
  });

  test('trainer programs page has no emojis', async ({ page }) => {
    await page.goto('/trainer/programs');
    await page.waitForSelector('h1:has-text("Training Programs")', { timeout: 10000 });
    await assertNoEmojis(page, '/trainer/programs');
  });
});
