# Multi-Portal Implementation Plan

## RGV Pathways — Employer/Org Web Portal & Trainer Web App

---

## Current State Summary

The monorepo currently serves a single Next.js app (`output: 'export'`) bundled into a Capacitor iOS app for **users**. Key facts:

- **Next.js 16** with static export, **Capacitor 8** for iOS
- **Express server** (`server/index.ts`) handles API, auth (JWT + cookie), OTP login
- **Prisma** schema already models `Organization`, `OrganizationMember`, `OrgMemberRole`, `UserRole` (job_seeker, employer, training_provider, admin), `OrgType`, etc.
- Auth system already stores `role` in JWT payload and profile
- Design tokens in `lib/design-tokens.ts` use CSS variables with light/dark theme support
- All pages live under `app/` with mobile-first layout (Header + BottomNavigation)

The database and API already support employer and training_provider roles. What's missing is the **frontend surfaces** for those roles and the **API endpoints** they need.

---

## Architecture Decision: Route Groups, Not Separate Apps

We will use **Next.js route groups** within the same app rather than separate Next.js projects. Rationale:

1. Shared auth system (same JWT, same Express server, same Prisma client)
2. Shared types, design tokens, and API client
3. The static export (`output: 'export'`) works for all portals
4. Capacitor only wraps the user routes; employer/trainer portals are web-only
5. Avoids duplicating infrastructure, build config, and deployment

### Route Structure

```
app/
├── (seeker)/          # Existing user pages (rename current routes into group)
│   ├── dashboard/
│   ├── jobs/
│   ├── events/
│   ├── messages/
│   ├── pathway/
│   ├── ...
│   └── layout.tsx     # Mobile shell: Header + BottomNavigation
│
├── (employer)/        # NEW — Employer/Org web portal
│   ├── dashboard/
│   ├── jobs/
│   │   ├── page.tsx          # Job listings management
│   │   ├── new/page.tsx      # Create job posting
│   │   └── [id]/
│   │       ├── page.tsx      # Job detail/edit
│   │       └── applicants/page.tsx
│   ├── applicants/
│   │   └── page.tsx          # All applicants across jobs
│   ├── events/
│   │   ├── page.tsx          # Org events management
│   │   └── new/page.tsx
│   ├── organization/
│   │   ├── page.tsx          # Org profile/settings
│   │   └── members/page.tsx  # Team management
│   ├── messages/
│   │   └── page.tsx
│   ├── analytics/
│   │   └── page.tsx          # Posting performance, applicant stats
│   └── layout.tsx            # Desktop shell: Sidebar + TopBar
│
├── (trainer)/         # NEW — Training provider web portal
│   ├── dashboard/
│   ├── programs/
│   │   ├── page.tsx          # Training programs list
│   │   ├── new/page.tsx      # Create program
│   │   └── [id]/
│   │       ├── page.tsx      # Program detail/edit
│   │       └── enrollments/page.tsx
│   ├── organization/
│   │   └── page.tsx          # Provider profile/settings
│   ├── ratings/
│   │   └── page.tsx          # View employer ratings of programs
│   ├── analytics/
│   │   └── page.tsx          # Enrollment stats, completion rates
│   └── layout.tsx            # Desktop shell: Sidebar + TopBar
│
├── (auth)/            # Shared auth pages (already exists)
│   ├── login/
│   └── signup/
│
├── layout.tsx         # Root layout (ThemeProvider, AuthWrapper)
└── page.tsx           # Landing/redirect based on role
```

### Why Route Groups?

- `(seeker)`, `(employer)`, `(trainer)` are **parenthetical route groups** — they don't affect the URL path
- Each group gets its own `layout.tsx` with the appropriate shell (mobile vs desktop sidebar)
- The root `page.tsx` redirects based on `user.role` after login
- Capacitor continues to wrap only the seeker routes (URLs stay the same)

**URL examples:**
- User: `/dashboard`, `/jobs`, `/events`
- Employer: `/dashboard`, `/jobs`, `/applicants` (same paths, different route group)
- Trainer: `/dashboard`, `/programs`, `/ratings`

**Conflict resolution:** Since seeker and employer share `/dashboard` and `/jobs` paths, we need a routing strategy. Two options:

**Option A — Prefix employer/trainer routes (recommended):**
```
/org/dashboard, /org/jobs, /org/applicants
/trainer/dashboard, /trainer/programs
```
This avoids URL collisions and makes the portal explicit in the URL.

**Option B — Middleware redirect:** Use Next.js middleware to route `/dashboard` to the correct group based on role cookie. However, `output: 'export'` doesn't support middleware.

**Decision: Option A.** Prefix with `/org` and `/trainer`. This works with static export and is explicit.

### Revised Route Structure (Final)

```
app/
├── (seeker)/              # Existing pages, no URL prefix
│   ├── dashboard/
│   ├── jobs/
│   └── layout.tsx         # Mobile shell
│
├── org/                   # Employer portal, URL prefix /org
│   ├── dashboard/page.tsx
│   ├── jobs/
│   ├── applicants/
│   ├── events/
│   ├── organization/
│   ├── messages/
│   ├── analytics/
│   └── layout.tsx         # Desktop sidebar shell
│
├── trainer/               # Trainer portal, URL prefix /trainer
│   ├── dashboard/page.tsx
│   ├── programs/
│   ├── organization/
│   ├── ratings/
│   ├── analytics/
│   └── layout.tsx         # Desktop sidebar shell
│
├── (auth)/
├── layout.tsx
└── page.tsx               # Role-based redirect
```

---

## Phase 1: Foundation (Do First)

### 1.1 Auth Guard Enhancement

Update `AuthGuard` to handle role-based redirects:

- `job_seeker` → `/dashboard`
- `employer` → `/org/dashboard`
- `training_provider` → `/trainer/dashboard`
- Prevent cross-portal access (employer can't access seeker routes, etc.)

**File:** `components/providers/AuthGuard.tsx`

Add a role-to-portal mapping:

```typescript
const PORTAL_ROUTES: Record<string, string> = {
  job_seeker: '/dashboard',
  employer: '/org/dashboard',
  training_provider: '/trainer/dashboard',
  admin: '/org/dashboard', // admins default to org portal
};

const PORTAL_PREFIXES: Record<string, string[]> = {
  job_seeker: ['/dashboard', '/jobs', '/events', '/messages', '/pathway', '/search', '/saved', '/applications', '/notifications', '/profile', '/settings', '/career-interests', '/onboarding', '/help', '/chat', '/training'],
  employer: ['/org'],
  training_provider: ['/trainer'],
  admin: ['/org', '/trainer'], // admins can access both
};
```

### 1.2 Login Flow Update

The login page already collects `role` during signup. After OTP verification, redirect based on the returned `profile.role`. The `sendOtp` endpoint already accepts a `role` field for new accounts.

**Changes needed:**
- `app/(auth)/login/page.tsx` — after successful verify, redirect to `PORTAL_ROUTES[profile.role]`
- `app/(auth)/signup/page.tsx` — add employer/trainer signup option (role selector)

### 1.3 Root Page Redirect

**File:** `app/page.tsx`

Update to redirect authenticated users to their portal:

```typescript
if (user) router.replace(PORTAL_ROUTES[user.role]);
```

### 1.4 Design Tokens — Portal Themes

Extend `lib/design-tokens.ts` with portal-specific accent colors. The primary teal stays consistent for brand unity, but each portal gets a distinct accent:

```typescript
export const portalThemes = {
  seeker: {
    accent: '#E85A4F',      // Current warm red
    accentGold: '#D4A056',
  },
  employer: {
    accent: '#2563EB',      // Professional blue
    accentGold: '#8B5CF6',  // Purple for premium feel
  },
  trainer: {
    accent: '#059669',      // Education green
    accentGold: '#D97706',  // Amber for warmth
  },
};
```

Each portal layout sets a `data-portal` attribute on its container, and CSS variables adjust accordingly.

---

## Phase 2: Employer Portal — Layout & Core Pages

### 2.1 Desktop Layout Shell

The employer portal is web-only (no Capacitor). It uses a sidebar + top bar layout.

**New files:**
- `components/layout/OrgSidebar.tsx` — Collapsible sidebar with nav items
- `components/layout/OrgTopBar.tsx` — Top bar with org name, user avatar, notifications
- `app/org/layout.tsx` — Wraps children in sidebar + topbar shell

**Sidebar nav items:**
| Icon | Label | Path |
|------|-------|------|
| LayoutDashboard | Dashboard | /org/dashboard |
| Briefcase | Job Postings | /org/jobs |
| Users | Applicants | /org/applicants |
| Calendar | Events | /org/events |
| Building2 | Organization | /org/organization |
| MessageCircle | Messages | /org/messages |
| BarChart3 | Analytics | /org/analytics |
| Settings | Settings | /org/settings |

### 2.2 Employer Dashboard

**File:** `app/org/dashboard/page.tsx`

Summary cards:
- Active job postings count
- Total applicants (this week)
- Upcoming events
- Unread messages

Quick actions: "Post a Job", "View Applicants", "Create Event"

Recent activity feed (latest applications, messages).

### 2.3 Job Postings Management

**Files:**
- `app/org/jobs/page.tsx` — Table/list of org's jobs with status filters (draft, published, closed)
- `app/org/jobs/new/page.tsx` — Job creation form
- `app/org/jobs/[id]/page.tsx` — Job detail/edit
- `app/org/jobs/[id]/applicants/page.tsx` — Applicants for specific job

**Job creation form fields** (maps to `jobs` table):
- title, description, locationCity/State/Zip, type, workSetting
- salaryMin, salaryMax, salaryPeriod
- requirements[], benefits[], skills (multi-select from skills table)
- status (draft/published)
- expiresAt

### 2.4 Applicant Management

**File:** `app/org/applicants/page.tsx`

- List all applications across org's jobs
- Filter by job, status (submitted, reviewed, interview, offered, rejected)
- Click to view applicant profile + cover letter
- Status update actions (move to reviewed, schedule interview, etc.)

### 2.5 Organization Profile

**File:** `app/org/organization/page.tsx`

- Edit org name, description, logo, website, industry, location
- Toggle `enableInAppApplications`
- View/manage org types

**File:** `app/org/organization/members/page.tsx`

- List org members with roles
- Invite new members (by email)
- Change member roles (owner, admin, recruiter, manager, poster, member)

---

## Phase 3: Trainer Portal — Layout & Core Pages

### 3.1 Trainer Layout

Same sidebar pattern as employer but with trainer-specific nav.

**Sidebar nav items:**
| Icon | Label | Path |
|------|-------|------|
| LayoutDashboard | Dashboard | /trainer/dashboard |
| GraduationCap | Programs | /trainer/programs |
| Building2 | Organization | /trainer/organization |
| Star | Ratings | /trainer/ratings |
| BarChart3 | Analytics | /trainer/analytics |
| Settings | Settings | /trainer/settings |

### 3.2 Trainer Dashboard

Summary cards:
- Active programs count
- Total enrolled users
- Average rating
- Approval status badge

### 3.3 Training Program Management

**Files:**
- `app/trainer/programs/page.tsx` — List of org's training programs
- `app/trainer/programs/new/page.tsx` — Create program form
- `app/trainer/programs/[id]/page.tsx` — Program detail/edit

**Program form fields** (maps to `training_programs` table):
- title, description, durationValue, durationUnit, mode
- costAmount, isFree, financialAid
- prerequisites[], curriculum[], skills (multi-select)
- careerOutcome, image

### 3.4 Ratings View

**File:** `app/trainer/ratings/page.tsx`

- Display `provider_ratings` for the org
- Filter by program
- Average score, individual reviews

---

## Phase 4: API Endpoints

### New Endpoints Needed

The Express server needs org-scoped endpoints. All require auth + org membership verification.

**Org middleware helper:**
```typescript
async function requireOrgMember(req, res, orgId, minRole?) {
  // Verify req.user.profileId is a member of orgId
  // Optionally check role >= minRole
}
```

**Employer endpoints:**
```
GET    /api/org/:orgId/jobs                    # Org's job listings
POST   /api/org/:orgId/jobs                    # Create job
PATCH  /api/org/:orgId/jobs/:jobId             # Update job
DELETE /api/org/:orgId/jobs/:jobId             # Delete job
GET    /api/org/:orgId/jobs/:jobId/applicants  # Job applicants
PATCH  /api/org/:orgId/applications/:appId     # Update application status
GET    /api/org/:orgId/applicants              # All applicants across jobs
GET    /api/org/:orgId/events                  # Org's events
POST   /api/org/:orgId/events                  # Create event
PATCH  /api/org/:orgId/events/:eventId         # Update event
DELETE /api/org/:orgId/events/:eventId         # Delete event
GET    /api/org/:orgId/members                 # List members
POST   /api/org/:orgId/members                 # Invite member
PATCH  /api/org/:orgId/members/:profileId      # Update member role
DELETE /api/org/:orgId/members/:profileId      # Remove member
PATCH  /api/org/:orgId                         # Update org profile
GET    /api/org/:orgId/analytics               # Dashboard stats
```

**Trainer endpoints:**
```
GET    /api/org/:orgId/training                # Org's training programs
POST   /api/org/:orgId/training                # Create program
PATCH  /api/org/:orgId/training/:id            # Update program
DELETE /api/org/:orgId/training/:id            # Delete program
GET    /api/org/:orgId/ratings                 # Provider ratings
GET    /api/org/:orgId/training-analytics      # Enrollment/completion stats
```

**Shared:**
```
GET    /api/profiles/:id/organizations         # User's org memberships
POST   /api/organizations                      # Create new organization
```

### Auth Enhancement

The `/api/auth/me` response should include the user's org memberships so the frontend knows which org(s) to scope requests to:

```typescript
// In me() handler, add:
const memberships = await prisma.organizationMember.findMany({
  where: { profileId: profile.id },
  include: { organization: { select: { id: true, name: true, slug: true, logo: true, orgTypes: true } } },
});
```

---

## Phase 5: Shared Components

### New Components

```
components/
├── layout/
│   ├── OrgSidebar.tsx          # Desktop sidebar for org/trainer portals
│   ├── OrgTopBar.tsx           # Desktop top bar
│   └── DesktopShell.tsx        # Sidebar + TopBar + content wrapper
├── org/
│   ├── JobForm.tsx             # Create/edit job form
│   ├── JobsTable.tsx           # Sortable/filterable jobs table
│   ├── ApplicantCard.tsx       # Applicant summary card
│   ├── ApplicantStatusBadge.tsx
│   ├── OrgProfileForm.tsx      # Org settings form
│   ├── MembersList.tsx         # Org members management
│   ├── StatsCard.tsx           # Dashboard metric card
│   └── EventForm.tsx           # Create/edit event form
├── trainer/
│   ├── ProgramForm.tsx         # Create/edit training program
│   ├── ProgramsTable.tsx       # Programs list
│   ├── RatingCard.tsx          # Individual rating display
│   └── EnrollmentChart.tsx     # Enrollment analytics
└── shared/
    ├── DataTable.tsx           # Reusable sortable table
    ├── FormField.tsx           # Labeled input wrapper
    ├── StatusBadge.tsx         # Colored status pill
    ├── EmptyState.tsx          # Empty state illustration
    └── PageHeader.tsx          # Page title + actions bar
```

---

## Phase 6: Data & State

### Org Context

Create a Zustand store or React context for the active organization:

**File:** `lib/org-context.tsx`

```typescript
interface OrgContext {
  activeOrg: { id: string; name: string; slug: string; orgTypes: OrgType[] } | null;
  memberships: OrganizationMember[];
  setActiveOrg: (org) => void;
}
```

The employer/trainer layouts fetch the user's memberships on mount and set the active org. All API calls within the portal scope to `activeOrg.id`.

### API Client Extension

**File:** `lib/api-org.ts`

New API client functions for org-scoped operations:

```typescript
export const fetchOrgJobs = (orgId: string) => get(`/api/org/${orgId}/jobs`);
export const createJob = (orgId: string, data) => post(`/api/org/${orgId}/jobs`, data);
export const fetchOrgApplicants = (orgId: string) => get(`/api/org/${orgId}/applicants`);
// etc.
```

---

## Implementation Order

### Sprint 1: Foundation
1. Extend `AuthGuard` with role-based routing
2. Update root `page.tsx` for role redirect
3. Add portal theme tokens to `design-tokens.ts`
4. Create `DesktopShell`, `OrgSidebar`, `OrgTopBar` components
5. Create `app/org/layout.tsx` and `app/org/dashboard/page.tsx` (static placeholder)
6. Create `app/trainer/layout.tsx` and `app/trainer/dashboard/page.tsx` (static placeholder)
7. Verify login → redirect → portal shell works end-to-end

### Sprint 2: Employer Core
1. Add org-scoped API endpoints to `server/index.ts` (jobs CRUD, applicants)
2. Add `requireOrgMember` middleware
3. Build `app/org/jobs/page.tsx` (list), `app/org/jobs/new/page.tsx` (create)
4. Build `app/org/jobs/[id]/page.tsx` (edit) and `app/org/jobs/[id]/applicants/page.tsx`
5. Build `app/org/applicants/page.tsx` (cross-job view)
6. Wire up `lib/api-org.ts` functions

### Sprint 3: Employer Extended
1. Build `app/org/events/` pages (list, create)
2. Build `app/org/organization/page.tsx` (org profile edit)
3. Build `app/org/organization/members/page.tsx` (team management)
4. Build `app/org/analytics/page.tsx` (stats dashboard)
5. Build `app/org/messages/page.tsx` (reuse messaging components)
6. Add org membership endpoints to server

### Sprint 4: Trainer Portal
1. Add trainer API endpoints (programs CRUD, ratings, analytics)
2. Build `app/trainer/programs/` pages (list, create, edit)
3. Build `app/trainer/ratings/page.tsx`
4. Build `app/trainer/analytics/page.tsx`
5. Build `app/trainer/organization/page.tsx`

### Sprint 5: Polish & Integration
1. Signup flow for employer/trainer roles (org creation during onboarding)
2. Cross-portal links (seeker views employer profile, employer views seeker application)
3. Notification types for org events (new applicant, new rating)
4. Responsive design pass on desktop layouts
5. Mock data for employer/trainer portals

---

## Schema Changes Required

The Prisma schema already supports everything needed. No migrations required for the core implementation. Future additions:

- **Enrollment tracking** (if trainers need to manage enrolled users): Add `TrainingEnrollment` model
- **Org invitations**: Add `OrgInvitation` model for email-based team invites
- **Audit log**: Add `AuditLog` model for org activity tracking

---

## Key Constraints

1. **Static export** (`output: 'export'`): No server-side rendering, no middleware. All routing logic must be client-side.
2. **Capacitor iOS**: Only wraps seeker routes. The `capacitor.config.ts` `webDir` points to the full export, but the iOS app's entry point is `/dashboard`. Employer/trainer routes are accessible via mobile Safari but not the native app.
3. **Single Express server**: All portals share the same API server. Org-scoped endpoints use the org ID in the URL path for isolation.
4. **Single auth system**: One JWT, one cookie. The `role` field in the token determines portal access. Users who are members of multiple orgs can switch between them.

---

## File Checklist (New Files to Create)

```
# Layouts
app/org/layout.tsx
app/trainer/layout.tsx

# Employer pages
app/org/dashboard/page.tsx
app/org/jobs/page.tsx
app/org/jobs/new/page.tsx
app/org/jobs/[id]/page.tsx
app/org/jobs/[id]/applicants/page.tsx
app/org/applicants/page.tsx
app/org/events/page.tsx
app/org/events/new/page.tsx
app/org/organization/page.tsx
app/org/organization/members/page.tsx
app/org/messages/page.tsx
app/org/analytics/page.tsx
app/org/settings/page.tsx

# Trainer pages
app/trainer/dashboard/page.tsx
app/trainer/programs/page.tsx
app/trainer/programs/new/page.tsx
app/trainer/programs/[id]/page.tsx
app/trainer/ratings/page.tsx
app/trainer/analytics/page.tsx
app/trainer/organization/page.tsx
app/trainer/settings/page.tsx

# Shared components
components/layout/OrgSidebar.tsx
components/layout/OrgTopBar.tsx
components/layout/DesktopShell.tsx
components/shared/DataTable.tsx
components/shared/FormField.tsx
components/shared/StatusBadge.tsx
components/shared/EmptyState.tsx
components/shared/PageHeader.tsx

# Org-specific components
components/org/JobForm.tsx
components/org/JobsTable.tsx
components/org/ApplicantCard.tsx
components/org/StatsCard.tsx
components/org/EventForm.tsx
components/org/MembersList.tsx
components/org/OrgProfileForm.tsx

# Trainer-specific components
components/trainer/ProgramForm.tsx
components/trainer/ProgramsTable.tsx
components/trainer/RatingCard.tsx

# Libraries
lib/api-org.ts
lib/org-context.tsx

# Server
# (additions to server/index.ts or split into server/routes/org.ts)
```

---

## Notes for Agent Execution

When implementing this plan:

1. **Start with Sprint 1** — get the routing and shell working before building pages
2. **Move existing seeker pages into `(seeker)/` route group** only if needed for layout isolation. Since seeker URLs have no prefix and employer/trainer do, the existing flat structure under `app/` can remain as-is for seekers.
3. **The `org/layout.tsx` must include its own AuthGuard logic** that verifies the user has role `employer` or `admin` and has at least one org membership. Redirect to `/login` or show an error otherwise.
4. **Reuse existing components** where possible — `Button.tsx`, design tokens, auth hooks
5. **Keep pages minimal initially** — get the routing, layout shell, and one working CRUD flow (jobs) end-to-end before expanding
6. **Mock data** — extend `lib/mock-data.ts` with employer/trainer mock data for `USE_MOCK_DATA` mode
7. **Don't modify the Prisma schema** unless absolutely necessary — the current schema supports all planned features
