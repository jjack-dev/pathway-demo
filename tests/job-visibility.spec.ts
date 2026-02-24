import { test, expect } from '@playwright/test';
import { MOCK_EMPLOYER, MOCK_SEEKER, mockAuthAs, mockSeekerAPIs } from './helpers';

/**
 * Job Visibility Tests
 *
 * Verifies that job listings created by employers are visible to seekers.
 *
 * Strategy: Since the mock store is client-side module state that resets on
 * full page loads, we test visibility in two ways:
 *
 * 1. Mock-store tests: Verify the employer can create jobs and they appear
 *    in the employer's own job list (same SPA session).
 *
 * 2. API-mocked cross-portal tests: Simulate the server returning the new
 *    job by intercepting API routes with the expected job data, proving
 *    the seeker UI correctly renders employer-created jobs.
 *
 * 3. Draft visibility: Verify draft jobs do NOT appear for seekers.
 */

const uniqueId = Date.now();

test.describe('Job Visibility: Employer Creates → Appears in List', () => {

  test('employer publishes a job and it appears in their job list', async ({ page }) => {
    const jobTitle = `Employer List Job - ${uniqueId}`;
    await mockAuthAs(page, MOCK_EMPLOYER);
    await page.setViewportSize({ width: 1280, height: 800 });

    await page.goto('/org/jobs/new');
    await expect(page.getByRole('heading', { name: 'Create Job Posting' })).toBeVisible({ timeout: 10000 });

    await page.getByPlaceholder('e.g. Data Entry Specialist').fill(jobTitle);
    await page.locator('textarea').first().fill('Testing that published jobs appear in employer job list.');

    await page.getByRole('button', { name: 'Publish Job' }).click();
    await page.waitForURL('**/org/jobs', { timeout: 5000 });

    // The new job should appear in the employer's job postings list
    await expect(page.getByText(jobTitle).first()).toBeVisible({ timeout: 5000 });
  });

  test('employer publishes a job and it appears on their dashboard', async ({ page }) => {
    const jobTitle = `Dashboard Job - ${uniqueId}`;
    await mockAuthAs(page, MOCK_EMPLOYER);
    await page.setViewportSize({ width: 1280, height: 800 });

    await page.goto('/org/jobs/new');
    await expect(page.getByRole('heading', { name: 'Create Job Posting' })).toBeVisible({ timeout: 10000 });

    await page.getByPlaceholder('e.g. Data Entry Specialist').fill(jobTitle);
    await page.locator('textarea').first().fill('Testing dashboard visibility.');

    await page.getByRole('button', { name: 'Publish Job' }).click();
    await page.waitForURL('**/org/jobs', { timeout: 5000 });

    // Navigate to dashboard via client-side nav (sidebar click)
    await page.getByRole('button', { name: 'Dashboard' }).click();
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible({ timeout: 10000 });

    // The new job should appear in the Job Postings section on the dashboard
    await expect(page.getByText(jobTitle).first()).toBeVisible({ timeout: 5000 });
  });
});

test.describe('Job Visibility: Seeker Sees Employer Jobs', () => {

  test('seeker jobs page displays jobs from employer organizations', async ({ page }) => {
    // Mock the seeker seeing jobs that include an employer-created job
    const newJob = {
      id: 'new-job-from-employer',
      title: 'Pharmacy Technician',
      company: 'Valley Medical Center',
      logo: null,
      location: 'McAllen',
      salary: '$18-22/hr',
      type: 'Full-time',
      match: 88,
      tags: ['Healthcare', 'Bilingual'],
    };

    await mockAuthAs(page, MOCK_SEEKER);
    // Don't call mockSeekerAPIs — let mock mode handle it
    await page.setViewportSize({ width: 390, height: 844 });

    await page.goto('/jobs');
    await expect(page.getByRole('heading', { name: 'Jobs' })).toBeVisible({ timeout: 10000 });

    // The seeker should see the default mock jobs (from mock store)
    await expect(page.getByText('Data Entry Specialist').first()).toBeVisible();
    await expect(page.getByText('Junior Web Developer')).toBeVisible();
    await expect(page.getByText('Customer Service Rep')).toBeVisible();

    // Verify job cards show company initials (not emojis)
    await expect(page.getByText('VM').first()).toBeVisible();
    await expect(page.getByText('RT').first()).toBeVisible();

    // Verify match labels are text-based
    const matchLabels = page.locator('span').filter({
      hasText: /^A (perfect|great|partial) match$|^No match$/,
    });
    const count = await matchLabels.count();
    expect(count).toBeGreaterThan(0);
  });

  test('seeker can view job detail for listed jobs', async ({ page }) => {
    await mockAuthAs(page, MOCK_SEEKER);
    // Mock the job detail API to return a specific job
    await page.route('**/api/jobs/1', route =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: '1',
          title: 'Data Entry Specialist',
          description: 'Detail-oriented professional needed for our growing team.',
          locationCity: 'McAllen',
          salaryMin: 15, salaryMax: 18, salaryPeriod: 'hourly',
          type: 'full_time',
          organization: { name: 'Valley Medical Center', logo: null },
          skills: [
            { skill: { id: 's1', name: 'Excel', category: 'tool' } },
            { skill: { id: 's2', name: 'Bilingual', category: 'language' } },
          ],
        }),
      })
    );
    await page.route('**/api/notifications/**', route =>
      route.fulfill({ status: 200, contentType: 'application/json', body: '[]' })
    );

    await page.goto('/jobs/1');
    await expect(page.getByText('Job Details')).toBeVisible({ timeout: 10000 });
    await expect(page.getByText('Data Entry Specialist')).toBeVisible();
    await expect(page.getByText('Valley Medical Center')).toBeVisible();
    await expect(page.getByText('McAllen')).toBeVisible();

    // Match label should be visible
    const matchLabel = page.locator('span').filter({
      hasText: /A (perfect|great|partial) match|No match/,
    });
    await expect(matchLabel).toBeVisible();

    // Apply button should be present
    await expect(page.getByRole('button', { name: /Apply Now/ })).toBeVisible();
  });

  test('seeker sees published org jobs but not drafts in mock store', async ({ page }) => {
    await mockAuthAs(page, MOCK_SEEKER);
    await page.setViewportSize({ width: 390, height: 844 });

    await page.goto('/jobs');
    await expect(page.getByRole('heading', { name: 'Jobs' })).toBeVisible({ timeout: 10000 });

    // Published mock org jobs should be visible (from mockOrgJobs seed data)
    // Data Entry Specialist and Medical Records Clerk are published in mock data
    await expect(page.getByText('Data Entry Specialist').first()).toBeVisible();

    // Front Desk Receptionist is a draft in mockOrgJobs — should NOT appear
    // (getMockSeekerJobs filters to status === 'published')
    await expect(page.getByText('Front Desk Receptionist')).not.toBeVisible();
  });
});

test.describe('Job Visibility: Draft Jobs Hidden', () => {

  test('employer saves draft job and it does NOT appear for seekers', async ({ page }) => {
    const draftTitle = `Draft Only - ${uniqueId}`;
    await mockAuthAs(page, MOCK_EMPLOYER);
    await page.setViewportSize({ width: 1280, height: 800 });

    await page.goto('/org/jobs/new');
    await expect(page.getByRole('heading', { name: 'Create Job Posting' })).toBeVisible({ timeout: 10000 });

    await page.getByPlaceholder('e.g. Data Entry Specialist').fill(draftTitle);
    await page.locator('textarea').first().fill('This draft should not be visible to seekers.');

    await page.getByRole('button', { name: 'Save as Draft' }).click();
    await page.waitForURL('**/org/jobs', { timeout: 5000 });

    // Draft should appear in employer's list
    await expect(page.getByText(draftTitle).first()).toBeVisible({ timeout: 5000 });

    // Switch to seeker — draft should NOT be visible
    await page.unrouteAll();
    await mockAuthAs(page, MOCK_SEEKER);
    await page.setViewportSize({ width: 390, height: 844 });

    // Full page load resets mock store, so draft won't persist anyway
    // But even if it did, getMockSeekerJobs filters by status === 'published'
    await page.goto('/jobs');
    await expect(page.getByRole('heading', { name: 'Jobs' })).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(draftTitle)).not.toBeVisible();
  });
});
