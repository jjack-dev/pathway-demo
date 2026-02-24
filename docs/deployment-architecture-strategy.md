# RGV Pathways — Deployment Architecture & Platform Strategy

## Document Purpose

This document defines how the RGV Pathways monorepo serves three distinct user audiences across two deployment targets, the code changes required to enforce platform-appropriate access, and the developer workflow for testing each distribution.

---

## 1. Current State Analysis

### 1.1 Monorepo Structure

```
rgv-pathways-nextjs/
├── app/                    # Next.js App Router pages
│   ├── (auth)/             # Shared auth (login, signup)
│   ├── dashboard/          # Seeker dashboard
│   ├── jobs/, events/, ... # Seeker pages (mobile-first)
│   ├── org/                # Employer portal (desktop sidebar shell)
│   │   ├── page.tsx        # PUBLIC landing page (no auth required)
│   │   ├── dashboard/      # Employer dashboard
│   │   ├── jobs/           # Job CRUD
│   │   ├── applicants/     # Applicant management
│   │   └── layout.tsx      # DesktopShell + OrgProvider + role guard
│   ├── trainer/            # Trainer portal (desktop sidebar shell)
│   │   ├── dashboard/      # Trainer dashboard
│   │   ├── programs/       # Training program CRUD
│   │   └── layout.tsx      # DesktopShell + OrgProvider + role guard
│   ├── layout.tsx          # Root: ThemeProvider → AuthWrapper → AuthGuard
│   └── page.tsx            # Role-based redirect (/ → portal home)
├── server/                 # Express API (port 3001)
│   ├── index.ts            # Routes, CRUD endpoints
│   ├── auth.ts             # JWT + OTP auth, role in payload
│   └── db.ts               # Prisma client
├── lib/
│   ├── auth.tsx            # AuthProvider, token storage, useAuth()
│   ├── api.ts              # Seeker API client
│   ├── api-org.ts          # Org-scoped API client (employer + trainer)
│   └── org-context.tsx     # OrgProvider (active org, memberships)
├── components/
│   ├── providers/          # AuthGuard, AuthWrapper, ThemeProvider
│   └── layout/             # Header, BottomNavigation, DesktopShell, OrgSidebar
├── prisma/schema.prisma    # Data model (Profile, Organization, Job, etc.)
├── capacitor.config.ts     # iOS wrapper config (webDir: 'out')
└── next.config.js          # output: 'export' (static)
```

### 1.2 Build Pipeline

| Step | Command | Output |
|------|---------|--------|
| Next.js build | `next build` | `/out` (static HTML/JS/CSS) |
| Capacitor sync | `next build && cap sync ios` | Copies `/out` into Xcode project |
| iOS build | `cap run ios` or Xcode | `.ipa` for TestFlight/App Store |
| Express server | `tsx server/index.ts` | API on port 3001 |

The single `next build` produces one static export that contains ALL portal pages (seeker, org, trainer, auth). Capacitor wraps this entire bundle into the iOS app.

### 1.3 Auth Flow (Current)

```
Login Page (/login)
  ├── Portal Selector: "I am a..."
  │   ├── User           → sets portalCtx='seeker'
  │   ├── Employer       → sets portalCtx='employer'
  │   └── Training Provider → sets portalCtx='trainer'
  │
  ├── Choose method (email / phone)
  ├── Enter contact → POST /api/auth/send-otp (role passed for new accounts)
  ├── Enter OTP     → POST /api/auth/verify-otp → JWT + profile
  │
  └── AuthGuard redirects to PORTAL_ROUTES[user.role]
      ├── job_seeker        → /dashboard
      ├── employer          → /org/dashboard
      └── training_provider → /trainer/dashboard
```

### 1.4 Problems Identified

| # | Issue | Impact |
|---|-------|--------|
| 1 | Login page shows Employer + Training Provider options on mobile (iOS app) | Users on the native app see roles they cannot use on mobile |
| 2 | Onboarding page shows all roles (User, Employer, Training Provider) | Same issue — mobile users can select org/trainer roles |
| 3 | No build-time or runtime platform flag | Cannot conditionally exclude org/trainer content from mobile bundle |
| 4 | Static export includes all portal HTML in Capacitor bundle | iOS app ships with unused org/trainer pages (bundle bloat) |
| 5 | No separate web deployment for the desktop portal | Org landing page (`/org`) exists but no distinct hosting strategy |
| 6 | Single `NEXT_PUBLIC_API_URL` for all environments | No environment separation between mobile and web deployments |

---

## 2. Target Architecture

### 2.1 Two Deployment Targets

```
┌─────────────────────────────────────────────────────────────────┐
│                        MONOREPO                                 │
│                   (single codebase)                             │
│                                                                 │
│  ┌──────────────────────┐    ┌────────────────────────────────┐ │
│  │   MOBILE (iOS)       │    │   WEB (Desktop Browser)        │ │
│  │                      │    │                                │ │
│  │  Capacitor wrapper   │    │  Next.js static export         │ │
│  │  webDir: 'out'       │    │  hosted at portal.rgvpathways  │ │
│  │                      │    │                                │ │
│  │  Users:              │    │  Users:                        │ │
│  │  - Users             │    │  - Employers/Organizations     │ │
│  │                      │    │  - Training Providers          │ │
│  │                      │    │                                │ │
│  │  Auth:               │    │  Auth:                         │ │
│  │  - Email/Phone OTP   │    │  - Email OTP                   │ │
│  │  - No role selector  │    │  - Role selector (org/trainer) │ │
│  │  - Auto job_seeker   │    │  - Public landing at /org      │ │
│  │                      │    │                                │ │
│  │  Pages:              │    │  Pages:                        │ │
│  │  /dashboard          │    │  /org (public landing)         │ │
│  │  /jobs, /events      │    │  /org/dashboard, /org/jobs     │ │
│  │  /pathway, /messages │    │  /trainer/dashboard            │ │
│  │  /profile, /settings │    │  /trainer/programs             │ │
│  │  /training, /search  │    │  /login?portal=employer        │ │
│  │  /onboarding         │    │  /login?portal=trainer         │ │
│  └──────────────────────┘    └────────────────────────────────┘ │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │              SHARED EXPRESS API SERVER                       ││
│  │  POST /api/auth/send-otp    GET /api/jobs                   ││
│  │  POST /api/auth/verify-otp  GET /api/org/:orgId/*           ││
│  │  GET  /api/auth/me          GET /api/events                 ││
│  │  ...all endpoints           POST /api/org/:orgId/*          ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │              SHARED POSTGRESQL (Prisma)                      ││
│  │  profiles, organizations, jobs, events, training_programs   ││
│  │  conversations, messages, notifications, pathways           ││
│  └─────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
```

### 2.2 Platform Detection Strategy

Since `output: 'export'` prevents Next.js middleware, platform detection must be runtime-based. We use a combination of:

1. **Capacitor detection** (most reliable for iOS app):
   ```typescript
   import { Capacitor } from '@capacitor/core';
   const isNativeApp = Capacitor.isNativePlatform(); // true inside iOS app
   ```

2. **Environment variable** (build-time hint for conditional UI):
   ```
   NEXT_PUBLIC_PLATFORM=mobile   # set in iOS build script
   NEXT_PUBLIC_PLATFORM=web      # set in web deployment
   ```

3. **URL-based detection** (fallback for web):
   ```typescript
   const isOrgPortal = window.location.hostname.includes('portal.');
   ```

**Recommended approach**: Use `Capacitor.isNativePlatform()` as the primary check. It returns `true` when running inside the Capacitor iOS shell and `false` in any browser. This is already available since `@capacitor/core` is installed.

### 2.3 Shared Services Map

```
┌─────────────────────────────────────────────────────────────────┐
│                     SHARED SERVICES                             │
│                                                                 │
│  ┌─────────────┐  ┌──────────────┐  ┌────────────────────────┐ │
│  │ lib/auth.tsx │  │ lib/api.ts   │  │ lib/design-tokens.ts   │ │
│  │             │  │              │  │                        │ │
│  │ AuthProvider │  │ Seeker APIs  │  │ CSS variables          │ │
│  │ useAuth()   │  │ fetchJobs()  │  │ borderRadius, shadows  │ │
│  │ getAuthToken│  │ fetchEvents()│  │ transitions            │ │
│  │ sendOtp()   │  │ fetchProfile │  │ Light/dark theme       │ │
│  │ verifyOtp() │  │              │  │                        │ │
│  └──────┬──────┘  └──────┬───────┘  └────────────────────────┘ │
│         │                │                                      │
│  ┌──────┴──────┐  ┌──────┴───────┐  ┌────────────────────────┐ │
│  │ AuthGuard   │  │ lib/api-org  │  │ lib/org-context.tsx    │ │
│  │             │  │              │  │                        │ │
│  │ PORTAL_ROUTES│ │ Org APIs     │  │ OrgProvider            │ │
│  │ PORTAL_PREFIX│ │ fetchOrgJobs │  │ useOrg()               │ │
│  │ isAllowedPath│ │ updateJob()  │  │ activeOrg, memberships │ │
│  │             │  │ fetchEvents()│  │                        │ │
│  └─────────────┘  └──────────────┘  └────────────────────────┘ │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ components/layout/                                          ││
│  │                                                             ││
│  │ MOBILE (Seeker):          DESKTOP (Org/Trainer):            ││
│  │ ├── Header.tsx            ├── DesktopShell.tsx              ││
│  │ ├── BottomNavigation.tsx  ├── OrgSidebar.tsx                ││
│  │ └── ProfileDrawer.tsx     └── OrgTopBar.tsx                 ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ types/index.ts — Shared TypeScript interfaces               ││
│  │ Profile, Job, Organization, Event, TrainingProgram, etc.    ││
│  └─────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
```

---

## 3. Data Wiring Diagrams

### 3.1 Authentication Data Flow

```
┌──────────────┐     ┌──────────────┐     ┌──────────────────┐
│  Login Page  │     │ Express API  │     │   PostgreSQL     │
│  (React)     │     │ (server/)    │     │   (Prisma)       │
└──────┬───────┘     └──────┬───────┘     └────────┬─────────┘
       │                    │                      │
       │ POST /send-otp    │                      │
       │ {email, role}     │                      │
       │───────────────────>│                      │
       │                    │ findUnique(email)    │
       │                    │─────────────────────>│
       │                    │<─────────────────────│
       │                    │                      │
       │  {devCode, isExisting}                    │
       │<───────────────────│                      │
       │                    │                      │
       │ POST /verify-otp  │                      │
       │ {email, code}     │                      │
       │───────────────────>│                      │
       │                    │ findOrCreate profile │
       │                    │ (role from OTP store)│
       │                    │─────────────────────>│
       │                    │<─────────────────────│
       │                    │                      │
       │                    │ sign JWT             │
       │                    │ {profileId, email,   │
       │                    │  role}               │
       │                    │                      │
       │  {token, profile}  │                      │
       │<───────────────────│                      │
       │                    │                      │
       │ Store token:       │                      │
       │ localStorage +     │                      │
       │ HttpOnly cookie    │                      │
       │                    │                      │
       │ GET /auth/me       │                      │
       │ (on app load)      │                      │
       │───────────────────>│                      │
       │                    │ verify JWT           │
       │                    │ fetch profile +      │
       │                    │ org memberships      │
       │                    │─────────────────────>│
       │                    │<─────────────────────│
       │  {user, memberships}                      │
       │<───────────────────│                      │
```

### 3.2 Seeker Portal Data Flow (Mobile/iOS)

```
┌──────────────────┐     ┌──────────────┐     ┌──────────────┐
│  Seeker Pages    │     │ Express API  │     │  PostgreSQL  │
│  (Capacitor iOS) │     │ :3001        │     │  (Prisma)    │
└──────┬───────────┘     └──────┬───────┘     └──────┬───────┘
       │                        │                    │
       │ lib/api.ts             │                    │
       │                        │                    │
       │ fetchJobs()            │                    │
       │ GET /api/jobs ─────────>│ prisma.job.findMany│
       │                        │───────────────────>│
       │<───────────────────────│<───────────────────│
       │                        │                    │
       │ fetchEvents()          │                    │
       │ GET /api/events ───────>│ prisma.event.find  │
       │<───────────────────────│<───────────────────│
       │                        │                    │
       │ fetchPathway(id)       │                    │
       │ GET /api/pathways/:id ─>│ prisma.userPathway │
       │<───────────────────────│<───────────────────│
       │                        │                    │
       │ fetchMessages()        │                    │
       │ GET /api/conversations >│ prisma.conversation│
       │<───────────────────────│<───────────────────│
       │                        │                    │
       │ fetchNotifications(id) │                    │
       │ GET /api/profiles/:id/ │                    │
       │     notifications ─────>│ prisma.notification│
       │<───────────────────────│<───────────────────│
```

### 3.3 Employer Portal Data Flow (Desktop Web)

```
┌──────────────────┐     ┌──────────────┐     ┌──────────────┐
│  Org Pages       │     │ Express API  │     │  PostgreSQL  │
│  (Desktop Web)   │     │ :3001        │     │  (Prisma)    │
└──────┬───────────┘     └──────┬───────┘     └──────┬───────┘
       │                        │                    │
       │ lib/api-org.ts         │                    │
       │ (all org-scoped)       │                    │
       │                        │                    │
       │ fetchOrgJobs(orgId)    │                    │
       │ GET /api/org/:orgId/   │                    │
       │     jobs ──────────────>│ requireAuth +      │
       │                        │ requireOrgMember   │
       │                        │ prisma.job.findMany│
       │<───────────────────────│<───────────────────│
       │                        │                    │
       │ createJob(orgId, data) │                    │
       │ POST /api/org/:orgId/  │                    │
       │      jobs ─────────────>│ prisma.job.create  │
       │<───────────────────────│<───────────────────│
       │                        │                    │
       │ fetchOrgAnalytics(id)  │                    │
       │ GET /api/org/:orgId/   │                    │
       │     analytics ─────────>│ aggregate queries  │
       │<───────────────────────│<───────────────────│
       │                        │                    │
       │ fetchOrgMembers(orgId) │                    │
       │ GET /api/org/:orgId/   │                    │
       │     members ───────────>│ prisma.orgMember   │
       │<───────────────────────│<───────────────────│
```

### 3.4 Trainer Portal Data Flow (Desktop Web)

```
┌──────────────────┐     ┌──────────────┐     ┌──────────────┐
│  Trainer Pages   │     │ Express API  │     │  PostgreSQL  │
│  (Desktop Web)   │     │ :3001        │     │  (Prisma)    │
└──────┬───────────┘     └──────┬───────┘     └──────┬───────┘
       │                        │                    │
       │ lib/api-org.ts         │                    │
       │ (same org-scoped client)                    │
       │                        │                    │
       │ fetchOrgTraining(orgId)│                    │
       │ GET /api/org/:orgId/   │                    │
       │     training ──────────>│ requireAuth +      │
       │                        │ requireOrgMember   │
       │                        │ prisma.training    │
       │<───────────────────────│<───────────────────│
       │                        │                    │
       │ createTraining(orgId,d)│                    │
       │ POST /api/org/:orgId/  │                    │
       │      training ─────────>│ prisma.training    │
       │                        │ .create            │
       │<───────────────────────│<───────────────────│
       │                        │                    │
       │ fetchOrgRatings(orgId) │                    │
       │ GET /api/org/:orgId/   │                    │
       │     ratings ───────────>│ prisma.provider    │
       │                        │ Rating.findMany    │
       │<───────────────────────│<───────────────────│
```

---

## 4. Required Code Changes

### 4.1 Platform Utility — `lib/platform.ts` (NEW)

Create a shared utility for platform detection:

```typescript
// lib/platform.ts
import { Capacitor } from '@capacitor/core';

/** True when running inside the Capacitor iOS/Android shell */
export function isNativeApp(): boolean {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

/** True when running in a desktop browser (not native app) */
export function isDesktopWeb(): boolean {
  return !isNativeApp();
}
```

### 4.2 Login Page — Remove Employer/Trainer on Mobile

The login page (`app/(auth)/login/page.tsx`) currently shows all three portal options regardless of platform. On mobile (Capacitor), it should skip the portal selector entirely and default to `portalCtx='seeker'`.

**Change required in `app/(auth)/login/page.tsx`:**

```typescript
// Add import
import { isNativeApp } from '@/lib/platform';

// Inside LoginPage component, after state declarations:
useEffect(() => {
  // On native app (iOS), force seeker context — no role selection
  if (isNativeApp() && !portalCtx) {
    setPortalCtx('seeker');
  }
}, []);

// Update the portal selector to only render on desktop web:
const portalSelector = !isNativeApp() && !portalCtx && step === 'choose' && (
  // ... existing portal selector JSX
);
```

**Result**: On iOS, users go straight to email/phone entry. No "I am a..." selector. Role defaults to `job_seeker` (the database role value).

### 4.3 Onboarding Page — Remove Employer/Trainer Roles on Mobile

The onboarding page (`app/onboarding/page.tsx`) shows role cards including Employer and Training Provider. On mobile, only User should appear.

**Change required in `app/onboarding/page.tsx`:**

```typescript
import { isNativeApp } from '@/lib/platform';

// Replace the static roles array with a filtered version:
const allRoles = [
  { icon: 'US', label: 'User', desc: 'Find jobs, training, and opportunities' },
  { icon: 'EM', label: 'Employer', desc: 'Looking to hire talent' },
  { icon: 'TP', label: 'Training Provider', desc: 'Offering programs' },
];

const roles = isNativeApp()
  ? allRoles.filter(r => r.label === 'User')
  : allRoles;
```

### 4.4 AuthGuard — Block Org/Trainer Routes on Mobile

Add a safety net in `AuthGuard` to prevent mobile users from accessing org/trainer routes even if they somehow navigate there:

```typescript
// In components/providers/AuthGuard.tsx
import { isNativeApp } from '@/lib/platform';

// Inside the useEffect, after the existing checks:
if (isNativeApp() && (pathname.startsWith('/org/') || pathname.startsWith('/trainer/'))) {
  // Native app users cannot access org/trainer portals
  router.replace('/dashboard');
  return;
}
```

### 4.5 Server Auth — Enforce Role on Mobile Signup

When a new account is created from the native app, the server should always assign `job_seeker` regardless of what the client sends:

```typescript
// In server/auth.ts, inside verifyOtp handler, when creating new profile:
// Add a platform hint header from the client

// Client-side: lib/auth.tsx apiFetch should include:
// 'X-Platform': isNativeApp() ? 'mobile' : 'web'

// Server-side: server/auth.ts verifyOtp:
const isMobileClient = req.headers['x-platform'] === 'mobile';
const assignedRole = isMobileClient ? 'job_seeker' : (entry.role || 'job_seeker');
```

---

## 5. Deployment Strategy

### 5.1 Environment Configuration

```
# ── Mobile (iOS) Build ──────────────────────────
# .env.mobile (used during cap:sync)
NEXT_PUBLIC_API_URL=https://api.rgvpathways.com
NEXT_PUBLIC_PLATFORM=mobile

# ── Web (Desktop Portal) Build ──────────────────
# .env.web (used during web deployment)
NEXT_PUBLIC_API_URL=https://api.rgvpathways.com
NEXT_PUBLIC_PLATFORM=web

# ── Local Development ───────────────────────────
# .env (current, works for both)
NEXT_PUBLIC_API_URL=http://192.168.1.72:3001
DATABASE_URL=postgresql://jon@localhost:5432/rgv_pathways
JWT_SECRET=rgv-pathways-local-dev-secret-change-in-production
```

### 5.2 Build Scripts

Add these to `package.json`:

```json
{
  "scripts": {
    "build:mobile": "NEXT_PUBLIC_PLATFORM=mobile next build",
    "build:web": "NEXT_PUBLIC_PLATFORM=web next build",
    "cap:sync": "pnpm build:mobile && cap sync ios",
    "deploy:web": "pnpm build:web && <deploy-command>"
  }
}
```

Both builds produce the same static export (all pages). The platform flag is used at runtime by `lib/platform.ts` as a secondary signal, but `Capacitor.isNativePlatform()` is the primary detection method.

### 5.3 Hosting Topology

```
┌─────────────────────────────────────────────────────────────┐
│                    PRODUCTION                                │
│                                                             │
│  ┌───────────────────┐  ┌────────────────────────────────┐  │
│  │  Apple App Store  │  │  Web Hosting (Vercel/S3+CF)    │  │
│  │                   │  │                                │  │
│  │  iOS App          │  │  portal.rgvpathways.com        │  │
│  │  (Capacitor)      │  │  Static files from /out        │  │
│  │  webDir: /out     │  │                                │  │
│  │                   │  │  Routes:                       │  │
│  │  Seeker-only UX   │  │  /org         → public landing │  │
│  │  No role selector │  │  /org/*       → employer portal│  │
│  │                   │  │  /trainer/*   → trainer portal  │  │
│  │                   │  │  /login       → role selector   │  │
│  └────────┬──────────┘  └──────────┬─────────────────────┘  │
│           │                        │                         │
│           └────────────┬───────────┘                         │
│                        │                                     │
│              ┌─────────▼──────────┐                          │
│              │  API Server        │                          │
│              │  api.rgvpathways   │                          │
│              │  Express :3001     │                          │
│              │                    │                          │
│              │  Shared by both    │                          │
│              │  deployments       │                          │
│              └─────────┬──────────┘                          │
│                        │                                     │
│              ┌─────────▼──────────┐                          │
│              │  PostgreSQL        │                          │
│              │  (Supabase)        │                          │
│              │                    │                          │
│              │  Single database   │                          │
│              │  shared by all     │                          │
│              └────────────────────┘                          │
└─────────────────────────────────────────────────────────────┘
```

### 5.4 Why Not Separate Next.js Apps?

Considered and rejected. Reasons to keep a single app:

1. **Shared auth** — Same JWT, same Express server, same Prisma client. Splitting would duplicate auth logic or require a shared auth package.
2. **Shared types** — `types/index.ts` defines interfaces used by all portals. A monorepo with separate apps would need a shared package.
3. **Shared design tokens** — `lib/design-tokens.ts` provides CSS variables for all portals.
4. **Static export compatibility** — `output: 'export'` works for both Capacitor and web hosting. No SSR needed.
5. **Build simplicity** — One `next build` produces everything. Capacitor wraps it. Web hosting serves it. The runtime platform check handles the UX differences.
6. **Route isolation already exists** — `/org/*` and `/trainer/*` are already prefixed. `AuthGuard` already enforces role-based access. The layouts already provide distinct shells (mobile bottom nav vs desktop sidebar).

The only change needed is making the login/onboarding pages platform-aware, not restructuring the entire app.

---

## 6. Developer Testing Guide

### 6.1 Prerequisites

```bash
# Install dependencies
pnpm install

# Install Playwright browsers (for E2E tests)
npx playwright install chromium

# Ensure PostgreSQL is running locally
# Database: rgv_pathways

# Run migrations and seed
pnpm db:migrate
pnpm seed
```

### 6.2 Testing the Seeker Portal (Mobile Context)

**Local browser testing (simulating mobile):**

```bash
# Terminal 1: Start the Express API server
pnpm server

# Terminal 2: Start Next.js dev server
pnpm dev
```

1. Open `http://localhost:3000` in Chrome
2. Open DevTools → Toggle Device Toolbar (Cmd+Shift+M)
3. Select iPhone 14 Pro or similar device
4. Navigate to `/login`
5. **Verify**: Portal selector should show User, Employer, Training Provider (browser mode — Capacitor detection returns false in browser)
6. Sign in with `seeker@gmail.com` → enter OTP shown on screen
7. **Verify**: Redirects to `/dashboard` with mobile layout (Header + BottomNavigation)
8. **Verify**: Cannot navigate to `/org/dashboard` (AuthGuard redirects back)

**iOS Simulator testing (true mobile context):**

```bash
# Build and sync to Capacitor
pnpm cap:sync

# Open in Xcode
pnpm cap:open:ios

# Or run directly on simulator
pnpm cap:run:ios
```

1. App opens in iOS Simulator
2. Navigate to login screen
3. **Verify**: No "I am a..." portal selector (Capacitor.isNativePlatform() = true)
4. **Verify**: Only email/phone entry shown, defaults to seeker flow
5. Sign in → verify redirect to `/dashboard`
6. **Verify**: Onboarding (if triggered) shows only User role

**Automated E2E tests:**

```bash
# Run seeker-specific tests
npx playwright test tests/seeker-portal.spec.ts

# Run login flow tests
npx playwright test tests/login-flow.spec.ts

# Run all tests
pnpm test
```

### 6.3 Testing the Employer Portal (Desktop Web)

**Local browser testing:**

```bash
# Terminal 1: Start the Express API server
pnpm server

# Terminal 2: Start Next.js dev server
pnpm dev
```

1. Open `http://localhost:3000/org` in a desktop browser (full width)
2. **Verify**: Public landing page renders (Header, Hero, Features, Pricing, Footer)
3. Click "Sign In" → navigates to `/login?portal=employer`
4. **Verify**: Desktop split-screen layout (left branding panel, right login form)
5. Sign in with `employer@rgvpathways.org` → enter OTP
6. **Verify**: Redirects to `/org/dashboard` with desktop sidebar shell
7. **Verify**: Sidebar shows: Dashboard, Job Postings, Applicants, Events, Organization, Messages, Analytics, Settings
8. Test CRUD: Create a job posting at `/org/jobs/new`
9. **Verify**: Cannot navigate to `/dashboard` (seeker route — AuthGuard redirects to `/org/dashboard`)

**Automated E2E tests:**

```bash
# Run employer-specific tests
npx playwright test tests/employer-portal.spec.ts

# Run multi-portal routing tests
npx playwright test tests/multi-portal.spec.ts
```

### 6.4 Testing the Trainer Portal (Desktop Web)

**Local browser testing:**

```bash
# Same servers as above (pnpm server + pnpm dev)
```

1. Open `http://localhost:3000/login?portal=trainer`
2. **Verify**: Desktop split-screen with green branding (Training Providers)
3. Sign in with `trainer@stc.edu` → enter OTP
4. **Verify**: Redirects to `/trainer/dashboard` with desktop sidebar shell
5. **Verify**: Sidebar shows: Dashboard, Programs, Organization, Ratings, Analytics, Settings
6. Test: Create a training program at `/trainer/programs/new`
7. **Verify**: Cannot navigate to `/org/dashboard` (wrong role — AuthGuard redirects)

**Automated E2E tests:**

```bash
# Run trainer-specific tests
npx playwright test tests/trainer-portal.spec.ts
```

### 6.5 Testing Cross-Portal Security

```bash
# Run the multi-portal routing tests that verify:
# - Seekers cannot access /org/* or /trainer/*
# - Employers cannot access seeker routes
# - Trainers cannot access employer routes
# - Unauthenticated users are redirected to /login
npx playwright test tests/multi-portal.spec.ts
```

### 6.6 Testing Auth Flow Variations

| Scenario | Steps | Expected |
|----------|-------|----------|
| New seeker (mobile) | Open iOS app → enter new email → OTP | Account created with role=job_seeker, redirect to /onboarding |
| Existing seeker (mobile) | Open iOS app → enter existing email → OTP | Login, redirect to /dashboard |
| New employer (web) | /login?portal=employer → new email → OTP | Account created with role=employer, redirect to /org/dashboard |
| Existing employer (web) | /login?portal=employer → existing email → OTP | Login, redirect to /org/dashboard |
| New trainer (web) | /login?portal=trainer → new email → OTP | Account created with role=training_provider, redirect to /trainer/dashboard |
| Role mismatch | Employer tries /login without portal param | Shows role selector, can pick employer |
| Mobile blocks org | iOS app user navigates to /org/dashboard | AuthGuard redirects to /dashboard |

---

## 7. API Endpoint Reference by Portal

### 7.1 Seeker Portal Endpoints (lib/api.ts)

| Method | Path | Description |
|--------|------|-------------|
| GET | /api/auth/me | Current user + memberships |
| POST | /api/auth/send-otp | Send verification code |
| POST | /api/auth/verify-otp | Verify code, get JWT |
| GET | /api/jobs | List published jobs |
| GET | /api/jobs/:id | Job detail |
| GET | /api/events | List upcoming events |
| GET | /api/profiles/:id | Full profile |
| PATCH | /api/profiles/:id | Update profile |
| GET | /api/profiles/:id/pathway | User pathway |
| GET | /api/profiles/:id/notifications | Notifications |
| GET | /api/conversations | User conversations |
| POST | /api/conversations | Start conversation |
| POST | /api/jobs/:id/apply | Apply to job |
| POST | /api/events/:id/rsvp | RSVP to event |
| POST | /api/profiles/:id/skills | Add skill |
| DELETE | /api/profiles/:id/skills/:skillId | Remove skill |

### 7.2 Employer Portal Endpoints (lib/api-org.ts)

| Method | Path | Description | Min Role |
|--------|------|-------------|----------|
| GET | /api/org/:orgId/jobs | List org jobs | member |
| POST | /api/org/:orgId/jobs | Create job | poster |
| PATCH | /api/org/:orgId/jobs/:id | Update job | poster |
| DELETE | /api/org/:orgId/jobs/:id | Delete job | admin |
| GET | /api/org/:orgId/applicants | All applicants | recruiter |
| PATCH | /api/org/:orgId/applications/:id | Update status | recruiter |
| GET | /api/org/:orgId/events | List org events | member |
| POST | /api/org/:orgId/events | Create event | poster |
| PATCH | /api/org/:orgId/events/:id | Update event | poster |
| DELETE | /api/org/:orgId/events/:id | Delete event | admin |
| GET | /api/org/:orgId/members | List members | admin |
| POST | /api/org/:orgId/members | Invite member | admin |
| PATCH | /api/org/:orgId/members/:id | Update role | owner |
| DELETE | /api/org/:orgId/members/:id | Remove member | admin |
| GET | /api/org/:orgId/analytics | Dashboard stats | member |
| PATCH | /api/organizations/:orgId | Update org profile | admin |

### 7.3 Trainer Portal Endpoints (lib/api-org.ts)

| Method | Path | Description | Min Role |
|--------|------|-------------|----------|
| GET | /api/org/:orgId/training | List programs | member |
| POST | /api/org/:orgId/training | Create program | poster |
| PATCH | /api/org/:orgId/training/:id | Update program | poster |
| DELETE | /api/org/:orgId/training/:id | Delete program | admin |
| GET | /api/org/:orgId/ratings | View ratings | member |
| GET | /api/org/:orgId/analytics | Dashboard stats | member |
| GET | /api/org/:orgId/members | List members | admin |
| PATCH | /api/organizations/:orgId | Update org profile | admin |

---

## 8. Database Schema Relevant to Multi-Portal

```
┌─────────────────┐     ┌──────────────────────┐     ┌─────────────────┐
│    Profile       │     │  OrganizationMember  │     │  Organization   │
│                  │     │                      │     │                 │
│ id               │────<│ profileId            │>────│ id              │
│ email            │     │ orgId                │     │ name            │
│ role (UserRole)  │     │ role (OrgMemberRole) │     │ slug            │
│  - job_seeker    │     │  - owner             │     │ orgTypes[]      │
│  - employer      │     │  - admin             │     │  - employer     │
│  - training_prov │     │  - recruiter         │     │  - training_prov│
│  - admin         │     │  - manager           │     │  - event_facil  │
│ onboardingStatus │     │  - poster            │     │ verified        │
│                  │     │  - member            │     │                 │
│ jobSeekerProfile │     └──────────────────────┘     │ jobs[]          │
│ preferences      │                                   │ events[]        │
│ skills[]         │                                   │ trainingPrograms│
│ applications[]   │                                   │ members[]       │
│ pathways[]       │                                   │ ratings[]       │
└─────────────────┘                                   └─────────────────┘
```

Key relationships:
- A `Profile` has a `UserRole` that determines which portal they access
- An `Organization` has `orgTypes[]` (can be both employer AND training_provider)
- `OrganizationMember` links profiles to orgs with a hierarchical `OrgMemberRole`
- The same org-scoped API endpoints serve both employer and trainer portals
- The portal distinction is driven by `Profile.role` and `Organization.orgTypes`

---

## 9. Implementation Priority

| Priority | Task | Files | Effort |
|----------|------|-------|--------|
| P0 | Create `lib/platform.ts` | New file | 10 min |
| P0 | Update login page to hide role selector on mobile | `app/(auth)/login/page.tsx` | 30 min |
| P0 | Update onboarding to filter roles on mobile | `app/onboarding/page.tsx` | 15 min |
| P1 | Add mobile route guard in AuthGuard | `components/providers/AuthGuard.tsx` | 15 min |
| P1 | Add `X-Platform` header to API calls | `lib/auth.tsx` | 10 min |
| P1 | Enforce role on server for mobile signups | `server/auth.ts` | 15 min |
| P2 | Add `build:mobile` and `build:web` scripts | `package.json` | 5 min |
| P2 | Add E2E tests for platform-specific behavior | `tests/` | 1 hr |
| P3 | Set up web hosting for portal.rgvpathways.com | Infrastructure | 2 hr |
| P3 | Configure CI/CD for dual deployment | `.github/workflows/` | 1 hr |

---

## 10. Summary

The monorepo already has strong architectural foundations for multi-portal support: route-prefixed portals (`/org/*`, `/trainer/*`), role-based AuthGuard, separate layout shells (mobile bottom nav vs desktop sidebar), and org-scoped API endpoints with role hierarchy. The primary gap is that the login and onboarding pages don't respect the deployment context — they show all role options on both mobile and web. The fix is lightweight: a `Capacitor.isNativePlatform()` check to conditionally hide employer/trainer options on iOS, plus a server-side safeguard to enforce `job_seeker` role for mobile signups. No architectural restructuring is needed.
