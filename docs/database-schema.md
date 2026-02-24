# RGV Pathways — Database Schema Documentation

Target: **Supabase (PostgreSQL)** via **Prisma ORM**

---

## Design Decisions & Rationale

### 1. Unified Organization Model

The notes described separate concepts for employers, training providers, and event facilitators. Rather than three separate tables, we use a single `organizations` table with an `org_types` array enum (`employer`, `training_provider`, `event_facilitator`). An org can be multiple types simultaneously — e.g., a university that is both a training provider and an event facilitator.

**Why:** Avoids data duplication, simplifies member management, and reflects reality where organizations wear multiple hats.

### 2. Feature Flags Replace Config Tables

The notes mentioned in-app job applications as an optional employer feature. Instead of a separate `org_features` table, this is a boolean column (`enable_in_app_applications`) on the `organizations` table. Additional feature flags can be added as columns — they're cheap and queryable.

**Why:** A dedicated feature-flag table adds join overhead for what amounts to a handful of booleans. If the flag count grows past ~10, we can revisit.

### 3. Training Provider Approval

The notes require training providers to be approved. This is handled by `training_provider_status` (enum: `pending`, `approved`, `rejected`, `suspended`) on the `organizations` table, only relevant when `org_types` includes `training_provider`.

**Why:** Keeps approval state co-located with the org rather than in a separate workflow table.

### 4. Pathways: Template + User Progress

The notes say pathways are managed by app developers/admins. The schema separates:
- `pathway_templates` + `pathway_template_steps` — admin-curated career tracks
- `user_pathways` — a user adopting a template
- `user_pathway_step_progress` — per-step completion tracking with status (`completed`, `current`, `upcoming`, `goal`)

**Why:** Templates are reusable across users. User progress is independent and can diverge from the template over time.

### 5. Skills as a First-Class Entity

Skills have their own table with `category` enum and optional self-referencing `parent_id` for dependencies. Junction tables (`user_skills`, `job_skills`, `training_skills`) connect them to users, jobs, and training programs.

**Why:** Enables skill-based matching (job match scores), skill gap analysis, and training recommendations — all core to the platform.

### 6. Messaging via Conversations

Rather than a flat messages table, we use `conversations` (two participants) + `messages`. This supports the inbox list view and individual chat threads the UI already renders.

**Why:** The existing UI shows an inbox of conversations with last-message previews, then drills into a chat thread. This structure maps directly.

### 7. Events Owned by Organizations

The notes specify events are managed/created by organizations only. The `events` table has an `org_id` FK. Users interact via `event_rsvps`.

**Why:** Enforces the business rule at the data level. Individual users cannot create events.

### 8. Job Applications as In-App Feature

Added `job_applications` table with status tracking (`submitted`, `reviewed`, `interview`, `offered`, `rejected`, `withdrawn`). The org-level `enable_in_app_applications` flag controls whether the apply button triggers the in-app modal or an external link.

### 9. Provider Ratings

`provider_ratings` lets organizations rate training providers and optionally specific programs. This supports the requirement that employers can classify/valuate training providers.

### 10. Posts & Feed

`posts` table with `visibility` enum (`public`, `private`, `connections`) supports the content feed requirement. Kept minimal — can be extended with likes/comments later.

### 11. Profile Insights

`profile_views` tracks who viewed a profile and when, supporting the insights feature (profile views count).


---

## Tables Removed or Merged from Initial Notes

| Original Table | Decision | Reason |
|---|---|---|
| `skills_template` | **Merged into `skills`** | The template concept was redundant — `skills` is the canonical list. Categories are an enum, not a junction table. |
| `user_preferences.search_radius_miles` | **Dropped** | Marked as optional add-on for MVP in the notes. Can be added later. |
| `user_preferences.role_interest` | **Renamed to `role_interests` (array)** | Supports multiple interests, not just one. |

## Tables Added Beyond Initial Notes

| Table | Purpose |
|---|---|
| `job_applications` | In-app application tracking with status workflow |
| `conversations` + `messages` | Structured messaging between any user types |
| `event_rsvps` | User RSVP tracking for events |
| `org_followers` | Job seekers following employers/orgs |
| `provider_ratings` | Employer ratings of training providers |
| `posts` | Public/private content feed |
| `profile_views` | Profile insight analytics |
| `notification_settings` | Per-user notification preferences |
| `user_pathway_step_progress` | Individual step completion within adopted pathways |
| `training_related_jobs` | Links training programs to relevant job postings |
| `certifications` | User certification records |
| `education` | User education history |

---

## Entity Relationship Summary

```
Profile (user)
  ├── JobSeekerProfile (1:1, optional)
  ├── UserPreferences (1:1, optional)
  ├── NotificationSettings (1:1, optional)
  ├── UserSkill[] ──→ Skill
  ├── Experience[]
  ├── Education[]
  ├── Certification[]
  ├── OrganizationMember[] ──→ Organization
  ├── OrgFollower[] ──→ Organization
  ├── UserPathway[] ──→ PathwayTemplate
  │     └── UserPathwayStepProgress[]
  ├── JobApplication[] ──→ Job
  ├── SavedItem[] (polymorphic: job/event/training/pathway)
  ├── Notification[]
  ├── Conversation[] ──→ Message[]
  ├── Post[]
  ├── EventRsvp[] ──→ Event
  └── ProfileView[] (viewed + viewer)

Organization
  ├── OrganizationMember[] ──→ Profile
  ├── OrgFollower[] ──→ Profile
  ├── Job[]
  │     ├── JobSkill[] ──→ Skill
  │     ├── JobApplication[] ──→ Profile
  │     └── TrainingRelatedJob[] ──→ TrainingProgram
  ├── Event[]
  │     └── EventRsvp[] ──→ Profile
  ├── TrainingProgram[]
  │     ├── TrainingSkill[] ──→ Skill
  │     └── TrainingRelatedJob[] ──→ Job
  └── ProviderRating[]

PathwayTemplate (admin-managed)
  ├── PathwayTemplateStep[]
  └── UserPathway[] ──→ Profile
```

---

## Enum Reference

| Enum | Values | Used By |
|---|---|---|
| `UserRole` | `job_seeker`, `employer`, `training_provider`, `admin` | `profiles.role` |
| `OrgType` | `employer`, `training_provider`, `event_facilitator` | `organizations.org_types` |
| `OrgMemberRole` | `owner`, `admin`, `recruiter`, `manager`, `poster`, `member` | `organization_members.role` |
| `JobType` | `full_time`, `part_time`, `contract`, `internship`, `temporary` | `jobs.type` |
| `WorkSetting` | `on_site`, `hybrid`, `remote` | `jobs.work_setting` |
| `JobStatus` | `draft`, `published`, `closed`, `archived` | `jobs.status` |
| `SalaryPeriod` | `hourly`, `yearly` | `jobs.salary_period` |
| `SkillCategory` | `technical`, `soft`, `certification`, `language`, `tool` | `skills.category` |
| `SkillLevel` | `beginner`, `intermediate`, `advanced`, `expert` | `user_skills.level` |
| `TrainingMode` | `online`, `in_person`, `hybrid` | `training_programs.mode` |
| `DurationUnit` | `days`, `weeks`, `months` | `training_programs.duration_unit` |
| `TrainingProviderStatus` | `pending`, `approved`, `rejected`, `suspended` | `organizations.training_provider_status` |
| `EventCategory` | `networking`, `career_fair`, `workshop`, `seminar`, `meetup` | `events.category` |
| `PathwayStepType` | `foundation`, `training`, `job`, `goal` | `pathway_template_steps.type` |
| `PathwayStepStatus` | `completed`, `current`, `upcoming`, `goal` | `user_pathway_step_progress.status` |
| `UserPathwayStatus` | `active`, `paused`, `completed`, `archived` | `user_pathways.status` |
| `ApplicationStatus` | `submitted`, `reviewed`, `interview`, `offered`, `rejected`, `withdrawn` | `job_applications.status` |
| `NotificationType` | `job_match`, `event`, `pathway`, `message`, `application`, `system` | `notifications.type` |
| `SavedItemType` | `job`, `event`, `training`, `pathway` | `saved_items.item_type` |
| `PostVisibility` | `public`, `private`, `connections` | `posts.visibility` |
| `OnboardingStatus` | `required`, `in_progress`, `completed`, `skipped` | `profiles.onboarding_status` |
