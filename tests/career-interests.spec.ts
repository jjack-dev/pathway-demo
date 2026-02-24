import { test, expect, Page } from '@playwright/test';

// Mock user to bypass AuthGuard redirect
const mockUser = {
  id: 'mock-user-1',
  email: 'seeker@gmail.com',
  firstName: 'Maria',
  lastName: 'Gonzalez',
  role: 'job_seeker',
  onboardingStatus: 'completed',
  profileCompletion: 75,
};

async function setupAuthMock(page: Page) {
  // Intercept auth/me to return a mock user so AuthGuard doesn't redirect
  await page.route('**/api/auth/me', route =>
    route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(mockUser) })
  );
  // Intercept profile fetch (career-interests page calls fetchFullProfile)
  await page.route('**/api/profiles/mock-user-1', route =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        id: 'mock-user-1',
        email: 'seeker@gmail.com',
        firstName: 'Maria',
        lastName: 'Gonzalez',
        phone: '(956) 555-0123',
        avatar: null,
        role: 'job_seeker',
        onboardingStatus: 'completed',
        profileCompletion: 75,
        jobSeekerProfile: {
          headline: 'Student at UTRGV',
          bio: '',
          locationCity: 'Edinburg',
          locationState: 'TX',
          currentGoal: 'Data Analyst',
          goalSalary: '$45k - $60k',
        },
        skills: [],
        experiences: [],
        education: [],
        certifications: [],
        preferences: {
          preferredCities: ['McAllen', 'Edinburg', 'Mission'],
          industries: ['Technology', 'Healthcare'],
          goals: ['Higher Pay', 'Career Growth'],
          roleInterests: ['Data Analyst', 'Business Analyst'],
        },
        notificationSettings: null,
      }),
    })
  );
  // Intercept pathway fetch — return mock pathway data
  await page.route('**/api/pathways/user/mock-user-1', route =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([{
        id: 'pw-1',
        template: { title: 'Data Analyst Track', targetSalary: '$35/hr', steps: [] },
        stepProgress: [
          { stepTitle: 'Foundation', status: 'completed', completed: true, orderIndex: 0, stepSubtitle: '' },
          { stepTitle: 'Core Skills', status: 'completed', completed: true, orderIndex: 1, stepSubtitle: '' },
          { stepTitle: 'Entry Level', status: 'current', completed: false, orderIndex: 2, stepSubtitle: 'Data Entry Clerk — $15/hr' },
          { stepTitle: 'Advanced Skills', status: 'upcoming', completed: false, orderIndex: 3, stepSubtitle: '' },
          { stepTitle: 'Career Goal', status: 'goal', completed: false, orderIndex: 4, stepSubtitle: '' },
        ],
      }]),
    })
  );
}

test.describe('Career Interests Page', () => {
  test.beforeEach(async ({ page }) => {
    await setupAuthMock(page);
    await page.goto('/career-interests');
    // Wait for the page to hydrate past the loading spinner
    await page.waitForSelector('text=Career Interests', { timeout: 10000 });
  });

  test('renders the page header', async ({ page }) => {
    await expect(page.getByText('Career Interests')).toBeVisible();
  });

  test('shows pathway card with progress (mock data has a pathway)', async ({ page }) => {
    // In mock mode, mockPathway is used directly — it has "Data Analyst Track"
    // So the pathway card should show, not the Build CTA
    await expect(page.getByText('Your Pathway')).toBeVisible();
    await expect(page.getByText('% complete')).toBeVisible();
    // Continue button should be a button (not a link), opening the drawer
    const continueBtn = page.getByRole('button', { name: /Continue/i });
    await expect(continueBtn).toBeVisible();
  });

  test('Continue button opens pathway drawer from bottom', async ({ page }) => {
    await page.getByRole('button', { name: /Continue/i }).click();
    // Drawer should show pathway title and steps
    await expect(page.getByText('Data Analyst Track')).toBeVisible();
    // Should show step titles from mockPathway
    await expect(page.getByText('Foundation')).toBeVisible();
    await expect(page.getByText('Core Skills')).toBeVisible();
    await expect(page.getByRole('button', { name: /Entry Level/i })).toBeVisible();
    // Should show close button
    await expect(page.getByLabel('Close pathway')).toBeVisible();
  });

  test('clicking backdrop dismisses pathway drawer', async ({ page }) => {
    await page.getByRole('button', { name: /Continue/i }).click();
    await expect(page.getByText('Data Analyst Track')).toBeVisible();
    // Click the backdrop (top-left corner, above the drawer)
    await page.mouse.click(10, 10);
    // Drawer should close
    await expect(page.getByText('Data Analyst Track')).not.toBeVisible({ timeout: 2000 });
  });

  test('shows all preference section cards', async ({ page }) => {
    await expect(page.getByText('Current Goal')).toBeVisible();
    await expect(page.getByText("Roles I'm Interested In")).toBeVisible();
    await expect(page.getByText('Preferred Locations')).toBeVisible();
    await expect(page.getByText('Industries')).toBeVisible();
    await expect(page.getByText('What Matters to Me')).toBeVisible();
  });

  test('current goal section shows goal and salary from API', async ({ page }) => {
    await expect(page.getByText('Data Analyst', { exact: false }).first()).toBeVisible();
    await expect(page.getByText('$45k - $60k')).toBeVisible();
  });

  test('displays current preferences as chips', async ({ page }) => {
    // roleInterests
    await expect(page.getByText('Data Analyst').first()).toBeVisible();
    await expect(page.getByText('Business Analyst')).toBeVisible();
    // preferredCities
    await expect(page.getByText('McAllen').first()).toBeVisible();
    await expect(page.getByText('Edinburg').first()).toBeVisible();
    // industries
    await expect(page.getByText('Technology').first()).toBeVisible();
    await expect(page.getByText('Healthcare').first()).toBeVisible();
    // goals
    await expect(page.getByText('Higher Pay').first()).toBeVisible();
    await expect(page.getByText('Career Growth').first()).toBeVisible();
  });

  test('tapping Roles section opens edit form with suggested chips', async ({ page }) => {
    await page.getByText("Roles I'm Interested In").click();
    // Should show suggested chips
    await expect(page.getByRole('button', { name: 'Web Developer' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Nurse' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'IT Support' })).toBeVisible();
    // Save and Cancel buttons
    await expect(page.getByRole('button', { name: 'Save' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Cancel' })).toBeVisible();
    // Custom input
    await expect(page.getByPlaceholder('Add custom...')).toBeVisible();
  });

  test('tapping Cancel closes the edit form', async ({ page }) => {
    await page.getByText("Roles I'm Interested In").click();
    await expect(page.getByRole('button', { name: 'Save' })).toBeVisible();
    await page.getByRole('button', { name: 'Cancel' }).click();
    await expect(page.getByRole('button', { name: 'Save' })).not.toBeVisible();
  });

  test('tapping Current Goal opens goal edit form with inputs', async ({ page }) => {
    await page.getByText('Current Goal').click();
    await expect(page.getByPlaceholder('e.g. Data Analyst')).toBeVisible();
    await expect(page.getByPlaceholder('e.g. $45k - $60k')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Save' })).toBeVisible();
  });

  test('chip toggle works - can select and deselect', async ({ page }) => {
    await page.getByText('Industries').click();
    // Click Finance to select it
    const financeChip = page.getByRole('button', { name: 'Finance' });
    await financeChip.click();
    // Click Technology to deselect it
    const techChip = page.getByRole('button', { name: 'Technology' });
    await techChip.click();
    // Cancel
    await page.getByRole('button', { name: 'Cancel' }).click();
  });

  test('bottom navigation is present', async ({ page }) => {
    await expect(page.getByText('Feed')).toBeVisible();
    await expect(page.getByText('Jobs')).toBeVisible();
    await expect(page.getByText('Search')).toBeVisible();
    await expect(page.getByText('Events')).toBeVisible();
    await expect(page.getByText('Inbox')).toBeVisible();
  });
});
