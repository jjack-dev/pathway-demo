# Profile View & Onboarding Redesign — Design & Implementation Guide

## Overview

This document specifies the redesign of two interconnected features:

1. **Profile View (slide-over panel)** — A new slide-over drawer accessible from the user's avatar icon in the Header. Replaces the current direct navigation to `/profile`.
2. **User Profile Page** — A redesigned full profile page (accessible from the profile view panel) following the reference design with banner, avatar, tabs (About / Posts / Insights), and editable sections.
3. **Onboarding removal as enforced wizard** — The staged onboarding wizard at `/onboarding` is no longer enforced after signup. Users go straight to `/dashboard`. Onboarding data (role, location, goals, industries) is collected optionally via the profile editing experience.
4. **Singleton database client** — Ensure a single Prisma client instance is used across the Express server.

---

## 1. Singleton Database Client

### Current State

`server/db.ts` already exports a single `PrismaClient` instance:

```ts
// server/db.ts
import pg from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });
export default prisma;
```

### Required Changes

Add a global singleton guard to prevent multiple instances during hot-reload in development:

```ts
// server/db.ts
import 'dotenv/config';
import pg from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client';

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createPrismaClient(): PrismaClient {
  const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
  const adapter = new PrismaPg(pool);
  return new PrismaClient({ adapter });
}

const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

export default prisma;
```

All server modules (`server/index.ts`, `server/auth.ts`) already import from `./db` — no changes needed there.

---

## 2. Auth Flow Changes — Remove Enforced Onboarding

### Current Behavior (AuthGuard)

`components/providers/AuthGuard.tsx` currently forces users to `/onboarding` if `onboardingStatus !== 'completed'`:

```ts
// Current logic
if (user && (pathname === '/login' || pathname === '/signup')) {
  if (user.onboardingStatus === 'completed') router.replace('/dashboard');
  else router.replace('/onboarding');
}
```

### New Behavior

After signup/login, all users go to `/dashboard` regardless of onboarding status. The `/onboarding` route remains accessible but is not enforced.

#### File: `components/providers/AuthGuard.tsx`

```tsx
const PUBLIC_PATHS = ['/login', '/signup', '/'];

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) return;
    const isPublic = PUBLIC_PATHS.some(p => pathname === p || pathname.startsWith(p + '?'));

    if (!user && !isPublic) {
      router.replace('/login');
    } else if (user && (pathname === '/login' || pathname === '/signup' || pathname === '/')) {
      router.replace('/dashboard');
    }
  }, [user, loading, pathname, router]);

  // ... loading spinner unchanged
}
```

Key changes:
- Remove `/onboarding` from `PUBLIC_PATHS` (it now requires auth like any other page)
- Remove all `onboardingStatus` checks — always redirect to `/dashboard`

#### File: `server/auth.ts` — verifyOtp

New accounts are created with `onboardingStatus: 'required'` (unchanged). The status still exists in the DB for tracking profile completeness, but the frontend no longer gates on it.

No server changes needed.

---

## 3. Profile View — Slide-Over Panel

### Design Reference (Image 2)

A dark-themed slide-over drawer that appears from the right when the user taps their avatar in the Header. Contains:

- Close button (X) top-left
- User avatar + full name at top
- Divider
- Navigation menu items (vertically stacked):
  - Notifications (with unread badge count)
  - Saved
  - Job applications
  - Employers
  - QR code for events
  - *(divider)*
  - Career interests
  - Notification settings
  - Account settings
  - School connection
  - *(divider)*
  - Help Center
  - Sign out

### Component: `components/layout/ProfileDrawer.tsx`

```
Props:
  isOpen: boolean
  onClose: () => void
```

#### Behavior
- Slides in from the right with a backdrop overlay (semi-transparent black)
- Backdrop click closes the drawer
- Escape key closes the drawer
- Uses `framer-motion` for slide animation (AnimatePresence + motion.div)
- Dark background: `#1A1D21` (matches app dark theme)
- Menu items are `<button>` or `<Link>` elements
- Notification badge pulls from auth context or a notification count API
- "Sign out" calls `useAuth().logout()` then redirects to `/login`

#### Menu Item Routing

| Menu Item | Route / Action |
|---|---|
| Notifications | `/notifications` |
| Saved | `/saved` (new page, or section of profile) |
| Job applications | `/applications` (new page) |
| Employers | `/search?type=employers` |
| QR code for events | Modal or `/profile/qr` |
| Career interests | Opens edit modal or navigates to profile edit |
| Notification settings | `/settings/notifications` (new page) |
| Account settings | `/settings/account` (new page) |
| School connection | `/settings/school` (new page) |
| Help Center | External link or `/help` |
| Sign out | `logout()` → `/login` |

#### New API Endpoints Needed

| Endpoint | Method | Purpose |
|---|---|---|
| `GET /api/notifications/:profileId/unread-count` | GET | Returns `{ count: number }` for badge |
| `GET /api/saved/:profileId` | GET | Already exists |
| `GET /api/applications/profile/:profileId` | GET | Already exists |

### Header Changes

#### File: `components/layout/Header.tsx`

Currently the avatar button navigates to `/profile`:
```tsx
<button onClick={() => router.push('/profile')}>
```

Change to toggle the ProfileDrawer:
```tsx
// Header now manages drawer state
const [drawerOpen, setDrawerOpen] = useState(false);

// Avatar button
<button onClick={() => setDrawerOpen(true)}>
  {avatarInitial}
  {notificationCount > 0 && <span>...</span>}
</button>

// Render drawer
<ProfileDrawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} />
```

The Header should also accept the user's initials and notification count from auth context rather than hardcoded defaults. Update the Header to consume `useAuth()`:

```tsx
const { user } = useAuth();
const initial = user?.firstName?.[0] || 'U';
```

---

## 4. User Profile Page — Redesign

### Design Reference (Image 3)

Full-screen profile page with:

- Back button (top-left) + Edit icon (top-right)
- Colorful banner image (abstract geometric pattern — teal/purple/yellow)
- Large circular avatar overlapping the banner (with initials)
- Name + edit icon
- Organization · Title
- Follower/following counts
- Tab bar: About | Posts | Insights
- "Add section" button
- "Looking for" section with chips (job type, role, location)
- "Summary" section with bio text
- Additional sections: Experience, Education, Skills, Certifications

### Route

Keep existing route: `/profile`

The profile page is now accessed from the ProfileDrawer by tapping the user's avatar/name row at the top of the drawer.

### Component Structure

```
app/profile/page.tsx (server component wrapper)
  └── ProfileClient.tsx (client component)
        ├── ProfileBanner (banner + avatar)
        ├── ProfileInfo (name, title, org, followers)
        ├── ProfileTabs (About | Posts | Insights)
        ├── AboutTab
        │     ├── LookingForSection
        │     ├── SummarySection
        │     ├── ExperienceSection
        │     ├── EducationSection
        │     ├── SkillsSection
        │     └── CertificationsSection
        ├── PostsTab
        └── InsightsTab
```

### Data Requirements

The profile page needs the full user profile. The existing `GET /api/profiles/:id` endpoint already returns all needed data with includes.

#### API Client Function: `lib/api.ts`

Add a new `fetchFullProfile(profileId: string)` function:

```ts
export async function fetchFullProfile(profileId: string) {
  const p = await get<any>(`/api/profiles/${profileId}`);
  return {
    id: p.id,
    email: p.email,
    firstName: p.firstName,
    lastName: p.lastName,
    phone: p.phone,
    avatar: p.avatar,
    role: p.role,
    onboardingStatus: p.onboardingStatus,
    profileCompletion: p.profileCompletion,
    headline: p.jobSeekerProfile?.headline || '',
    bio: p.jobSeekerProfile?.bio || '',
    locationCity: p.jobSeekerProfile?.locationCity || '',
    locationState: p.jobSeekerProfile?.locationState || '',
    currentGoal: p.jobSeekerProfile?.currentGoal || '',
    goalSalary: p.jobSeekerProfile?.goalSalary || '',
    skills: (p.skills || []).map((us: any) => ({
      id: us.skill.id,
      name: us.skill.name,
      category: us.skill.category,
      level: us.level,
      verified: us.verified,
    })),
    experiences: p.experiences || [],
    education: p.education || [],
    certifications: p.certifications || [],
    preferences: p.preferences || null,
    notificationSettings: p.notificationSettings || null,
    // Counts — need new endpoints or include in profile response
    followerCount: 0,
    followingCount: 0,
  };
}
```

### New API Endpoints for Profile Editing

| Endpoint | Method | Body | Purpose |
|---|---|---|---|
| `PATCH /api/profiles/:id` | PATCH | `{ firstName, lastName, phone, avatar }` | Update basic profile info |
| `PATCH /api/profiles/:id/job-seeker` | PATCH | `{ headline, bio, locationCity, locationState, locationZip, currentGoal, goalSalary }` | Update job seeker profile |
| `PUT /api/profiles/:id/preferences` | PUT | `{ preferredCities, industries, goals, roleInterests }` | Update preferences (career interests) |
| `PUT /api/profiles/:id/notification-settings` | PUT | `{ jobMatches, eventReminders, pathwayUpdates, messages, marketing }` | Update notification prefs |
| `POST /api/profiles/:id/skills` | POST | `{ skillId, level }` | Add a skill |
| `DELETE /api/profiles/:id/skills/:skillId` | DELETE | — | Remove a skill |
| `POST /api/profiles/:id/experience` | POST | `{ title, company, ... }` | Add experience |
| `PATCH /api/profiles/:id/experience/:expId` | PATCH | `{ title, company, ... }` | Edit experience |
| `DELETE /api/profiles/:id/experience/:expId` | DELETE | — | Remove experience |
| `POST /api/profiles/:id/education` | POST | `{ institution, degree, field, ... }` | Add education |
| `PATCH /api/profiles/:id/education/:eduId` | PATCH | `{ institution, degree, field, ... }` | Edit education |
| `DELETE /api/profiles/:id/education/:eduId` | DELETE | — | Remove education |
| `POST /api/profiles/:id/certifications` | POST | `{ name, issuer, issueDate, ... }` | Add certification |
| `DELETE /api/profiles/:id/certifications/:certId` | DELETE | — | Remove certification |

All mutation endpoints must use `requireAuth` middleware and verify `req.user.profileId === req.params.id`.

### Profile Banner

The banner is a decorative element. Options:
- Use a CSS gradient or SVG pattern (teal/purple/yellow geometric shapes matching the reference)
- Allow users to upload a custom banner later (not MVP)

For MVP, generate a deterministic colorful banner using CSS:

```css
.profile-banner {
  height: 140px;
  background: linear-gradient(135deg, #14A3A8 0%, #00BCD4 25%, #E040FB 50%, #FFD54F 75%, #14A3A8 100%);
  position: relative;
}
```

### Profile Tabs

Use client-side tab state (no route changes):

```tsx
const [activeTab, setActiveTab] = useState<'about' | 'posts' | 'insights'>('about');
```

- About tab: Shows all profile sections (looking for, summary, experience, education, skills, certifications)
- Posts tab: Shows user's posts (from `GET /api/posts/:profileId` — new endpoint)
- Insights tab: Shows profile views count, search appearances (from `GET /api/profiles/:id/insights` — new endpoint)

### Edit Modals

Each section has an edit icon (pencil). Tapping it opens an inline edit form or a bottom-sheet modal. For MVP, use inline editing with save/cancel buttons.

---

## 5. Onboarding Data Migration to Profile

The onboarding wizard collected:
- Role (user, employer, training provider)
- Location (preferred cities, travel distance)
- Goals (higher pay, flexible hours, etc.)
- Industries (healthcare, technology, etc.)

These map to existing DB tables:
- Role → `profiles.role`
- Location → `job_seeker_profiles.location_city/state` + `user_preferences.preferred_cities`
- Goals → `user_preferences.goals`
- Industries → `user_preferences.industries`

In the new flow, this data is collected through:
1. "Career interests" menu item in ProfileDrawer → opens a preferences editor
2. Profile page "Looking for" section → edit job type preferences, role, location
3. Profile page "About" tab sections → edit bio, experience, education, skills

The `/onboarding` page can be repurposed as an optional "Complete your profile" guided flow accessible from the profile page when `profileCompletion < 100`.

---

## 6. Mock Data Updates

### File: `lib/mock-data.ts`

Add mock data for the new profile view:

```ts
export const mockFullProfile = {
  ...mockProfile,
  id: 'mock-user-1',
  email: 'seeker@gmail.com',
  firstName: 'Maria',
  lastName: 'Gonzalez',
  phone: '(956) 555-0123',
  avatar: null,
  role: 'job_seeker' as UserRole,
  onboardingStatus: 'completed' as OnboardingStatus,
  headline: 'Student at UTRGV',
  bio: 'Aspiring data analyst with a passion for turning numbers into insights. Currently studying at UTRGV with a focus on business analytics.',
  locationCity: 'Edinburg',
  locationState: 'TX',
  currentGoal: 'Data Analyst',
  goalSalary: '$45k - $60k',
  experiences: [
    {
      id: 'exp-1',
      title: 'Retail Associate',
      company: 'Target',
      locationCity: 'McAllen',
      locationState: 'TX',
      startDate: '2023-06-01',
      endDate: null,
      isCurrent: true,
      description: 'Customer service and inventory management',
    },
  ],
  education: [
    {
      id: 'edu-1',
      institution: 'UTRGV',
      degree: 'Bachelor of Science',
      field: 'Business Analytics',
      startDate: '2022-08-01',
      endDate: null,
      isCurrent: true,
    },
  ],
  certifications: [],
  preferences: {
    preferredCities: ['McAllen', 'Edinburg', 'Mission'],
    industries: ['Technology', 'Healthcare'],
    goals: ['Higher Pay', 'Career Growth'],
    roleInterests: ['Data Analyst', 'Business Analyst'],
  },
  followerCount: 0,
  followingCount: 0,
};

export const mockProfileMenuItems = {
  unreadNotifications: 3,
  savedCount: 5,
  applicationCount: 2,
};
```

---

## 7. New Pages / Routes Summary

| Route | Purpose | Priority |
|---|---|---|
| `/profile` | Redesigned full profile page | P0 |
| `/saved` | Saved items list (jobs, events, training) | P1 |
| `/applications` | Job applications list | P1 |
| `/settings/notifications` | Notification preferences | P2 |
| `/settings/account` | Account settings (email, phone, password) | P2 |
| `/help` | Help center | P2 |

---

## 8. New Backend Endpoints Summary

All endpoints below should be added to `server/index.ts` and use the singleton `prisma` client from `server/db.ts`.

### Profile Mutations

```ts
// Update basic profile
app.patch('/api/profiles/:id', requireAuth, async (req, res) => {
  if (req.user?.profileId !== req.params.id) return res.status(403).json({ error: 'Forbidden' });
  const { firstName, lastName, phone, avatar } = req.body;
  const profile = await prisma.profile.update({
    where: { id: req.params.id },
    data: { firstName, lastName, phone, avatar },
  });
  res.json(profile);
});

// Update job seeker profile
app.patch('/api/profiles/:id/job-seeker', requireAuth, async (req, res) => {
  if (req.user?.profileId !== req.params.id) return res.status(403).json({ error: 'Forbidden' });
  const data = req.body; // { headline, bio, locationCity, locationState, locationZip, currentGoal, goalSalary }
  const jsp = await prisma.jobSeekerProfile.upsert({
    where: { profileId: req.params.id },
    create: { profileId: req.params.id, ...data },
    update: data,
  });
  res.json(jsp);
});

// Update preferences
app.put('/api/profiles/:id/preferences', requireAuth, async (req, res) => {
  if (req.user?.profileId !== req.params.id) return res.status(403).json({ error: 'Forbidden' });
  const { preferredCities, preferredZips, industries, goals, roleInterests } = req.body;
  const prefs = await prisma.userPreferences.upsert({
    where: { profileId: req.params.id },
    create: { profileId: req.params.id, preferredCities: preferredCities || [], preferredZips: preferredZips || [], industries: industries || [], goals: goals || [], roleInterests: roleInterests || [] },
    update: { preferredCities, preferredZips, industries, goals, roleInterests },
  });
  res.json(prefs);
});

// Update notification settings
app.put('/api/profiles/:id/notification-settings', requireAuth, async (req, res) => {
  if (req.user?.profileId !== req.params.id) return res.status(403).json({ error: 'Forbidden' });
  const settings = await prisma.notificationSettings.upsert({
    where: { profileId: req.params.id },
    create: { profileId: req.params.id, ...req.body },
    update: req.body,
  });
  res.json(settings);
});
```

### Skills CRUD

```ts
app.post('/api/profiles/:id/skills', requireAuth, async (req, res) => {
  if (req.user?.profileId !== req.params.id) return res.status(403).json({ error: 'Forbidden' });
  const { skillId, level } = req.body;
  const userSkill = await prisma.userSkill.create({
    data: { profileId: req.params.id, skillId, level: level || 'beginner' },
    include: { skill: true },
  });
  res.status(201).json(userSkill);
});

app.delete('/api/profiles/:id/skills/:skillId', requireAuth, async (req, res) => {
  if (req.user?.profileId !== req.params.id) return res.status(403).json({ error: 'Forbidden' });
  await prisma.userSkill.delete({
    where: { profileId_skillId: { profileId: req.params.id, skillId: req.params.skillId } },
  });
  res.status(204).end();
});
```

### Experience CRUD

```ts
app.post('/api/profiles/:id/experience', requireAuth, async (req, res) => {
  if (req.user?.profileId !== req.params.id) return res.status(403).json({ error: 'Forbidden' });
  const exp = await prisma.experience.create({ data: { profileId: req.params.id, ...req.body } });
  res.status(201).json(exp);
});

app.patch('/api/profiles/:id/experience/:expId', requireAuth, async (req, res) => {
  if (req.user?.profileId !== req.params.id) return res.status(403).json({ error: 'Forbidden' });
  const exp = await prisma.experience.update({ where: { id: req.params.expId }, data: req.body });
  res.json(exp);
});

app.delete('/api/profiles/:id/experience/:expId', requireAuth, async (req, res) => {
  if (req.user?.profileId !== req.params.id) return res.status(403).json({ error: 'Forbidden' });
  await prisma.experience.delete({ where: { id: req.params.expId } });
  res.status(204).end();
});
```

### Education CRUD

```ts
app.post('/api/profiles/:id/education', requireAuth, async (req, res) => {
  if (req.user?.profileId !== req.params.id) return res.status(403).json({ error: 'Forbidden' });
  const edu = await prisma.education.create({ data: { profileId: req.params.id, ...req.body } });
  res.status(201).json(edu);
});

app.patch('/api/profiles/:id/education/:eduId', requireAuth, async (req, res) => {
  if (req.user?.profileId !== req.params.id) return res.status(403).json({ error: 'Forbidden' });
  const edu = await prisma.education.update({ where: { id: req.params.eduId }, data: req.body });
  res.json(edu);
});

app.delete('/api/profiles/:id/education/:eduId', requireAuth, async (req, res) => {
  if (req.user?.profileId !== req.params.id) return res.status(403).json({ error: 'Forbidden' });
  await prisma.education.delete({ where: { id: req.params.eduId } });
  res.status(204).end();
});
```

### Certifications CRUD

```ts
app.post('/api/profiles/:id/certifications', requireAuth, async (req, res) => {
  if (req.user?.profileId !== req.params.id) return res.status(403).json({ error: 'Forbidden' });
  const cert = await prisma.certification.create({ data: { profileId: req.params.id, ...req.body } });
  res.status(201).json(cert);
});

app.delete('/api/profiles/:id/certifications/:certId', requireAuth, async (req, res) => {
  if (req.user?.profileId !== req.params.id) return res.status(403).json({ error: 'Forbidden' });
  await prisma.certification.delete({ where: { id: req.params.certId } });
  res.status(204).end();
});
```

### Notification Unread Count

```ts
app.get('/api/notifications/:profileId/unread-count', async (req, res) => {
  const count = await prisma.notification.count({
    where: { profileId: req.params.profileId, readAt: null },
  });
  res.json({ count });
});
```

### Posts (for profile Posts tab)

```ts
app.get('/api/posts/:profileId', async (req, res) => {
  const posts = await prisma.post.findMany({
    where: { profileId: req.params.profileId },
    orderBy: { createdAt: 'desc' },
  });
  res.json(posts);
});

app.post('/api/posts', requireAuth, async (req, res) => {
  const post = await prisma.post.create({
    data: { profileId: req.user!.profileId, ...req.body },
  });
  res.status(201).json(post);
});
```

### Profile Insights (for Insights tab)

```ts
app.get('/api/profiles/:id/insights', requireAuth, async (req, res) => {
  if (req.user?.profileId !== req.params.id) return res.status(403).json({ error: 'Forbidden' });
  const viewCount = await prisma.profileView.count({
    where: { viewedProfileId: req.params.id },
  });
  const recentViews = await prisma.profileView.findMany({
    where: { viewedProfileId: req.params.id },
    orderBy: { viewedAt: 'desc' },
    take: 10,
    include: { viewer: { select: { id: true, firstName: true, lastName: true, avatar: true } } },
  });
  res.json({ viewCount, recentViews });
});
```

---

## 9. Design Tokens & Styling

### ProfileDrawer Theme (Dark)

```
Background: #1A1D21
Text primary: #FFFFFF
Text secondary: #9CA3AF
Divider: #2D3139
Menu item hover: #2D3139
Badge (notifications): #DC2626
Badge text: #FFFFFF
Close button: #6B7280 on hover #FFFFFF
```

### Profile Page Theme

```
Banner height: 140px
Banner gradient: linear-gradient(135deg, #14A3A8, #00BCD4, #E040FB, #FFD54F)
Avatar size: 80px (overlaps banner by 40px)
Avatar background: var(--color-primary)
Avatar text: #FFFFFF, 24px, font-weight 700
Name: 22px, font-weight 700
Subtitle (org · title): 14px, color var(--color-neutral-600)
Tab bar: border-bottom 2px, active tab uses var(--color-neutral-900)
Section headers: 16px, font-weight 600
Chip/tag: padding 6px 14px, border-radius 9999px, bg var(--color-neutral-100)
Edit icon: Pencil icon, 20px, color var(--color-neutral-500)
```

---

## 10. Implementation Order

### Phase 1 — Core Infrastructure
1. Update `server/db.ts` with singleton guard
2. Update `AuthGuard` to remove onboarding enforcement
3. Add profile mutation endpoints to `server/index.ts`

### Phase 2 — Profile Drawer
4. Create `ProfileDrawer` component
5. Update `Header` to open drawer instead of navigating to `/profile`
6. Wire drawer menu items to routes
7. Add notification unread count endpoint + badge

### Phase 3 — Profile Page Redesign
8. Create `ProfileClient.tsx` with banner, avatar, tabs
9. Implement About tab with all sections
10. Add inline edit forms for each section
11. Wire edit forms to new PATCH/POST/DELETE endpoints
12. Add `fetchFullProfile` to `lib/api.ts`
13. Update mock data for full profile

### Phase 4 — Supporting Pages
14. Create `/saved` page
15. Create `/applications` page
16. Create `/settings/notifications` page
17. Create `/settings/account` page

### Phase 5 — Polish
18. Add Posts tab with post creation
19. Add Insights tab with view analytics
20. Repurpose `/onboarding` as optional "Complete your profile" prompt
21. Update `profileCompletion` calculation on the server when profile data changes

---

## 11. File Change Summary

| File | Action | Description |
|---|---|---|
| `server/db.ts` | Modify | Add singleton guard for dev hot-reload |
| `components/providers/AuthGuard.tsx` | Modify | Remove onboarding enforcement |
| `components/layout/Header.tsx` | Modify | Open ProfileDrawer instead of navigating to /profile |
| `components/layout/ProfileDrawer.tsx` | Create | New slide-over drawer component |
| `app/profile/page.tsx` | Rewrite | New profile page with banner, tabs, sections |
| `app/profile/ProfileClient.tsx` | Create | Client component for profile page |
| `lib/api.ts` | Modify | Add fetchFullProfile + profile mutation functions |
| `lib/mock-data.ts` | Modify | Add mockFullProfile data |
| `server/index.ts` | Modify | Add all new CRUD endpoints |
| `components/index.ts` | Modify | Export ProfileDrawer |
| `app/saved/page.tsx` | Create | Saved items page |
| `app/applications/page.tsx` | Create | Job applications page |
| `app/settings/notifications/page.tsx` | Create | Notification settings page |
| `app/settings/account/page.tsx` | Create | Account settings page |
