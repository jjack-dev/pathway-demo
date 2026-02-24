/**
 * Shared test helpers for Playwright tests.
 * Provides mock user setup for seeker, employer, and trainer roles.
 */
import { Page } from '@playwright/test';

// ── Mock Users ────────────────────────────────────────────────────

export const MOCK_SEEKER = {
  id: 'mock-user-1',
  email: 'seeker@gmail.com',
  firstName: 'Maria',
  lastName: 'Gonzalez',
  role: 'job_seeker',
  onboardingStatus: 'completed',
  profileCompletion: 75,
};

export const MOCK_EMPLOYER = {
  id: 'mock-employer-1',
  email: 'employer@rgvpathways.org',
  firstName: 'Carlos',
  lastName: 'Rivera',
  role: 'employer',
  onboardingStatus: 'completed',
  profileCompletion: 100,
  memberships: [
    {
      orgId: 'org-1',
      role: 'owner',
      organization: {
        id: 'org-1',
        name: 'Valley Medical Center',
        slug: 'valley-medical-center',
        logo: null,
        orgTypes: ['employer'],
      },
    },
  ],
};

export const MOCK_TRAINER = {
  id: 'mock-trainer-1',
  email: 'trainer@stc.edu',
  firstName: 'Dr. Patricia',
  lastName: 'Salinas',
  role: 'training_provider',
  onboardingStatus: 'completed',
  profileCompletion: 100,
  memberships: [
    {
      orgId: 'org-4',
      role: 'owner',
      organization: {
        id: 'org-4',
        name: 'South Texas College',
        slug: 'south-texas-college',
        logo: null,
        orgTypes: ['training_provider', 'event_facilitator'],
      },
    },
  ],
};

// ── Auth Mock Setup ───────────────────────────────────────────────

export async function mockAuthAs(page: Page, user: typeof MOCK_SEEKER | typeof MOCK_EMPLOYER | typeof MOCK_TRAINER) {
  await page.route('**/api/auth/me', route =>
    route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(user) })
  );
}

export async function mockAuthUnauthenticated(page: Page) {
  await page.route('**/api/auth/me', route =>
    route.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ error: 'Not authenticated' }) })
  );
}

// ── Common API Mocks ──────────────────────────────────────────────

export async function mockSeekerAPIs(page: Page) {
  await page.route('**/api/pathways/**', route =>
    route.fulfill({ status: 200, contentType: 'application/json', body: '[]' })
  );
  await page.route('**/api/jobs', route =>
    route.fulfill({ status: 200, contentType: 'application/json', body: '[]' })
  );
  await page.route('**/api/events', route =>
    route.fulfill({ status: 200, contentType: 'application/json', body: '[]' })
  );
  await page.route('**/api/profiles/**', route =>
    route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({}) })
  );
}

// ── Emoji Detection ───────────────────────────────────────────────

/** Regex that matches common emoji ranges */
export const EMOJI_REGEX = /[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F1E0}-\u{1F1FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{FE00}-\u{FE0F}\u{1F900}-\u{1F9FF}\u{1FA00}-\u{1FA6F}\u{1FA70}-\u{1FAFF}\u{200D}\u{20E3}\u{FE0F}]/gu;
