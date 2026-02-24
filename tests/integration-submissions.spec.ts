import { test, expect, Page, APIRequestContext } from '@playwright/test';

/**
 * Integration tests: form submissions save to the database through the server.
 *
 * Flow:
 * 1. Create a fresh test user via OTP auth (send-otp → verify-otp)
 * 2. Test career interests updates (preferences, current goal)
 * 3. Test job application submission
 * 4. Verify data persists by re-fetching from the API
 * 5. Clean up: delete the test user
 */

const API = 'http://localhost:3001';
const testEmail = `playwright-test-${Date.now()}@test.dev`;
let authToken = '';
let profileId = '';
let jobId = '';

// ── Helper: authenticate via OTP and get token ────────────────────

async function authenticateTestUser(request: APIRequestContext) {
  // Step 1: Send OTP
  const otpRes = await request.post(`${API}/api/auth/send-otp`, {
    data: { email: testEmail, firstName: 'Test', lastName: 'User', role: 'job_seeker' },
  });
  expect(otpRes.ok()).toBeTruthy();
  const otpData = await otpRes.json();
  expect(otpData.devCode).toBeTruthy();

  // Step 2: Verify OTP
  const verifyRes = await request.post(`${API}/api/auth/verify-otp`, {
    data: { email: testEmail, code: otpData.devCode },
  });
  expect(verifyRes.ok()).toBeTruthy();
  const verifyData = await verifyRes.json();
  expect(verifyData.token).toBeTruthy();
  expect(verifyData.profile.id).toBeTruthy();

  authToken = verifyData.token;
  profileId = verifyData.profile.id;
}

// ── Helper: authenticated API request ─────────────────────────────

function authHeaders() {
  return { Authorization: `Bearer ${authToken}`, 'Content-Type': 'application/json' };
}

// ── Helper: set auth cookie on a Playwright page ──────────────────

async function setAuthCookie(page: Page) {
  // Intercept auth/me to return our test user
  await page.route('**/api/auth/me', route =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        id: profileId,
        email: testEmail,
        firstName: 'Test',
        lastName: 'User',
        role: 'job_seeker',
        onboardingStatus: 'completed',
        profileCompletion: 0,
      }),
    })
  );
}

// ── Setup: create test user and fetch a job ID ────────────────────

test.describe.serial('Form Submissions & Database Persistence', () => {
  test.beforeAll(async ({ request }) => {
    await authenticateTestUser(request);

    // Get a real job ID from the database
    const jobsRes = await request.get(`${API}/api/jobs`);
    const jobs = await jobsRes.json();
    expect(jobs.length).toBeGreaterThan(0);
    jobId = jobs[0].id;
  });

  // ── Test 1: Update career interests (current goal + salary) ─────

  test('updates current goal and salary via API', async ({ request }) => {
    const res = await request.patch(`${API}/api/profiles/${profileId}/job-seeker`, {
      headers: authHeaders(),
      data: { currentGoal: 'Software Engineer', goalSalary: '$80k - $100k' },
    });
    expect(res.ok()).toBeTruthy();
    const body = await res.json();
    expect(body.currentGoal).toBe('Software Engineer');
    expect(body.goalSalary).toBe('$80k - $100k');

    // Verify it persisted by re-fetching the profile
    const profileRes = await request.get(`${API}/api/profiles/${profileId}`);
    const profile = await profileRes.json();
    expect(profile.jobSeekerProfile.currentGoal).toBe('Software Engineer');
    expect(profile.jobSeekerProfile.goalSalary).toBe('$80k - $100k');
  });

  // ── Test 2: Update preferences (roles, cities, industries, goals)

  test('updates career preferences via API', async ({ request }) => {
    const prefs = {
      roleInterests: ['Data Analyst', 'Product Manager'],
      preferredCities: ['McAllen', 'Austin'],
      industries: ['Technology', 'Finance'],
      goals: ['Higher Pay', 'Remote Work'],
    };

    const res = await request.put(`${API}/api/profiles/${profileId}/preferences`, {
      headers: authHeaders(),
      data: prefs,
    });
    expect(res.ok()).toBeTruthy();
    const body = await res.json();
    expect(body.roleInterests).toEqual(prefs.roleInterests);
    expect(body.preferredCities).toEqual(prefs.preferredCities);
    expect(body.industries).toEqual(prefs.industries);
    expect(body.goals).toEqual(prefs.goals);

    // Verify persistence
    const profileRes = await request.get(`${API}/api/profiles/${profileId}`);
    const profile = await profileRes.json();
    expect(profile.preferences.roleInterests).toEqual(prefs.roleInterests);
    expect(profile.preferences.preferredCities).toEqual(prefs.preferredCities);
  });

  // ── Test 3: Update preferences again (verify overwrite, not append)

  test('overwrites preferences on second update', async ({ request }) => {
    const newPrefs = {
      roleInterests: ['UX Designer'],
      preferredCities: ['Edinburg'],
      industries: ['Healthcare'],
      goals: ['Career Growth'],
    };

    const res = await request.put(`${API}/api/profiles/${profileId}/preferences`, {
      headers: authHeaders(),
      data: newPrefs,
    });
    expect(res.ok()).toBeTruthy();

    // Verify the old values are gone
    const profileRes = await request.get(`${API}/api/profiles/${profileId}`);
    const profile = await profileRes.json();
    expect(profile.preferences.roleInterests).toEqual(['UX Designer']);
    expect(profile.preferences.preferredCities).toEqual(['Edinburg']);
    expect(profile.preferences.industries).toEqual(['Healthcare']);
    expect(profile.preferences.goals).toEqual(['Career Growth']);
  });

  // ── Test 4: Submit a job application ────────────────────────────

  test('submits a job application that persists in the database', async ({ request }) => {
    const res = await request.post(`${API}/api/applications`, {
      headers: authHeaders(),
      data: {
        jobId,
        profileId,
        coverLetter: 'I am very interested in this position.',
      },
    });
    expect(res.ok()).toBeTruthy();
    const app = await res.json();
    expect(app.id).toBeTruthy();
    expect(app.jobId).toBe(jobId);
    expect(app.profileId).toBe(profileId);
    expect(app.status).toBe('submitted');

    // Verify it shows up in the user's applications list
    const appsRes = await request.get(`${API}/api/applications/profile/${profileId}`);
    const apps = await appsRes.json();
    expect(apps.length).toBe(1);
    expect(apps[0].jobId).toBe(jobId);
    expect(apps[0].coverLetter).toBe('I am very interested in this position.');
  });

  // ── Test 5: Duplicate application is rejected ───────────────────

  test('rejects duplicate job application (unique constraint)', async ({ request }) => {
    const res = await request.post(`${API}/api/applications`, {
      headers: authHeaders(),
      data: { jobId, profileId },
    });
    // Should fail due to @@unique([jobId, profileId])
    expect(res.ok()).toBeFalsy();
  });

  // ── Test 6: Update account settings (name, phone) ──────────────

  test('updates account settings that persist', async ({ request }) => {
    const res = await request.patch(`${API}/api/profiles/${profileId}`, {
      headers: authHeaders(),
      data: { firstName: 'Updated', lastName: 'Name', phone: '5551234567' },
    });
    expect(res.ok()).toBeTruthy();

    // Verify persistence
    const profileRes = await request.get(`${API}/api/profiles/${profileId}`);
    const profile = await profileRes.json();
    expect(profile.firstName).toBe('Updated');
    expect(profile.lastName).toBe('Name');
    expect(profile.phone).toBe('5551234567');
  });

  // ── Test 7: Auth guard — unauthenticated requests are rejected ──

  test('rejects profile update without auth token', async ({ request }) => {
    const res = await request.patch(`${API}/api/profiles/${profileId}`, {
      data: { firstName: 'Hacker' },
    });
    expect(res.status()).toBe(401);
  });

  // ── Test 8: Auth guard — wrong user is forbidden ────────────────

  test('rejects profile update for a different user', async ({ request }) => {
    const res = await request.patch(`${API}/api/profiles/some-other-id`, {
      headers: authHeaders(),
      data: { firstName: 'Hacker' },
    });
    expect(res.status()).toBe(403);
  });

  // ── Test 9: UI — Career interests form saves through the server ──

  test('career interests page saves preferences through the UI', async ({ page }) => {
    await setAuthCookie(page);

    // Intercept the profile fetch to return our test user's data
    await page.route(`**/api/profiles/${profileId}`, route => {
      if (route.request().method() === 'GET') {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            id: profileId,
            email: testEmail,
            firstName: 'Updated',
            lastName: 'Name',
            phone: '5551234567',
            avatar: null,
            role: 'job_seeker',
            onboardingStatus: 'completed',
            profileCompletion: 0,
            jobSeekerProfile: { currentGoal: 'Software Engineer', goalSalary: '$80k - $100k' },
            skills: [],
            experiences: [],
            education: [],
            certifications: [],
            preferences: {
              roleInterests: ['UX Designer'],
              preferredCities: ['Edinburg'],
              industries: ['Healthcare'],
              goals: ['Career Growth'],
            },
            notificationSettings: null,
          }),
        });
      }
      return route.continue();
    });

    // Let preferences PUT go through to the real server
    await page.route(`**/api/profiles/${profileId}/preferences`, route => {
      // Forward to real server with auth
      return route.continue({
        headers: { ...route.request().headers(), Authorization: `Bearer ${authToken}` },
      });
    });

    // Let job-seeker PATCH go through to the real server
    await page.route(`**/api/profiles/${profileId}/job-seeker`, route => {
      return route.continue({
        headers: { ...route.request().headers(), Authorization: `Bearer ${authToken}` },
      });
    });

    // Intercept pathway fetch
    await page.route('**/api/pathways/**', route =>
      route.fulfill({ status: 200, contentType: 'application/json', body: '[]' })
    );

    await page.goto('/career-interests');
    await page.waitForSelector('text=Career Interests', { timeout: 10000 });

    // Open the Industries section and change selections
    await page.getByText('Industries').click();
    await page.waitForSelector('button:has-text("Save")');

    // Deselect Healthcare, select Technology and Finance
    await page.getByRole('button', { name: 'Healthcare' }).click();
    await page.getByRole('button', { name: 'Technology' }).click();
    await page.getByRole('button', { name: 'Finance' }).click();

    // Click Save
    await page.getByRole('button', { name: 'Save' }).click();

    // Wait for save to complete (saved toast or section closes)
    await page.waitForTimeout(1000);

    // Verify the data was saved to the database via API
    const res = await page.request.get(`${API}/api/profiles/${profileId}`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const profile = await res.json();
    expect(profile.preferences.industries).toEqual(expect.arrayContaining(['Technology', 'Finance']));
    expect(profile.preferences.industries).not.toContain('Healthcare');
  });

  // ── Test 10: UI — Current goal form saves through the server ────

  test('career interests page saves current goal through the UI', async ({ page }) => {
    await setAuthCookie(page);

    await page.route(`**/api/profiles/${profileId}`, route => {
      if (route.request().method() === 'GET') {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            id: profileId,
            email: testEmail,
            firstName: 'Updated',
            lastName: 'Name',
            jobSeekerProfile: { currentGoal: 'Software Engineer', goalSalary: '$80k - $100k' },
            skills: [],
            experiences: [],
            education: [],
            certifications: [],
            preferences: { roleInterests: [], preferredCities: [], industries: [], goals: [] },
            notificationSettings: null,
          }),
        });
      }
      return route.continue();
    });

    await page.route(`**/api/profiles/${profileId}/job-seeker`, route => {
      return route.continue({
        headers: { ...route.request().headers(), Authorization: `Bearer ${authToken}` },
      });
    });

    await page.route('**/api/pathways/**', route =>
      route.fulfill({ status: 200, contentType: 'application/json', body: '[]' })
    );

    await page.goto('/career-interests');
    await page.waitForSelector('text=Career Interests', { timeout: 10000 });

    // Open Current Goal section
    await page.getByText('Current Goal').click();

    // Clear and type new values
    const roleInput = page.getByPlaceholder('e.g. Data Analyst');
    await roleInput.fill('DevOps Engineer');

    const salaryInput = page.getByPlaceholder('e.g. $45k - $60k');
    await salaryInput.fill('$120k - $150k');

    await page.getByRole('button', { name: 'Save' }).click();
    await page.waitForTimeout(1000);

    // Verify via API
    const res = await page.request.get(`${API}/api/profiles/${profileId}`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const profile = await res.json();
    expect(profile.jobSeekerProfile.currentGoal).toBe('DevOps Engineer');
    expect(profile.jobSeekerProfile.goalSalary).toBe('$120k - $150k');
  });

  // ── Cleanup: delete the test user ───────────────────────────────

  test.afterAll(async ({ request }) => {
    if (profileId && authToken) {
      await request.delete(`${API}/api/profiles/${profileId}`, {
        headers: authHeaders(),
      });
    }
  });
});
