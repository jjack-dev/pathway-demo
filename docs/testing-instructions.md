# RGV Pathways — Test Instructions

## Quick Start

```bash
# Run all tests (starts dev server automatically)
pnpm test

# Run tests with Playwright UI (interactive debugging)
pnpm test:ui

# Run a specific test file
npx playwright test tests/employer-portal.spec.ts

# Run tests matching a grep pattern
npx playwright test --grep "Seeker Dashboard"
```

## Prerequisites

- Node.js >= 22
- pnpm installed
- Playwright browsers installed: `npx playwright install chromium`

## How Tests Work

Tests run against a Next.js dev server on port 3002. Playwright auto-starts this server via the `webServer` config in `playwright.config.ts`. If a server is already running on 3002, it reuses it (`reuseExistingServer: true`).

All tests use Playwright route interception to mock the `/api/auth/me` endpoint, simulating authenticated sessions for seeker, employer, and trainer roles. The app fetches real data from the Express API + PostgreSQL database. Ensure the database is seeded (`pnpm seed`) and the Express server is running (`pnpm server`) for full test coverage.

## Test Suites

| File | Coverage | Tests |
|------|----------|-------|
| `tests/multi-portal.spec.ts` | Role-based routing, portal redirects | 6 |
| `tests/employer-portal.spec.ts` | Employer dashboard, job CRUD, events, org settings | 16 |
| `tests/seeker-portal.spec.ts` | Seeker dashboard, jobs, job detail, match labels | 16 |
| `tests/trainer-portal.spec.ts` | Trainer dashboard, programs, ratings, org | 10 |
| `tests/login-flow.spec.ts` | Login page, role selection, desktop layout | 8 |
| `tests/no-emojis.spec.ts` | Verifies no emoji characters in rendered pages | 7 |
| `tests/career-interests.spec.ts` | Career interests page UI | 26 |
| `tests/integration-submissions.spec.ts` | Form submissions (requires live DB) | 2 |

## CI/CD Integration

### GitHub Actions Example

```yaml
name: E2E Tests
on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: pnpm/action-setup@v4
        with:
          version: 9

      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: pnpm

      - run: pnpm install --frozen-lockfile

      - run: npx playwright install --with-deps chromium

      - name: Run Playwright tests
        run: npx playwright test --ignore-pattern="integration-submissions"

      - uses: actions/upload-artifact@v4
        if: failure()
        with:
          name: playwright-report
          path: test-results/
          retention-days: 7
```

### Key CI Notes

- Use `--ignore-pattern="integration-submissions"` to skip the integration test that requires a live database and Express server.
- Playwright auto-starts the dev server. No need to run `pnpm dev` separately.
- The default timeout is 30s per test. Increase via `playwright.config.ts` if CI runners are slow.
- Screenshots are captured on failure and saved to `test-results/`.

### Running Integration Tests (requires DB)

The `integration-submissions.spec.ts` file tests real form submissions against the Express API + PostgreSQL. To run it:

```bash
# Ensure the Express server is running
pnpm server

# Ensure the database is seeded
pnpm seed

# Run only integration tests
npx playwright test tests/integration-submissions.spec.ts
```

## Adding New Tests

1. Create a new `.spec.ts` file in `tests/`
2. Import helpers from `tests/helpers.ts` for auth mocking
3. Use `mockAuthAs(page, MOCK_SEEKER)` (or `MOCK_EMPLOYER` / `MOCK_TRAINER`) in `beforeEach`
4. Use `mockSeekerAPIs(page)` for seeker pages that call backend APIs
5. For pages that fetch specific API data, add `page.route()` mocks in the test's `beforeEach`

## Troubleshooting

- Port 3002 in use: `lsof -ti:3002 | xargs kill -9`
- Lock file issues: `rm -f .next/dev/lock`
- Stale cache: `rm -rf .next` then re-run
- Prisma UUID errors in test output: These are server-side log noise from mock user IDs hitting the real API. Tests that mock API routes won't be affected.
