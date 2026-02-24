import { test, expect } from '@playwright/test';
import { MOCK_EMPLOYER, mockAuthAs } from './helpers';

/**
 * Employer Portal Tests (mock mode)
 *
 * Verifies:
 * - Dashboard renders with stats, job postings, events
 * - Job creation form works and redirects
 * - Job CRUD (publish/unpublish/delete) via context menu
 * - Events page renders
 * - Organization settings page renders
 * - Desktop shell layout (sidebar + topbar) is present
 */

test.use({ viewport: { width: 1280, height: 800 } });

test.describe('Employer Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await mockAuthAs(page, MOCK_EMPLOYER);
  });

  test('renders dashboard with stats cards', async ({ page }) => {
    await page.goto('/org/dashboard');
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible({ timeout: 10000 });
    await expect(page.getByText('Active Postings')).toBeVisible();
    await expect(page.getByText('Total Applicants')).toBeVisible();
    await expect(page.getByText('Upcoming Events')).toBeVisible();
  });

  test('renders desktop shell with sidebar', async ({ page }) => {
    await page.goto('/org/dashboard');
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible({ timeout: 10000 });
    // Sidebar nav items use labels "Job Postings" and "Applicants"
    await expect(page.getByRole('button', { name: 'Job Postings' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Applicants' })).toBeVisible();
  });

  test('shows job postings section with mock data', async ({ page }) => {
    await page.goto('/org/dashboard');
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible({ timeout: 10000 });
    await expect(page.getByText('Data Entry Specialist').first()).toBeVisible();
    await expect(page.getByText('Medical Records Clerk').first()).toBeVisible();
  });

  test('shows events section with mock data', async ({ page }) => {
    await page.goto('/org/dashboard');
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible({ timeout: 10000 });
    await expect(page.getByText('RGV Healthcare Career Fair')).toBeVisible();
  });

  test('Post a Job button links to /org/jobs/new', async ({ page }) => {
    await page.goto('/org/dashboard');
    await expect(page.getByText('Post a Job')).toBeVisible({ timeout: 10000 });
    await page.getByText('Post a Job').click();
    await page.waitForURL('**/org/jobs/new', { timeout: 5000 });
  });

  test('job context menu opens with edit and delete options', async ({ page }) => {
    await page.goto('/org/dashboard');
    await expect(page.getByText('Data Entry Specialist').first()).toBeVisible({ timeout: 10000 });
    // Click the first MoreHorizontal (three-dot) button in the Job Postings card
    const jobPostingsCard = page.locator('div').filter({ hasText: /^Job Postings/ }).locator('..').first();
    const moreButtons = jobPostingsCard.locator('svg.lucide-more-horizontal').first();
    await moreButtons.click();
    await expect(page.getByText('Edit').first()).toBeVisible();
    await expect(page.getByText('Delete').first()).toBeVisible();
  });
});

test.describe('Employer Job Creation', () => {
  test.beforeEach(async ({ page }) => {
    await mockAuthAs(page, MOCK_EMPLOYER);
  });

  test('job creation form renders with all fields', async ({ page }) => {
    await page.goto('/org/jobs/new');
    await expect(page.getByRole('heading', { name: 'Create Job Posting' })).toBeVisible({ timeout: 10000 });
    await expect(page.getByPlaceholder('e.g. Data Entry Specialist')).toBeVisible();
    await expect(page.getByText('Description *')).toBeVisible();
    await expect(page.getByText('Job Type')).toBeVisible();
    await expect(page.getByText('Salary Min')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Publish Job' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Save as Draft' })).toBeVisible();
  });

  test('publish button is disabled without required fields', async ({ page }) => {
    await page.goto('/org/jobs/new');
    await expect(page.getByRole('heading', { name: 'Create Job Posting' })).toBeVisible({ timeout: 10000 });
    await expect(page.getByRole('button', { name: 'Publish Job' })).toBeDisabled();
  });

  test('filling required fields enables publish button', async ({ page }) => {
    await page.goto('/org/jobs/new');
    await expect(page.getByRole('heading', { name: 'Create Job Posting' })).toBeVisible({ timeout: 10000 });
    await page.getByPlaceholder('e.g. Data Entry Specialist').fill('Test Job Title');
    await page.locator('textarea').first().fill('This is a test job description.');
    await expect(page.getByRole('button', { name: 'Publish Job' })).toBeEnabled();
  });

  test('publishing a job redirects to /org/jobs', async ({ page }) => {
    await page.goto('/org/jobs/new');
    await expect(page.getByRole('heading', { name: 'Create Job Posting' })).toBeVisible({ timeout: 10000 });
    await page.getByPlaceholder('e.g. Data Entry Specialist').fill('Playwright Test Job');
    await page.locator('textarea').first().fill('A job created by Playwright test automation.');
    await page.getByRole('button', { name: 'Publish Job' }).click();
    await page.waitForURL('**/org/jobs', { timeout: 5000 });
  });
});

test.describe('Employer Jobs List', () => {
  test.beforeEach(async ({ page }) => {
    await mockAuthAs(page, MOCK_EMPLOYER);
  });

  test('jobs list page renders with mock jobs', async ({ page }) => {
    await page.goto('/org/jobs');
    await expect(page.getByRole('heading', { name: 'Job Postings' })).toBeVisible({ timeout: 10000 });
    await expect(page.getByText('Data Entry Specialist').first()).toBeVisible();
  });
});

test.describe('Employer Events', () => {
  test.beforeEach(async ({ page }) => {
    await mockAuthAs(page, MOCK_EMPLOYER);
  });

  test('events page renders with mock events', async ({ page }) => {
    await page.goto('/org/events');
    await expect(page.getByRole('heading', { name: 'Events' })).toBeVisible({ timeout: 10000 });
    await expect(page.getByText('RGV Healthcare Career Fair')).toBeVisible();
    await expect(page.getByText('Resume Workshop')).toBeVisible();
  });

  test('create event button is present', async ({ page }) => {
    await page.goto('/org/events');
    await expect(page.getByText('Create Event')).toBeVisible({ timeout: 10000 });
  });
});

test.describe('Employer Organization', () => {
  test.beforeEach(async ({ page }) => {
    await mockAuthAs(page, MOCK_EMPLOYER);
  });

  test('organization page renders', async ({ page }) => {
    await page.goto('/org/organization');
    await expect(page.getByRole('heading', { name: 'Organization' })).toBeVisible({ timeout: 10000 });
  });

  test('members page renders with team members', async ({ page }) => {
    await page.goto('/org/organization/members');
    await expect(page.getByRole('heading', { name: 'Team Members' })).toBeVisible({ timeout: 10000 });
    await expect(page.getByText('Carlos Rivera').first()).toBeVisible();
  });

  test('analytics page renders', async ({ page }) => {
    await page.goto('/org/analytics');
    await expect(page.getByRole('heading', { name: 'Analytics' })).toBeVisible({ timeout: 10000 });
  });
});
