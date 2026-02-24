---
inclusion: auto
---

# Messaging Architecture (Cross-Platform, Multi-Portal)

This project implements real person-to-person messaging across three portals (user mobile, employer web, trainer web) using a shared Express API backed by Prisma `Conversation` and `Message` models.

## Core Principle: Person-to-Person Only

All messaging is between two `Profile` records. There is no concept of messaging an "organization" — when a user messages about a job, the recipient is a designated org member (recruiter/admin/owner), resolved via `GET /api/organizations/:id/contact`.

## Data Model

```
Conversation {
  participantAId  (Profile UUID, always the lexicographically smaller ID)
  participantBId  (Profile UUID, always the lexicographically larger ID)
  @@unique([participantAId, participantBId])
}

Message {
  conversationId, senderId, recipientId, text, readAt
}
```

The unique constraint on `[participantAId, participantBId]` with sorted IDs ensures exactly one conversation per pair of users regardless of who initiates.

## API Endpoints (server/index.ts)

| Endpoint | Auth | Purpose |
|----------|------|---------|
| `GET /api/conversations` | Required | List conversations for authenticated user |
| `POST /api/conversations` | Required | Get or create conversation (`{ participantId }`) |
| `GET /api/conversations/:id` | Required | Get conversation with participant details |
| `GET /api/conversations/:id/messages` | Required | Fetch messages + mark unread as read |
| `POST /api/conversations/:id/messages` | Required | Send message (`{ text }`) |
| `GET /api/organizations/:id/contact` | Public | Find org contact (recruiter > admin > owner > any member) |
| `GET /api/profiles/search/job-seekers` | Required | Search users by name/headline/email |

## API Client Functions (lib/api.ts)

- `fetchConversations()` — list user's conversations with `otherParticipant`, `lastMessage`, `unread`
- `getOrCreateConversation(participantId)` — POST to get/create, returns `{ id }`
- `fetchConversation(id)` — GET with `participantA`, `participantB` includes
- `fetchConversationMessages(conversationId)` — GET messages array
- `sendMessage(conversationId, text)` — POST, returns created message
- `fetchOrgContact(orgId)` — GET designated contact profile for an org
- `searchJobSeekers(query?)` — GET user profiles for employer outreach
- `fetchMessages()` — Legacy compat wrapper over `fetchConversations()`

## Conversation Initiation Flows

### User → Org Recruiter (from job detail)
```
1. fetchOrgContact(job.company.id)  → gets recruiter profile
2. getOrCreateConversation(contact.id)  → gets/creates conversation
3. navigateToChat(conv.id)  → opens chat page
```
Used in: `app/job-detail/page.tsx`, `app/jobs/[id]/JobDetailClient.tsx`

### Employer → User (from applicant lists)
```
1. getOrCreateConversation(applicantProfileId)  → gets/creates conversation
2. navigateToChat(conv.id)  → opens chat page
```
Used in: `app/org/applicants/page.tsx`, `app/org/jobs/[id]/applicants/JobApplicantsClient.tsx`

### Employer → User (from candidate search)
```
1. searchJobSeekers(query)  → search results
2. getOrCreateConversation(profileId)  → gets/creates conversation
3. navigateToChat(conv.id)  → opens chat page
```
Used in: `app/org/candidates/page.tsx`

## Portal-Specific Chat Implementations

### User (Mobile — Capacitor iOS)
- **Inbox**: `app/messages/page.tsx` — conversation list, taps navigate to chat
- **Chat**: `app/chat/page.tsx` — flat route using `?id={conversationId}` query param
- Navigation: `navigateToChat(convId)` → `router.push('/chat/?id=xxx')`
- Uses `useSearchParams()` with fallback to `window.location.search` parsing
- Wrapped in `<Suspense>` because `useSearchParams` requires it in static export
- Polls for new messages every 5 seconds

### Employer (Web — DesktopShell layout)
- **Messages**: `app/org/messages/page.tsx` — split-pane (conversation list + inline chat)
- Does NOT navigate away from `/org/messages` — chat loads inline in the right panel
- This is critical: navigating to `/chat/` would leave the org layout/sidebar context
- Uses `useRef` for active conversation tracking across async boundaries
- Polls for new messages every 5 seconds

### Why Two Different Patterns
The user portal uses mobile-first full-screen navigation (`/chat/?id=xxx`). The employer portal uses a desktop split-pane because the `DesktopShell` layout with sidebar must be preserved — navigating to `/chat/` would exit the `/org/` route tree and lose the sidebar.

## Critical Rules

### 1. NEVER navigate org users to `/chat/`
Org portal pages live under `/org/` which renders inside `DesktopShell` with the sidebar. Navigating to `/chat/` exits this layout. The org messages page must handle chat inline.

Exception: `app/org/applicants/page.tsx` and `app/org/jobs/[id]/applicants/` currently use `navigateToChat()` which goes to `/chat/`. This works but loses the sidebar. A future improvement would be to navigate to `/org/messages?open={convId}` instead.

### 2. Conversation creation MUST sort participant IDs
The `POST /api/conversations` endpoint sorts `[myId, participantId]` before querying/creating to match the unique constraint `@@unique([participantAId, participantBId])`. Client code should always use `getOrCreateConversation(participantId)` and never construct conversations manually.

### 3. Job detail pages MUST include `company.id` in the response
`fetchJobDetail()` in `lib/api.ts` maps `j.organization?.id` to `company.id` so the "Message" button can call `fetchOrgContact(company.id)`. If this field is missing, the messaging button silently fails.

### 4. Org contact endpoint falls back gracefully
`GET /api/organizations/:id/contact` tries recruiter/admin/owner first, then falls back to any org member. Returns 404 only if the org has zero members. The client should handle 404 with a user-friendly message.

### 5. Message polling uses refs for stale closure safety
Both chat implementations use `useRef` to track the active conversation ID. Poll callbacks check `activeConvRef.current === convId` before updating state to prevent stale closures from overwriting messages for a different conversation.

### 6. `useSearchParams()` requires `<Suspense>` in static export
The `/chat/` page wraps its inner component in `<Suspense>` because `useSearchParams()` suspends during static generation. Without this, the build fails.

## File Map

| File | Role |
|------|------|
| `server/index.ts` | All messaging API routes |
| `lib/api.ts` | Client-side API functions |
| `lib/navigation.ts` | `navigateToChat(convId)` helper |
| `app/messages/page.tsx` | User conversation list |
| `app/chat/page.tsx` | User chat (flat route, `?id=`) |
| `app/org/messages/page.tsx` | Employer split-pane messages |
| `app/org/candidates/page.tsx` | Employer candidate search + message |
| `app/org/applicants/page.tsx` | Employer applicant list + message |
| `app/job-detail/page.tsx` | User "Message" button |
| `app/jobs/[id]/JobDetailClient.tsx` | User "Message" button (dynamic route) |
| `app/org/jobs/[id]/applicants/` | Employer per-job applicant message |
| `prisma/schema.prisma` | `Conversation` and `Message` models |

## Build & Verify

```bash
pnpm build:web          # Verify static export compiles
pnpm build:mobile       # Verify mobile build
npx cap sync ios        # Sync to iOS project
# Restart server: tsx server/index.ts
```
