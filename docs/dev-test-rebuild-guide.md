# Dev Test & Rebuild Guide

Quick-reference for setting up, rebuilding, and verifying each part of the project after code changes.

---

## 1. Local Environment Setup

```bash
# Install dependencies
pnpm install

# Ensure PostgreSQL is running (database: rgv_pathways)
# Verify with (adjust path if psql isn't on PATH):
/opt/homebrew/opt/postgresql@15/bin/psql -d rgv_pathways -c "SELECT 1;"

# Run migrations
pnpm db:migrate

# Seed the database
pnpm seed

# Install Playwright browsers (first time only)
npx playwright install chromium
```

Environment file: `.env`
```
DATABASE_URL="postgresql://jon@localhost:5432/rgv_pathways"
NEXT_PUBLIC_API_URL=http://192.168.1.72:3001
JWT_SECRET=rgv-pathways-local-dev-secret-change-in-production
```

---

## 2. Start Dev Servers

Two terminals needed:

```bash
# Terminal 1 — Express API (port 3001)
pnpm server

# Terminal 2 — Next.js dev (port 3000)
pnpm dev
```

Verify both are running:
- API: `curl http://localhost:3001/api/jobs` → should return JSON
- Frontend: open `http://localhost:3000` → should redirect to `/login`

---

## 3. Rebuild After Code Changes

### Frontend only (Next.js pages, components, lib)

Kill the `pnpm dev` process and restart it. Next.js hot-reloads most changes, but if you see stale behavior:

```bash
# Clear Next.js cache and restart
rm -rf .next
pnpm dev
```

### Server changes (server/*.ts)

Kill the `pnpm server` process and restart it:

```bash
pnpm server
```

### Prisma schema changes (prisma/schema.prisma)

```bash
pnpm db:migrate
pnpm seed          # re-seed if migration reset data
pnpm server        # restart server to pick up new client
```

### Full rebuild (static export)

```bash
pnpm build         # generic build (no platform flag)
pnpm build:web     # web portal build (NEXT_PUBLIC_PLATFORM=web)
pnpm build:mobile  # mobile build (NEXT_PUBLIC_PLATFORM=mobile)
```

Output goes to `/out`. Check for build errors in terminal output.

---

## 4. iOS / Capacitor Rebuild

```bash
# Build static export with mobile flag + sync to Xcode project
pnpm cap:sync

# Open in Xcode
pnpm cap:open:ios

# Or run directly on simulator
pnpm cap:run:ios
```

Capacitor config: `capacitor.config.ts`
- `webDir: 'out'` — points to the static export
- `server.allowNavigation` — includes the local API IP

---

## 5. Run Tests

### All E2E tests

```bash
# Playwright auto-starts a dev server on port 3002
# Express server must be running separately for integration tests
pnpm test
```

### Specific test suites

```bash
npx playwright test tests/login-flow.spec.ts
npx playwright test tests/multi-portal.spec.ts
npx playwright test tests/seeker-portal.spec.ts
npx playwright test tests/employer-portal.spec.ts
npx playwright test tests/trainer-portal.spec.ts
```

### Interactive test UI

```bash
pnpm test:ui
```

### Integration tests (requires live DB + Express server)

```bash
pnpm server   # ensure API is running
npx playwright test tests/integration-submissions.spec.ts
```

### Type checking (no build required)

```bash
pnpm type-check
```

### Linting

```bash
pnpm lint
```

---

## 6. Manual Verification Checklist

After rebuilding, walk through these flows in the browser.

### Seeker flow (mobile viewport)

1. Open `http://localhost:3000/login`
2. Portal selector shows 3 roles (User, Employer, Training Provider)
3. Select User → Continue with email → enter `seeker@gmail.com`
4. Enter the dev OTP shown on screen
5. Redirects to `/dashboard` with mobile layout (header + bottom nav)
6. Navigate to `/jobs`, `/events`, `/messages` — all load
7. Manually enter `/org/dashboard` in URL bar → redirects back to `/dashboard`

### Employer flow (desktop viewport)

1. Open `http://localhost:3000/login?portal=employer` (full-width browser)
2. Split-screen layout: teal branding left, login form right
3. Enter `employer@rgvpathways.org` → OTP → verify
4. Redirects to `/org/dashboard` with sidebar shell
5. Sidebar links: Dashboard, Job Postings, Applicants, Events, Organization, Messages, Analytics, Settings
6. Navigate to `/org/jobs/new` — job creation form loads
7. Manually enter `/dashboard` in URL bar → redirects to `/org/dashboard`

### Trainer flow (desktop viewport)

1. Open `http://localhost:3000/login?portal=trainer` (full-width browser)
2. Split-screen layout: green branding left, login form right
3. Enter `trainer@stc.edu` → OTP → verify
4. Redirects to `/trainer/dashboard` with sidebar shell
5. Navigate to `/trainer/programs` — programs list loads
6. Manually enter `/org/dashboard` in URL bar → redirects to `/trainer/dashboard`

### Org public landing

1. Open `http://localhost:3000/org` (unauthenticated)
2. Public landing page renders: header, hero, features, pricing, footer
3. "Sign In" and "Get Started" link to `/login?portal=employer`

---

## 7. Troubleshooting

| Problem | Fix |
|---------|-----|
| Port 3000 in use | `lsof -ti:3000 \| xargs kill -9` |
| Port 3001 in use | `lsof -ti:3001 \| xargs kill -9` |
| Port 3002 in use (tests) | `lsof -ti:3002 \| xargs kill -9` |
| Stale Next.js cache | `rm -rf .next` then restart `pnpm dev` |
| Prisma client out of sync | `pnpm db:migrate` then restart server |
| Lock file error | `rm -f .next/dev/lock` |
| Build fails on static export | Check for `useSearchParams` without `<Suspense>` wrapper |
| `psql` not found | Binary is at `/opt/homebrew/opt/postgresql@15/bin/psql`. Add to PATH: `export PATH="/opt/homebrew/opt/postgresql@15/bin:$PATH"` in `~/.zshrc` |
| Tests timing out | Ensure Express server is running for integration tests |
| Capacitor not finding `/out` | Run `pnpm build:mobile` before `cap sync ios` |