# Deployment Architecture — Pending Actions

Reference: `docs/deployment-architecture-strategy.md`

---

## Implementation Status

### Completed (P0 / P1 / P2)

| Task | File(s) | Status |
|------|---------|--------|
| `lib/platform.ts` — Capacitor detection utility | `lib/platform.ts` | ✅ Done |
| Login page — hide portal selector on native, default to seeker | `app/(auth)/login/page.tsx` | ✅ Done |
| Login page — hide "Choose a different role" on native | `app/(auth)/login/page.tsx` | ✅ Done |
| Onboarding — filter roles to User on native | `app/onboarding/page.tsx` | ✅ Done |
| AuthGuard — block `/org/*` and `/trainer/*` on native | `components/providers/AuthGuard.tsx` | ✅ Done |
| `X-Platform` header on all API calls | `lib/auth.tsx` | ✅ Done |
| Server — enforce `job_seeker` role for mobile signups | `server/auth.ts` | ✅ Done |
| `build:mobile` / `build:web` scripts | `package.json` | ✅ Done |
| `cap:sync` updated to use `build:mobile` | `package.json` | ✅ Done |

### Not Started (P2 — E2E Tests)

| Task | Notes |
|------|-------|
| Platform-specific E2E tests | Existing tests in `tests/` cover role routing, login flow, and cross-portal access. Missing: tests that mock `Capacitor.isNativePlatform()` to verify native-specific behavior (hidden portal selector, filtered onboarding roles, mobile route blocking). Playwright runs in a browser where Capacitor returns `false`, so these tests would need to mock the `isNativeApp()` function or inject `window.Capacitor` to simulate the native context. |

### Not Started (P3 — Skipped per instructions)

| Task | Notes |
|------|-------|
| Web hosting at `portal.rgvpathways.com` | Vercel deployment for static export. Needs `vercel.json` with SPA rewrites, env vars (`NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_PLATFORM=web`), and custom domain config. |
| CI/CD for dual deployment | GitHub Actions workflow: push to `main` triggers Vercel web deploy; iOS builds remain manual via `pnpm cap:sync` → Xcode → TestFlight. |
| `.env.mobile` / `.env.web` files | Section 5.1 defines separate env files for each build target. Not yet created — currently using single `.env` for local dev. |

---

## Current Behavior Assessment

### What's working correctly

1. `localhost:3000/` → redirects to `/login` for unauthenticated users (via `app/page.tsx` RootPage)
2. `/login` shows the 3-role portal selector (User, Employer, Training Provider) — this is correct in browser since `Capacitor.isNativePlatform()` returns `false` outside the iOS shell
3. `/login?portal=employer` skips the selector and shows the desktop split-screen layout on wide viewports
4. `/login?portal=trainer` shows the green-branded trainer split-screen
5. `/org` renders the public employer landing page (no auth required)
6. Authenticated users are redirected from `/` to their portal home based on role
7. Cross-portal access is blocked by AuthGuard (seeker can't reach `/org/dashboard`, etc.)
8. All API calls include `X-Platform: mobile|web` header
9. Server enforces `job_seeker` role when `X-Platform: mobile` on new account creation

### What only activates inside Capacitor (iOS)

These changes are implemented but invisible in browser testing — they only take effect when `Capacitor.isNativePlatform()` returns `true`:

- Login page: portal selector hidden, `portalCtx` defaults to `'seeker'`
- Login page: "Choose a different role" button hidden
- Onboarding: only User role card shown
- AuthGuard: `/org/*` and `/trainer/*` routes blocked, redirect to `/dashboard`

### Known gap: `X-Platform` header not sent from `lib/api.ts`

The `X-Platform` header was added to `lib/auth.tsx`'s `apiFetch` function, which handles auth endpoints (`/api/auth/*`). However, `lib/api.ts` (seeker API client) and `lib/api-org.ts` (org API client) have their own fetch wrappers that do not include this header. This is acceptable for the current scope since the header is only checked during account creation in `server/auth.ts verifyOtp`, which is called through the auth client. If server-side platform checks are needed on other endpoints later, the header should be added to those clients too.

---

## Vercel Deployment Plan (MVP)

### What Vercel hosts

The static export (`/out`) for the desktop web portal — employer and trainer portals accessed via browser. The iOS app is distributed separately via Capacitor → Xcode → TestFlight.

### Setup steps

1. Connect the GitHub repo to Vercel
2. Framework preset: Next.js
3. Build settings:
   - Build command: `pnpm build:web`
   - Output directory: `out`
   - Install command: `pnpm install`
4. Environment variables:
   - `NEXT_PUBLIC_API_URL` = `https://api.rgvpathways.com` (or staging API URL)
   - `NEXT_PUBLIC_PLATFORM` = `web`
5. Add `vercel.json` for SPA routing (static export needs catch-all rewrite):

```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

6. Custom domain: `portal.rgvpathways.com` → Vercel project

### What Vercel does NOT host

- Express API server (`server/index.ts`) — needs a Node.js runtime (Railway, Render, Fly.io, or a VPS)
- PostgreSQL database — Supabase or equivalent managed Postgres
- iOS app — Apple App Store / TestFlight

### Deployment flow

```
Push to main
  ├── Vercel auto-deploys web portal (static)
  │   └── portal.rgvpathways.com
  │
  └── iOS (manual):
      pnpm cap:sync → Xcode → Archive → TestFlight
```

### API server hosting (separate from Vercel)

The Express server needs a persistent Node.js host. Options:
- Railway: `railway up` with `pnpm server` start command
- Render: Web service pointing to `server/index.ts`
- Fly.io: Dockerfile-based deployment
- VPS: PM2 or systemd managing `tsx server/index.ts`

Domain: `api.rgvpathways.com` pointing to whichever host runs the Express server.

### Environment separation

| Environment | Frontend | API | Database |
|-------------|----------|-----|----------|
| Local dev | `localhost:3000` | `localhost:3001` | `localhost:5432/rgv_pathways` |
| Staging | `staging.rgvpathways.com` (Vercel preview) | `api-staging.rgvpathways.com` | Staging Postgres |
| Production | `portal.rgvpathways.com` (Vercel) | `api.rgvpathways.com` | Production Postgres |
| iOS app | Capacitor shell | `api.rgvpathways.com` | Production Postgres |
