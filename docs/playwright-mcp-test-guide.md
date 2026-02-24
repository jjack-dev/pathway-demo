# Playwright MCP UI Test Guide

Manual UI testing guide using the Playwright MCP tools in Kiro. Each section walks through a flow you can execute step-by-step using the Playwright browser tools.

---

## Prerequisites

Before running these tests, ensure both servers are running:

```bash
# Terminal 1 — Express API
pnpm server

# Terminal 2 — Next.js dev
pnpm dev
```

Verify: `curl http://localhost:3001/api/health` returns `{"status":"ok"}`

---

## Test 1: Seeker Login (Web Desktop)

Tests that the web login renders a desktop card layout for seekers, not a mobile layout.

**Steps:**

1. Navigate to `http://localhost:3000/login` (viewport 1280x800)
2. Screenshot: Verify portal selector shows 3 roles (User, Employer, Training Provider)
3. Click "User"
4. Screenshot: Verify centered card layout with white card on gradient background (not mobile full-screen)
5. Click "Continue with email"
6. Fill email: `seeker@gmail.com`
7. Click "Send verification code"
8. Screenshot: Verify dev OTP code is displayed
9. Copy the OTP code, fill it in the input
10. Click "Verify & Continue"
11. Verify redirect to `/dashboard`
12. Screenshot: Verify desktop SeekerWebShell layout (top nav bar with Feed, Jobs, Search, Events, Messages)

**Expected:** Desktop seeker sees a centered card login, then a top-nav web shell after login. No mobile bottom navigation or mobile header visible at 1280px width.

---

## Test 2: Seeker Login (Mobile Viewport)

Tests that mobile viewport shows the original mobile layout.

**Steps:**

1. Navigate to `http://localhost:3000/login` (viewport 390x844 — iPhone 14)
2. Screenshot: Verify gradient background with portal selector
3. Click "User"
4. Click "Continue with email"
5. Fill email: `seeker@gmail.com`
6. Click "Send verification code"
7. Fill OTP code shown on screen
8. Click "Verify & Continue"
9. Verify redirect to `/dashboard`
10. Screenshot: Verify mobile layout with Header ("Feed") and bottom navigation bar

**Expected:** Mobile seeker sees gradient login, then mobile shell with Header + BottomNavigation.

---

## Test 3: Seeker Job Detail Navigation (BUG VERIFICATION)

Tests that clicking a job card navigates to the job detail page. This was the reported bug where button selections animated without a page transition.

**Steps:**

1. Navigate to `http://localhost:3000/login` (viewport 390x844)
2. Login as seeker (email: `seeker@gmail.com`, complete OTP flow)
3. Verify on `/dashboard`
4. Screenshot: Verify "Recommended For You" section with job cards
5. Click on a job card
6. Verify URL changes to `/jobs/{uuid}` (not staying on `/dashboard`)
7. Screenshot: Verify job detail page renders with:
   - "Job Details" header
   - Job title
   - Company name
   - Location, salary, type info
   - "Apply Now" button at bottom
8. Click browser back
9. Verify return to `/dashboard`

**Expected:** Clicking a job card navigates to `/jobs/{id}` and renders the full job detail page. No stuck animations or missing page transitions.

---

## Test 4: Seeker Jobs List → Job Detail

**Steps:**

1. Login as seeker (reuse session or re-login)
2. Navigate to `/jobs` (via bottom nav or direct URL)
3. Screenshot: Verify jobs list with filter pills and job cards
4. Verify "Showing N opportunities" text
5. Click on any job card
6. Verify navigation to `/jobs/{id}`
7. Screenshot: Verify job detail page content
8. Verify "Apply Now" button is visible
9. Click "Apply Now"
10. Screenshot: Verify "Application Submitted!" confirmation screen

**Expected:** Full navigation flow from jobs list to detail to application works without stuck states.

---

## Test 5: Employer Login (Desktop Split Layout)

**Steps:**

1. Navigate to `http://localhost:3000/login?portal=employer` (viewport 1280x800)
2. Screenshot: Verify split-screen layout — teal branding panel left, login form right
3. Click "Continue with email"
4. Fill email: `employer@rgvpathways.org`
5. Click "Send verification code"
6. Fill OTP
7. Click "Verify & Continue"
8. Verify redirect to `/org/dashboard`
9. Screenshot: Verify employer dashboard with sidebar (Dashboard, Job Postings, Applicants, Events, etc.)

**Expected:** Employer sees split-screen login, then sidebar-based dashboard.

---

## Test 6: Employer Job Creation → Seeker Visibility

Tests that jobs created by employers appear for seekers.

**Steps:**

1. Login as employer (viewport 1280x800)
2. Navigate to `/org/jobs/new`
3. Screenshot: Verify "Create Job Posting" form
4. Fill job title: `Test Job - Playwright`
5. Fill description in textarea
6. Click "Publish Job"
7. Verify redirect to `/org/jobs`
8. Screenshot: Verify new job appears in employer's job list
9. Logout or open new browser context
10. Login as seeker (viewport 390x844)
11. Navigate to `/jobs`
12. Screenshot: Verify the published job appears in seeker's job list
13. Click the job → verify detail page loads

**Expected:** Published jobs are visible to seekers. Draft jobs are not.

---

## Test 7: Trainer Login (Desktop Split Layout)

**Steps:**

1. Navigate to `http://localhost:3000/login?portal=trainer` (viewport 1280x800)
2. Screenshot: Verify split-screen layout — green branding panel left, login form right
3. Click "Continue with email"
4. Fill email: `trainer@stc.edu`
5. Click "Send verification code"
6. Fill OTP
7. Click "Verify & Continue"
8. Verify redirect to `/trainer/dashboard`
9. Screenshot: Verify trainer dashboard with sidebar

**Expected:** Trainer sees green-themed split-screen login, then trainer sidebar dashboard.

---

## Test 8: Web URL Paths (MINOR ISSUE VERIFICATION)

Verifies that web browser navigation uses clean paths, not mobile-format paths.

**Steps:**

1. Login as seeker on desktop (viewport 1280x800)
2. Navigate to `/dashboard`
3. Verify URL bar shows `localhost:3000/dashboard` (no `.html` extension)
4. Click "Jobs" in top nav
5. Verify URL is `/jobs` (not `/jobs.html`)
6. Click a job card
7. Verify URL is `/jobs/{id}` (not `/job-detail.html?id=xxx` or `/job-detail?id=xxx`)
8. Click "Events" in top nav
9. Verify URL is `/events`
10. Click "Messages" in top nav
11. Verify URL is `/messages`

**Expected:** All navigation uses clean Next.js paths without `.html` extensions.

---

## Test 9: Server Logging Verification

Verifies that the Express server produces verbose logs.

**Steps:**

1. Start the Express server: `pnpm server`
2. Verify console output shows: `[INFO] [Server] API server running on http://localhost:3001`
3. Make a request: `curl http://localhost:3001/api/jobs`
4. Verify console shows request log: `[INFO] [HTTP] GET /api/jobs 200 Xms`
5. Check log file exists: `cat logs/server.log`
6. Verify log file contains the same entries
7. Make an auth request: `curl http://localhost:3001/api/auth/me`
8. Verify console shows: `[WARN] [HTTP] GET /api/auth/me 401 Xms` (unauthenticated)

**Expected:** All requests logged to both console and `logs/server.log` with timestamp, level, method, path, status code, and duration.

---

## Test 10: Mobile Route Guard

Verifies that mobile users cannot access employer/trainer portals.

**Steps:**

1. Login as seeker on mobile viewport (390x844)
2. Manually navigate to `/org/dashboard`
3. Verify redirect back to `/dashboard`
4. Manually navigate to `/trainer/dashboard`
5. Verify redirect back to `/dashboard`

**Expected:** Mobile seeker is blocked from org/trainer routes by AuthGuard.

---

## Playwright MCP Quick Reference

| Action | MCP Tool |
|--------|----------|
| Open page | `playwright_navigate` with url |
| Take screenshot | `playwright_screenshot` with name |
| Click element | `playwright_click` with CSS selector |
| Fill input | `playwright_fill` with selector + value |
| Get page text | `playwright_get_visible_text` |
| Get page HTML | `playwright_get_visible_html` |
| Check console | `playwright_console_logs` |
| Run JS | `playwright_evaluate` with script |
| Resize viewport | `playwright_resize` with width/height |
| Press key | `playwright_press_key` with key name |
| Go back | `playwright_go_back` |

### Viewport Presets

- Mobile (iPhone 14): `width: 390, height: 844`
- Desktop: `width: 1280, height: 800`
- Tablet (iPad): `width: 820, height: 1180`

### Test Account Credentials

| Role | Email | Portal URL |
|------|-------|------------|
| User | `seeker@gmail.com` | `/login` |
| Employer | `employer@rgvpathways.org` | `/login?portal=employer` |
| Trainer | `trainer@stc.edu` | `/login?portal=trainer` |

OTP codes are displayed on screen in dev mode — no real email/SMS needed.
