import { test, expect } from '@playwright/test';
import { MOCK_SEEKER, mockAuthAs, mockSeekerAPIs } from './helpers';

/**
 * Seeker Portal Tests (mock mode)
 *
 * Verifies:
 * - Dashboard renders with greeting (no emojis), job cards, events
 * - Jobs page renders with match labels (not percentages)
 * - Job cards use initials instead of emoji logos
 * - Match labels: "A perfect match", "A great match", "A partial match", "No match"
 * - Bottom navigation is present
 */

test.describe('Seeker Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await mockAuthAs(page, MOCK_SEEKER);
    await mockSeekerAPIs(page);
  });

  test('renders greeting with user name', async ({ page }) => {
    await page.goto('/dashboard');
    const greeting = page.locator('p').filter({ hasText: /Good (morning|afternoon|evening), Maria/ });
    await expect(greeting).toBeVisible({ timeout: 10000 });
  });

  test('renders recommended jobs section', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page.getByText('Recommended For You')).toBeVisible({ timeout: 10000 });
  });

  test('renders upcoming events section', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page.getByText('Upcoming Near You')).toBeVisible({ timeout: 10000 });
  });

  test('bottom navigation is present', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page.getByRole('heading', { name: 'Feed' })).toBeVisible({ timeout: 10000 });
    // Bottom nav buttons
    await expect(page.getByRole('button', { name: 'Jobs' })).toBeVisible();
  });

  test('dashboard job cards show company initials, not emojis', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page.getByText('Recommended For You')).toBeVisible({ timeout: 10000 });
    // Valley Medical Center → "VM" initials
    await expect(page.getByText('VM').first()).toBeVisible();
  });
});

test.describe('Seeker Jobs Page', () => {
  test.beforeEach(async ({ page }) => {
    await mockAuthAs(page, MOCK_SEEKER);
    await mockSeekerAPIs(page);
  });

  test('renders jobs list with filters', async ({ page }) => {
    await page.goto('/jobs');
    await expect(page.getByRole('heading', { name: 'Jobs' })).toBeVisible({ timeout: 10000 });
    await expect(page.getByPlaceholder('Search jobs, companies...')).toBeVisible();
    await expect(page.getByRole('button', { name: 'All' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Near Me' })).toBeVisible();
  });

  test('shows mock jobs with company names', async ({ page }) => {
    await page.goto('/jobs');
    await expect(page.getByText('Data Entry Specialist').first()).toBeVisible({ timeout: 10000 });
    await expect(page.getByText('Valley Medical Center').first()).toBeVisible();
    await expect(page.getByText('Junior Web Developer')).toBeVisible();
    await expect(page.getByText('RGV Tech Solutions')).toBeVisible();
  });

  test('match labels display as text, not percentages', async ({ page }) => {
    await page.goto('/jobs');
    await expect(page.getByText('Data Entry Specialist').first()).toBeVisible({ timeout: 10000 });
    // Should show text match labels
    const matchLabels = page.locator('span').filter({
      hasText: /^A (perfect|great|partial) match$|^No match$/,
    });
    const count = await matchLabels.count();
    expect(count).toBeGreaterThan(0);
    // Should NOT show percentage-based match scores
    const percentages = page.locator('text=/\\d+% match/i');
    await expect(percentages).toHaveCount(0);
  });

  test('job cards show company initials instead of emojis', async ({ page }) => {
    await page.goto('/jobs');
    await expect(page.getByText('Data Entry Specialist').first()).toBeVisible({ timeout: 10000 });
    await expect(page.getByText('VM').first()).toBeVisible();
    await expect(page.getByText('RT').first()).toBeVisible();
  });

  test('shows opportunity count', async ({ page }) => {
    await page.goto('/jobs');
    await expect(page.getByText(/Showing \d+ opportunities/)).toBeVisible({ timeout: 10000 });
  });
});

test.describe('Seeker Job Detail', () => {
  const mockJobDetailResponse = {
    id: '1',
    title: 'Data Entry Specialist',
    description: 'We are looking for a detail-oriented professional to join our growing team.',
    locationCity: 'McAllen',
    salaryMin: 15,
    salaryMax: 18,
    salaryPeriod: 'hourly',
    type: 'full_time',
    organization: { name: 'Valley Medical Center', logo: null },
    skills: [
      { skill: { id: 'skill-1', name: 'Excel', category: 'tool' } },
      { skill: { id: 'skill-3', name: 'Bilingual', category: 'language' } },
      { skill: { id: 'skill-4', name: 'Data Entry', category: 'tool' } },
    ],
  };

  test.beforeEach(async ({ page }) => {
    await mockAuthAs(page, MOCK_SEEKER);
    await mockSeekerAPIs(page);
    // Mock the job detail API so it doesn't hit the real server
    await page.route('**/api/jobs/1', route =>
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(mockJobDetailResponse) })
    );
    // Mock notifications to prevent Prisma UUID errors
    await page.route('**/api/notifications/**', route =>
      route.fulfill({ status: 200, contentType: 'application/json', body: '[]' })
    );
  });

  test('job detail page renders for mock job', async ({ page }) => {
    await page.goto('/jobs/1');
    await expect(page.getByText('Job Details')).toBeVisible({ timeout: 10000 });
    await expect(page.getByText('Data Entry Specialist')).toBeVisible();
    await expect(page.getByText('Valley Medical Center')).toBeVisible();
  });

  test('job detail shows match label text', async ({ page }) => {
    await page.goto('/jobs/1');
    await expect(page.getByText('Job Details')).toBeVisible({ timeout: 10000 });
    const matchLabel = page.locator('span').filter({
      hasText: /A (perfect|great|partial) match|No match/,
    });
    await expect(matchLabel).toBeVisible();
  });

  test('apply button is present', async ({ page }) => {
    await page.goto('/jobs/1');
    await expect(page.getByText('Job Details')).toBeVisible({ timeout: 10000 });
    await expect(page.getByRole('button', { name: /Apply Now/ })).toBeVisible();
  });
});
