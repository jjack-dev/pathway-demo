import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import prisma from './db';
import { authMiddleware, requireAuth, sendOtp, verifyOtp, checkEmail, me, logout } from './auth';
import { logger } from './logger';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(authMiddleware);

// ── Request Logging Middleware ─────────────────────────────────────
app.use((req, res, next) => {
  const start = Date.now();
  const { method, originalUrl } = req;
  const userId = req.user?.profileId || 'anon';

  res.on('finish', () => {
    const duration = Date.now() - start;
    const level = res.statusCode >= 500 ? 'error' : res.statusCode >= 400 ? 'warn' : 'info';
    logger[level]('HTTP', `${method} ${originalUrl} ${res.statusCode} ${duration}ms`, {
      user: userId,
      ip: req.ip || req.socket.remoteAddress,
    });
  });

  next();
});

// ── Auth ──────────────────────────────────────────────────────────
app.post('/api/auth/send-otp', sendOtp);
app.post('/api/auth/verify-otp', verifyOtp);
app.post('/api/auth/check-email', checkEmail);
app.get('/api/auth/me', me);
app.post('/api/auth/logout', logout);

// ── Health ────────────────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// ── Profiles ──────────────────────────────────────────────────────
app.get('/api/profiles', async (_req, res) => {
  const profiles = await prisma.profile.findMany({
    include: { jobSeekerProfile: true, skills: { include: { skill: true } } },
  });
  res.json(profiles);
});

app.get('/api/profiles/:id', async (req, res) => {
  const profile = await prisma.profile.findUnique({
    where: { id: req.params.id },
    include: {
      jobSeekerProfile: true,
      preferences: true,
      skills: { include: { skill: true } },
      experiences: true,
      education: true,
      certifications: true,
      notificationSettings: true,
    },
  });
  if (!profile) return res.status(404).json({ error: 'Not found' });
  res.json(profile);
});

app.get('/api/profiles/email/:email', async (req, res) => {
  const profile = await prisma.profile.findUnique({
    where: { email: req.params.email },
    include: {
      jobSeekerProfile: true,
      preferences: true,
      skills: { include: { skill: true } },
      experiences: true,
      education: true,
      certifications: true,
    },
  });
  if (!profile) return res.status(404).json({ error: 'Not found' });
  res.json(profile);
});

// ── Skills ────────────────────────────────────────────────────────
app.get('/api/skills', async (_req, res) => {
  const skills = await prisma.skill.findMany({ orderBy: { name: 'asc' } });
  res.json(skills);
});

// ── Organizations ─────────────────────────────────────────────────
app.get('/api/organizations', async (_req, res) => {
  const orgs = await prisma.organization.findMany({
    include: { _count: { select: { jobs: true, events: true, trainingPrograms: true } } },
  });
  res.json(orgs);
});

app.get('/api/organizations/:id', async (req, res) => {
  const org = await prisma.organization.findUnique({
    where: { id: req.params.id },
    include: { jobs: true, events: true, trainingPrograms: true, members: { include: { profile: true } } },
  });
  if (!org) return res.status(404).json({ error: 'Not found' });
  res.json(org);
});

// ── Jobs ──────────────────────────────────────────────────────────
app.get('/api/jobs', async (req, res) => {
  const { status, type, city } = req.query;
  const where: any = {};
  // Default to published-only for public/seeker access; allow override via query param
  where.status = status ? status : 'published';
  if (type) where.type = type;
  if (city) where.locationCity = { contains: city as string, mode: 'insensitive' };

  const jobs = await prisma.job.findMany({
    where,
    include: {
      organization: { select: { id: true, name: true, logo: true, verified: true } },
      skills: { include: { skill: true } },
    },
    orderBy: { postedAt: 'desc' },
  });
  res.json(jobs);
});

app.get('/api/jobs/:id', async (req, res) => {
  const job = await prisma.job.findUnique({
    where: { id: req.params.id },
    include: {
      organization: true,
      skills: { include: { skill: true } },
      _count: { select: { applications: true } },
    },
  });
  if (!job) return res.status(404).json({ error: 'Not found' });
  res.json(job);
});

app.post('/api/jobs', async (req, res) => {
  const job = await prisma.job.create({ data: req.body });
  res.status(201).json(job);
});

// ── Job Applications ──────────────────────────────────────────────
app.post('/api/applications', async (req, res) => {
  try {
    const application = await prisma.jobApplication.create({ data: req.body });

    // Notify org recruiters about the new application
    try {
      const job = await prisma.job.findUnique({
        where: { id: req.body.jobId },
        select: { title: true, orgId: true },
      });
      const applicant = await prisma.profile.findUnique({
        where: { id: req.body.profileId },
        select: { firstName: true, lastName: true },
      });
      if (job && applicant) {
        const applicantName = `${applicant.firstName || ''} ${applicant.lastName || ''}`.trim() || 'Someone';
        const members = await prisma.organizationMember.findMany({
          where: { orgId: job.orgId, role: { in: ['recruiter', 'admin', 'owner'] } },
          select: { profileId: true },
        });
        for (const m of members) {
          await createNotification({
            profileId: m.profileId,
            type: 'application',
            title: 'New Application',
            body: `${applicantName} applied for ${job.title}`,
            referenceId: application.id,
          });
        }
      }
    } catch (e) { logger.warn('Notification', `Failed to notify on application: ${e}`); }

    res.status(201).json(application);
  } catch (e: any) {
    if (e.code === 'P2002') {
      res.status(409).json({ error: 'You have already applied to this job' });
    } else {
      res.status(500).json({ error: e.message });
    }
  }
});

app.get('/api/applications/profile/:profileId', async (req, res) => {
  const apps = await prisma.jobApplication.findMany({
    where: { profileId: req.params.profileId },
    include: { job: { include: { organization: { select: { name: true, logo: true } } } } },
    orderBy: { appliedAt: 'desc' },
  });
  res.json(apps);
});

// ── Training Programs ─────────────────────────────────────────────
app.get('/api/training', async (_req, res) => {
  const programs = await prisma.trainingProgram.findMany({
    include: {
      organization: { select: { id: true, name: true, logo: true, verified: true, locationCity: true, locationState: true } },
      skills: { include: { skill: true } },
    },
  });
  res.json(programs);
});

app.get('/api/training/:id', async (req, res) => {
  const program = await prisma.trainingProgram.findUnique({
    where: { id: req.params.id },
    include: {
      organization: true,
      skills: { include: { skill: true } },
      relatedJobs: { include: { job: { include: { organization: { select: { name: true, logo: true } } } } } },
    },
  });
  if (!program) return res.status(404).json({ error: 'Not found' });
  res.json(program);
});

// ── Events ────────────────────────────────────────────────────────
app.get('/api/events', async (_req, res) => {
  const events = await prisma.event.findMany({
    include: { organization: { select: { id: true, name: true, logo: true } }, _count: { select: { rsvps: true } } },
    orderBy: { startAt: 'asc' },
  });
  res.json(events);
});

app.get('/api/events/:id', async (req, res) => {
  const event = await prisma.event.findUnique({
    where: { id: req.params.id },
    include: { organization: true, _count: { select: { rsvps: true } } },
  });
  if (!event) return res.status(404).json({ error: 'Not found' });
  res.json(event);
});

app.post('/api/events/:id/rsvp', async (req, res) => {
  const rsvp = await prisma.eventRsvp.create({
    data: { eventId: req.params.id, profileId: req.body.profileId },
  });
  res.status(201).json(rsvp);
});

// ── Pathways ──────────────────────────────────────────────────────
app.get('/api/pathways', async (_req, res) => {
  const templates = await prisma.pathwayTemplate.findMany({
    where: { isActive: true },
    include: { steps: { orderBy: { orderIndex: 'asc' } } },
  });
  res.json(templates);
});

app.get('/api/pathways/user/:profileId', async (req, res) => {
  const pathways = await prisma.userPathway.findMany({
    where: { profileId: req.params.profileId },
    include: {
      template: { include: { steps: { orderBy: { orderIndex: 'asc' } } } },
      stepProgress: { orderBy: { orderIndex: 'asc' } },
    },
  });
  res.json(pathways);
});

// ── Notification Helper ────────────────────────────────────────────
type NotificationType = 'job_match' | 'event' | 'pathway' | 'message' | 'application' | 'system';

const SETTING_MAP: Partial<Record<NotificationType, string>> = {
  job_match: 'jobMatches',
  event: 'eventReminders',
  pathway: 'pathwayUpdates',
  message: 'messages',
};

async function createNotification(data: {
  profileId: string;
  type: NotificationType;
  title: string;
  body?: string;
  referenceId?: string;
}) {
  // Check user's notification settings
  const settingKey = SETTING_MAP[data.type];
  if (settingKey) {
    const settings = await prisma.notificationSettings.findUnique({ where: { profileId: data.profileId } });
    if (settings && (settings as any)[settingKey] === false) return null;
  }

  const notification = await prisma.notification.create({ data });
  logger.info('Notification', `Created ${data.type} notification for ${data.profileId}`);
  return notification;
}

// ── Notifications ─────────────────────────────────────────────────
app.get('/api/notifications/:profileId', async (req, res) => {
  const notifications = await prisma.notification.findMany({
    where: { profileId: req.params.profileId },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });
  res.json(notifications);
});

// Mark single notification as read
app.patch('/api/notifications/:id/read', async (req, res) => {
  try {
    const notification = await prisma.notification.update({
      where: { id: req.params.id },
      data: { readAt: new Date() },
    });
    res.json(notification);
  } catch {
    res.status(404).json({ error: 'Notification not found' });
  }
});

// Mark all notifications as read for a profile
app.patch('/api/notifications/:profileId/read-all', async (req, res) => {
  const { count } = await prisma.notification.updateMany({
    where: { profileId: req.params.profileId, readAt: null },
    data: { readAt: new Date() },
  });
  res.json({ updated: count });
});

// ── Saved Items ───────────────────────────────────────────────────
app.get('/api/saved/:profileId', async (req, res) => {
  const items = await prisma.savedItem.findMany({
    where: { profileId: req.params.profileId },
    orderBy: { createdAt: 'desc' },
  });
  res.json(items);
});

app.post('/api/saved', async (req, res) => {
  const item = await prisma.savedItem.create({ data: req.body });
  res.status(201).json(item);
});

app.delete('/api/saved/:id', async (req, res) => {
  await prisma.savedItem.delete({ where: { id: req.params.id } });
  res.status(204).end();
});

// ── Profile Mutations ─────────────────────────────────────────────
app.patch('/api/profiles/:id', requireAuth, async (req, res) => {
  const id = req.params.id as string;
  if (req.user?.profileId !== id) return res.status(403).json({ error: 'Forbidden' });
  const { firstName, lastName, phone, avatar } = req.body;
  const profile = await prisma.profile.update({
    where: { id },
    data: { firstName, lastName, phone, avatar },
  });
  res.json(profile);
});

app.patch('/api/profiles/:id/job-seeker', requireAuth, async (req, res) => {
  if (req.user?.profileId !== req.params.id) return res.status(403).json({ error: 'Forbidden' });
  const data = req.body;
  const jsp = await prisma.jobSeekerProfile.upsert({
    where: { profileId: req.params.id },
    create: { profileId: req.params.id, ...data },
    update: data,
  });
  res.json(jsp);
});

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

app.put('/api/profiles/:id/notification-settings', requireAuth, async (req, res) => {
  if (req.user?.profileId !== req.params.id) return res.status(403).json({ error: 'Forbidden' });
  const settings = await prisma.notificationSettings.upsert({
    where: { profileId: req.params.id },
    create: { profileId: req.params.id, ...req.body },
    update: req.body,
  });
  res.json(settings);
});

// ── Skills CRUD ───────────────────────────────────────────────────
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
    where: { profileId_skillId: { profileId: req.params.id as string, skillId: req.params.skillId as string } },
  });
  res.status(204).end();
});

// ── Experience CRUD ───────────────────────────────────────────────
app.post('/api/profiles/:id/experience', requireAuth, async (req, res) => {
  if (req.user?.profileId !== req.params.id) return res.status(403).json({ error: 'Forbidden' });
  const exp = await prisma.experience.create({ data: { profileId: req.params.id, ...req.body } });
  res.status(201).json(exp);
});

app.patch('/api/profiles/:id/experience/:expId', requireAuth, async (req, res) => {
  if (req.user?.profileId !== req.params.id) return res.status(403).json({ error: 'Forbidden' });
  const exp = await prisma.experience.update({ where: { id: req.params.expId as string }, data: req.body });
  res.json(exp);
});

app.delete('/api/profiles/:id/experience/:expId', requireAuth, async (req, res) => {
  if (req.user?.profileId !== req.params.id) return res.status(403).json({ error: 'Forbidden' });
  await prisma.experience.delete({ where: { id: req.params.expId as string } });
  res.status(204).end();
});

// ── Education CRUD ────────────────────────────────────────────────
app.post('/api/profiles/:id/education', requireAuth, async (req, res) => {
  if (req.user?.profileId !== req.params.id) return res.status(403).json({ error: 'Forbidden' });
  const edu = await prisma.education.create({ data: { profileId: req.params.id, ...req.body } });
  res.status(201).json(edu);
});

app.patch('/api/profiles/:id/education/:eduId', requireAuth, async (req, res) => {
  if (req.user?.profileId !== req.params.id) return res.status(403).json({ error: 'Forbidden' });
  const edu = await prisma.education.update({ where: { id: req.params.eduId as string }, data: req.body });
  res.json(edu);
});

app.delete('/api/profiles/:id/education/:eduId', requireAuth, async (req, res) => {
  if (req.user?.profileId !== req.params.id) return res.status(403).json({ error: 'Forbidden' });
  await prisma.education.delete({ where: { id: req.params.eduId as string } });
  res.status(204).end();
});

// ── Certifications CRUD ───────────────────────────────────────────
app.post('/api/profiles/:id/certifications', requireAuth, async (req, res) => {
  if (req.user?.profileId !== req.params.id) return res.status(403).json({ error: 'Forbidden' });
  const cert = await prisma.certification.create({ data: { profileId: req.params.id, ...req.body } });
  res.status(201).json(cert);
});

app.delete('/api/profiles/:id/certifications/:certId', requireAuth, async (req, res) => {
  if (req.user?.profileId !== req.params.id) return res.status(403).json({ error: 'Forbidden' });
  await prisma.certification.delete({ where: { id: req.params.certId as string } });
  res.status(204).end();
});

// ── Notification Unread Count ─────────────────────────────────────
app.get('/api/notifications/:profileId/unread-count', async (req, res) => {
  const count = await prisma.notification.count({
    where: { profileId: req.params.profileId, readAt: null },
  });
  res.json({ count });
});

// ── Posts ──────────────────────────────────────────────────────────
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

// ── Profile Insights ──────────────────────────────────────────────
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

// ── Profile Deletion (staged, error-resistant) ────────────────────
app.delete('/api/profiles/:id', requireAuth, async (req, res) => {
  const profileId = req.params.id as string;
  if (req.user?.profileId !== profileId) return res.status(403).json({ error: 'Forbidden' });

  const errors: string[] = [];

  // Stage 1: Delete messaging data (messages first, then conversations)
  try {
    await prisma.message.deleteMany({ where: { OR: [{ senderId: profileId }, { recipientId: profileId }] } });
  } catch (e: any) { errors.push(`messages: ${e.message}`); }

  try {
    await prisma.conversation.deleteMany({ where: { OR: [{ participantAId: profileId }, { participantBId: profileId }] } });
  } catch (e: any) { errors.push(`conversations: ${e.message}`); }

  // Stage 2: Delete activity data
  try {
    await prisma.profileView.deleteMany({ where: { OR: [{ viewedProfileId: profileId }, { viewerId: profileId }] } });
  } catch (e: any) { errors.push(`profileViews: ${e.message}`); }

  try {
    await prisma.post.deleteMany({ where: { profileId } });
  } catch (e: any) { errors.push(`posts: ${e.message}`); }

  try {
    await prisma.notification.deleteMany({ where: { profileId } });
  } catch (e: any) { errors.push(`notifications: ${e.message}`); }

  try {
    await prisma.savedItem.deleteMany({ where: { profileId } });
  } catch (e: any) { errors.push(`savedItems: ${e.message}`); }

  try {
    await prisma.eventRsvp.deleteMany({ where: { profileId } });
  } catch (e: any) { errors.push(`eventRsvps: ${e.message}`); }

  // Stage 3: Delete career data
  try {
    await prisma.jobApplication.deleteMany({ where: { profileId } });
  } catch (e: any) { errors.push(`jobApplications: ${e.message}`); }

  try {
    // Nullify job creator references instead of deleting jobs
    await prisma.job.updateMany({ where: { createdById: profileId } as any, data: { createdById: null } as any });
  } catch (e: any) { errors.push(`jobCreatorNullify: ${e.message}`); }

  // Stage 4: Delete pathway data (step progress first, then pathways)
  try {
    const userPathways = await prisma.userPathway.findMany({ where: { profileId }, select: { id: true } });
    if (userPathways.length > 0) {
      await prisma.userPathwayStepProgress.deleteMany({ where: { userPathwayId: { in: userPathways.map(p => p.id) } } });
    }
    await prisma.userPathway.deleteMany({ where: { profileId } });
  } catch (e: any) { errors.push(`pathways: ${e.message}`); }

  // Stage 5: Delete profile sub-records
  try {
    await prisma.userSkill.deleteMany({ where: { profileId } });
  } catch (e: any) { errors.push(`skills: ${e.message}`); }

  try {
    await prisma.experience.deleteMany({ where: { profileId } });
  } catch (e: any) { errors.push(`experience: ${e.message}`); }

  try {
    await prisma.education.deleteMany({ where: { profileId } });
  } catch (e: any) { errors.push(`education: ${e.message}`); }

  try {
    await prisma.certification.deleteMany({ where: { profileId } });
  } catch (e: any) { errors.push(`certifications: ${e.message}`); }

  try {
    await prisma.organizationMember.deleteMany({ where: { profileId } });
  } catch (e: any) { errors.push(`orgMemberships: ${e.message}`); }

  try {
    await prisma.orgFollower.deleteMany({ where: { profileId } });
  } catch (e: any) { errors.push(`orgFollowers: ${e.message}`); }

  // Stage 6: Delete profile settings (1:1 relations)
  try {
    await prisma.notificationSettings.deleteMany({ where: { profileId } });
  } catch (e: any) { errors.push(`notificationSettings: ${e.message}`); }

  try {
    await prisma.userPreferences.deleteMany({ where: { profileId } });
  } catch (e: any) { errors.push(`preferences: ${e.message}`); }

  try {
    await prisma.jobSeekerProfile.deleteMany({ where: { profileId } });
  } catch (e: any) { errors.push(`jobSeekerProfile: ${e.message}`); }

  // Stage 7: Delete the profile itself
  try {
    await prisma.profile.delete({ where: { id: profileId } });
  } catch (e: any) {
    errors.push(`profile: ${e.message}`);
    // If we can't delete the profile, that's a critical failure
    return res.status(500).json({ error: 'Failed to delete profile', stages_with_errors: errors });
  }

  if (errors.length > 0) {
    console.warn(`[Profile Deletion] ${profileId} completed with non-critical errors:`, errors);
  }

  // Clear auth cookie
  res.setHeader('Set-Cookie', 'rgv_token=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0');
  res.json({ ok: true, warnings: errors.length > 0 ? errors : undefined });
});

// ── Onboarding ────────────────────────────────────────────────────
app.patch('/api/profiles/:id/onboarding', requireAuth, async (req, res) => {
  const { id } = req.params;
  if (req.user?.profileId !== id) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  const { role, headline, locationCity, locationState, locationZip, preferredCities, industries, goals, roleInterests } = req.body;

  // Update profile role and onboarding status
  await prisma.profile.update({
    where: { id },
    data: {
      role: role || undefined,
      onboardingStatus: 'completed',
    },
  });

  // Upsert user profile
  if (role === 'job_seeker' || role === 'training_provider') {
    await prisma.jobSeekerProfile.upsert({
      where: { profileId: id },
      create: { profileId: id, headline, locationCity, locationState, locationZip },
      update: { headline, locationCity, locationState, locationZip },
    });
  }

  // Upsert preferences
  await prisma.userPreferences.upsert({
    where: { profileId: id },
    create: {
      profileId: id,
      preferredCities: preferredCities || [],
      preferredZips: [],
      industries: industries || [],
      goals: goals || [],
      roleInterests: roleInterests || [],
    },
    update: {
      preferredCities: preferredCities || [],
      industries: industries || [],
      goals: goals || [],
      roleInterests: roleInterests || [],
    },
  });

  res.json({ ok: true });
});

// ── Org-Scoped Endpoints (Employer & Trainer Portals) ─────────────

// Helper: cast Express 5 params to string
const p = (v: string | string[] | undefined): string => (Array.isArray(v) ? v[0] : v) || '';

// Helper: verify user is a member of the org, optionally with minimum role
const ORG_ROLE_HIERARCHY: Record<string, number> = {
  owner: 6, admin: 5, recruiter: 4, manager: 3, poster: 2, member: 1,
};

async function requireOrgMember(
  req: express.Request,
  res: express.Response,
  orgId: string,
  minRole?: string,
): Promise<boolean> {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required' });
    return false;
  }
  const membership = await prisma.organizationMember.findUnique({
    where: { orgId_profileId: { orgId, profileId: req.user.profileId } },
  });
  if (!membership) {
    res.status(403).json({ error: 'Not a member of this organization' });
    return false;
  }
  if (minRole && ORG_ROLE_HIERARCHY[membership.role] < (ORG_ROLE_HIERARCHY[minRole] || 0)) {
    res.status(403).json({ error: 'Insufficient role' });
    return false;
  }
  return true;
}

// ── User's Org Memberships ────────────────────────────────────────
app.get('/api/profiles/:id/organizations', requireAuth, async (req, res) => {
  const memberships = await prisma.organizationMember.findMany({
    where: { profileId: p(req.params.id) },
    include: {
      organization: {
        select: { id: true, name: true, slug: true, logo: true, orgTypes: true },
      },
    },
  });
  res.json(memberships.map(m => ({
    orgId: m.orgId,
    role: m.role,
    organization: m.organization,
  })));
});

// ── Create Organization ───────────────────────────────────────────
app.post('/api/organizations', requireAuth, async (req, res) => {
  const { name, slug, description, logo, website, industry, locationCity, locationState, locationZip, orgTypes } = req.body;
  const org = await prisma.organization.create({
    data: {
      name, slug, description, logo, website, industry,
      locationCity, locationState, locationZip,
      orgTypes: orgTypes || [],
      members: {
        create: { profileId: req.user!.profileId, role: 'owner' },
      },
    },
  });
  res.status(201).json(org);
});

// ── Org Profile ───────────────────────────────────────────────────
app.get('/api/org/:orgId', requireAuth, async (req, res) => {
  if (!(await requireOrgMember(req, res, p(req.params.orgId)))) return;
  const org = await prisma.organization.findUnique({
    where: { id: p(req.params.orgId) },
    include: { _count: { select: { jobs: true, events: true, members: true, trainingPrograms: true } } },
  });
  if (!org) return res.status(404).json({ error: 'Not found' });
  res.json(org);
});

app.patch('/api/org/:orgId', requireAuth, async (req, res) => {
  if (!(await requireOrgMember(req, res, p(req.params.orgId), 'admin'))) return;
  const { name, description, logo, website, industry, locationCity, locationState, locationZip, enableInAppApplications } = req.body;
  const org = await prisma.organization.update({
    where: { id: p(req.params.orgId) },
    data: { name, description, logo, website, industry, locationCity, locationState, locationZip, enableInAppApplications },
  });
  res.json(org);
});

// ── Org Jobs CRUD ─────────────────────────────────────────────────
app.get('/api/org/:orgId/jobs', requireAuth, async (req, res) => {
  if (!(await requireOrgMember(req, res, p(req.params.orgId)))) return;
  const { status } = req.query;
  const where: any = { orgId: p(req.params.orgId) };
  if (status) where.status = status;

  const jobs = await prisma.job.findMany({
    where,
    include: {
      skills: { include: { skill: true } },
      _count: { select: { applications: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
  res.json(jobs);
});

app.post('/api/org/:orgId/jobs', requireAuth, async (req, res) => {
  if (!(await requireOrgMember(req, res, p(req.params.orgId), 'poster'))) return;
  const { title, description, locationCity, locationState, locationZip, type, workSetting, salaryMin, salaryMax, salaryPeriod, requirements, benefits, status, expiresAt, skillIds } = req.body;
  const job = await prisma.job.create({
    data: {
      orgId: p(req.params.orgId),
      createdById: req.user!.profileId,
      title, description, locationCity, locationState, locationZip,
      type: type || 'full_time',
      workSetting: workSetting || 'on_site',
      salaryMin, salaryMax, salaryPeriod,
      requirements: requirements || [],
      benefits: benefits || [],
      status: status || 'draft',
      postedAt: status === 'published' ? new Date() : null,
      expiresAt: expiresAt ? new Date(expiresAt) : null,
      skills: skillIds?.length ? { create: skillIds.map((sid: string) => ({ skillId: sid })) } : undefined,
    },
    include: { skills: { include: { skill: true } } },
  });
  res.status(201).json(job);
});

app.patch('/api/org/:orgId/jobs/:jobId', requireAuth, async (req, res) => {
  if (!(await requireOrgMember(req, res, p(req.params.orgId), 'poster'))) return;
  const { title, description, locationCity, locationState, locationZip, type, workSetting, salaryMin, salaryMax, salaryPeriod, requirements, benefits, status, expiresAt } = req.body;
  const data: any = {};
  if (title !== undefined) data.title = title;
  if (description !== undefined) data.description = description;
  if (locationCity !== undefined) data.locationCity = locationCity;
  if (locationState !== undefined) data.locationState = locationState;
  if (locationZip !== undefined) data.locationZip = locationZip;
  if (type !== undefined) data.type = type;
  if (workSetting !== undefined) data.workSetting = workSetting;
  if (salaryMin !== undefined) data.salaryMin = salaryMin;
  if (salaryMax !== undefined) data.salaryMax = salaryMax;
  if (salaryPeriod !== undefined) data.salaryPeriod = salaryPeriod;
  if (requirements !== undefined) data.requirements = requirements;
  if (benefits !== undefined) data.benefits = benefits;
  if (status !== undefined) {
    data.status = status;
    if (status === 'published') data.postedAt = new Date();
  }
  if (expiresAt !== undefined) data.expiresAt = expiresAt ? new Date(expiresAt) : null;

  const job = await prisma.job.update({
    where: { id: p(req.params.jobId) },
    data,
    include: { skills: { include: { skill: true } }, _count: { select: { applications: true } } },
  });
  res.json(job);
});

app.delete('/api/org/:orgId/jobs/:jobId', requireAuth, async (req, res) => {
  if (!(await requireOrgMember(req, res, p(req.params.orgId), 'admin'))) return;
  await prisma.job.delete({ where: { id: p(req.params.jobId) } });
  res.status(204).end();
});

// ── Org Applicants ────────────────────────────────────────────────
app.get('/api/org/:orgId/applicants', requireAuth, async (req, res) => {
  if (!(await requireOrgMember(req, res, p(req.params.orgId)))) return;
  const { status, jobId } = req.query;
  const where: any = { job: { orgId: p(req.params.orgId) } };
  if (status) where.status = status;
  if (jobId) where.jobId = jobId;

  const applications = await prisma.jobApplication.findMany({
    where,
    include: {
      job: { select: { id: true, title: true } },
      profile: { select: { id: true, firstName: true, lastName: true, email: true, avatar: true } },
    },
    orderBy: { appliedAt: 'desc' },
  });
  res.json(applications);
});

app.get('/api/org/:orgId/jobs/:jobId/applicants', requireAuth, async (req, res) => {
  if (!(await requireOrgMember(req, res, p(req.params.orgId)))) return;
  const applications = await prisma.jobApplication.findMany({
    where: { jobId: p(req.params.jobId) },
    include: {
      profile: {
        select: { id: true, firstName: true, lastName: true, email: true, avatar: true },
      },
    },
    orderBy: { appliedAt: 'desc' },
  });
  res.json(applications);
});

app.patch('/api/org/:orgId/applications/:appId', requireAuth, async (req, res) => {
  if (!(await requireOrgMember(req, res, p(req.params.orgId), 'recruiter'))) return;
  const { status } = req.body;
  const application = await prisma.jobApplication.update({
    where: { id: p(req.params.appId) },
    data: { status },
    include: {
      job: { select: { id: true, title: true } },
      profile: { select: { id: true, firstName: true, lastName: true, email: true } },
    },
  });

  // Notify the applicant about status change
  const statusLabels: Record<string, string> = {
    reviewed: 'is being reviewed',
    interview: 'has moved to interview stage',
    offered: 'has received an offer',
    rejected: 'was not selected',
  };
  const statusMsg = statusLabels[status] || `status changed to ${status}`;
  await createNotification({
    profileId: application.profile.id,
    type: 'application',
    title: 'Application Update',
    body: `Your application for ${application.job.title} ${statusMsg}`,
    referenceId: application.id,
  });

  res.json(application);
});

// ── Org Events CRUD ───────────────────────────────────────────────
app.get('/api/org/:orgId/events', requireAuth, async (req, res) => {
  if (!(await requireOrgMember(req, res, p(req.params.orgId)))) return;
  const events = await prisma.event.findMany({
    where: { orgId: p(req.params.orgId) },
    include: { _count: { select: { rsvps: true } } },
    orderBy: { startAt: 'asc' },
  });
  res.json(events);
});

app.post('/api/org/:orgId/events', requireAuth, async (req, res) => {
  if (!(await requireOrgMember(req, res, p(req.params.orgId), 'poster'))) return;
  const event = await prisma.event.create({
    data: { orgId: p(req.params.orgId), ...req.body },
  });

  // Notify users who RSVPed to previous events from this org
  try {
    const org = await prisma.organization.findUnique({ where: { id: p(req.params.orgId) }, select: { name: true } });
    const previousRsvps = await prisma.eventRsvp.findMany({
      where: { event: { orgId: p(req.params.orgId) } },
      select: { profileId: true },
      distinct: ['profileId'],
    });
    for (const rsvp of previousRsvps) {
      await createNotification({
        profileId: rsvp.profileId,
        type: 'event',
        title: 'New Event',
        body: `${org?.name || 'An organization'} posted a new event: ${event.title}`,
        referenceId: event.id,
      });
    }
  } catch (e) { logger.warn('Notification', `Failed to notify on event creation: ${e}`); }

  res.status(201).json(event);
});

app.patch('/api/org/:orgId/events/:eventId', requireAuth, async (req, res) => {
  if (!(await requireOrgMember(req, res, p(req.params.orgId), 'poster'))) return;
  const event = await prisma.event.update({
    where: { id: p(req.params.eventId) },
    data: req.body,
  });
  res.json(event);
});

app.delete('/api/org/:orgId/events/:eventId', requireAuth, async (req, res) => {
  if (!(await requireOrgMember(req, res, p(req.params.orgId), 'admin'))) return;
  await prisma.event.delete({ where: { id: p(req.params.eventId) } });
  res.status(204).end();
});

// ── Org Members ───────────────────────────────────────────────────
app.get('/api/org/:orgId/members', requireAuth, async (req, res) => {
  if (!(await requireOrgMember(req, res, p(req.params.orgId)))) return;
  const members = await prisma.organizationMember.findMany({
    where: { orgId: p(req.params.orgId) },
    include: {
      profile: { select: { id: true, firstName: true, lastName: true, email: true, avatar: true, role: true } },
    },
    orderBy: { createdAt: 'asc' },
  });
  res.json(members);
});

app.post('/api/org/:orgId/members', requireAuth, async (req, res) => {
  if (!(await requireOrgMember(req, res, p(req.params.orgId), 'admin'))) return;
  const { email, role } = req.body;
  const profile = await prisma.profile.findUnique({ where: { email }, select: { id: true } });
  if (!profile) return res.status(404).json({ error: 'User not found with that email' });
  const member = await prisma.organizationMember.create({
    data: { orgId: p(req.params.orgId), profileId: profile.id, role: role || 'member' },
    include: { profile: { select: { id: true, firstName: true, lastName: true, email: true } } },
  });
  res.status(201).json(member);
});

app.patch('/api/org/:orgId/members/:profileId', requireAuth, async (req, res) => {
  if (!(await requireOrgMember(req, res, p(req.params.orgId), 'admin'))) return;
  const { role } = req.body;
  const member = await prisma.organizationMember.update({
    where: { orgId_profileId: { orgId: p(req.params.orgId), profileId: p(req.params.profileId) } },
    data: { role },
    include: { profile: { select: { id: true, firstName: true, lastName: true, email: true } } },
  });
  res.json(member);
});

app.delete('/api/org/:orgId/members/:profileId', requireAuth, async (req, res) => {
  if (!(await requireOrgMember(req, res, p(req.params.orgId), 'owner'))) return;
  await prisma.organizationMember.delete({
    where: { orgId_profileId: { orgId: p(req.params.orgId), profileId: p(req.params.profileId) } },
  });
  res.status(204).end();
});

// ── Org Analytics ─────────────────────────────────────────────────
app.get('/api/org/:orgId/analytics', requireAuth, async (req, res) => {
  if (!(await requireOrgMember(req, res, p(req.params.orgId)))) return;
  const orgId = p(req.params.orgId);

  const [activeJobs, totalApplicants, upcomingEvents, recentApplications] = await Promise.all([
    prisma.job.count({ where: { orgId, status: 'published' } }),
    prisma.jobApplication.count({ where: { job: { orgId } } }),
    prisma.event.count({ where: { orgId, startAt: { gte: new Date() } } }),
    prisma.jobApplication.findMany({
      where: { job: { orgId } },
      include: {
        job: { select: { title: true } },
        profile: { select: { firstName: true, lastName: true } },
      },
      orderBy: { appliedAt: 'desc' },
      take: 10,
    }),
  ]);

  res.json({ activeJobs, totalApplicants, upcomingEvents, recentApplications });
});

// ── Org Training Programs CRUD ────────────────────────────────────
app.get('/api/org/:orgId/training', requireAuth, async (req, res) => {
  if (!(await requireOrgMember(req, res, p(req.params.orgId)))) return;
  const programs = await prisma.trainingProgram.findMany({
    where: { orgId: p(req.params.orgId) },
    include: { skills: { include: { skill: true } } },
    orderBy: { createdAt: 'desc' },
  });
  res.json(programs);
});

app.post('/api/org/:orgId/training', requireAuth, async (req, res) => {
  if (!(await requireOrgMember(req, res, p(req.params.orgId), 'poster'))) return;
  const program = await prisma.trainingProgram.create({
    data: { orgId: p(req.params.orgId), ...req.body },
    include: { skills: { include: { skill: true } } },
  });

  // Notify job seekers who have pathway steps or matching skills
  try {
    const org = await prisma.organization.findUnique({ where: { id: p(req.params.orgId) }, select: { name: true } });
    // Notify users with active pathways (they're likely interested in training)
    const pathwayUsers = await prisma.userPathway.findMany({
      where: { status: 'active' },
      select: { profileId: true },
      distinct: ['profileId'],
      take: 100,
    });
    for (const u of pathwayUsers) {
      await createNotification({
        profileId: u.profileId,
        type: 'pathway',
        title: 'New Training Available',
        body: `${org?.name || 'An organization'} posted: ${program.title}`,
        referenceId: program.id,
      });
    }
  } catch (e) { logger.warn('Notification', `Failed to notify on training creation: ${e}`); }

  res.status(201).json(program);
});

app.patch('/api/org/:orgId/training/:id', requireAuth, async (req, res) => {
  if (!(await requireOrgMember(req, res, p(req.params.orgId), 'poster'))) return;
  const program = await prisma.trainingProgram.update({
    where: { id: p(req.params.id) },
    data: req.body,
    include: { skills: { include: { skill: true } } },
  });
  res.json(program);
});

app.delete('/api/org/:orgId/training/:id', requireAuth, async (req, res) => {
  if (!(await requireOrgMember(req, res, p(req.params.orgId), 'admin'))) return;
  await prisma.trainingProgram.delete({ where: { id: p(req.params.id) } });
  res.status(204).end();
});

// ── Org Ratings ───────────────────────────────────────────────────
app.get('/api/org/:orgId/ratings', requireAuth, async (req, res) => {
  if (!(await requireOrgMember(req, res, p(req.params.orgId)))) return;
  const ratings = await prisma.providerRating.findMany({
    where: { ratedOrgId: p(req.params.orgId) },
    include: { training: { select: { id: true, title: true } } },
    orderBy: { createdAt: 'desc' },
  });
  res.json(ratings);
});

// ── Org Training Analytics ────────────────────────────────────────
app.get('/api/org/:orgId/training-analytics', requireAuth, async (req, res) => {
  if (!(await requireOrgMember(req, res, p(req.params.orgId)))) return;
  const programs = await prisma.trainingProgram.findMany({
    where: { orgId: p(req.params.orgId) },
    select: { id: true, title: true, enrolled: true, completionRate: true, rating: true },
  });
  const totalEnrolled = programs.reduce((sum, p) => sum + p.enrolled, 0);
  const avgRating = programs.length > 0
    ? programs.reduce((sum, p) => sum + (p.rating || 0), 0) / programs.filter(p => p.rating).length
    : 0;
  res.json({ programs, totalEnrolled, avgRating: Math.round(avgRating * 10) / 10 });
});

// ── Messaging ─────────────────────────────────────────────────────

// List conversations for the authenticated user
app.get('/api/conversations', requireAuth, async (req, res) => {
  const profileId = req.user!.profileId;
  const conversations = await prisma.conversation.findMany({
    where: { OR: [{ participantAId: profileId }, { participantBId: profileId }] },
    include: {
      participantA: { select: { id: true, firstName: true, lastName: true, avatar: true, role: true } },
      participantB: { select: { id: true, firstName: true, lastName: true, avatar: true, role: true } },
      messages: { orderBy: { createdAt: 'desc' }, take: 1 },
    },
    orderBy: { updatedAt: 'desc' },
  });

  // Shape for the frontend
  const result = conversations.map(c => {
    const other = c.participantAId === profileId ? c.participantB : c.participantA;
    const lastMsg = c.messages[0] || null;
    const unreadCount = 0; // will be filled below
    return {
      id: c.id,
      otherParticipant: other,
      lastMessage: lastMsg?.text || '',
      lastMessageAt: lastMsg?.createdAt || c.updatedAt,
      lastMessageIsOwn: lastMsg?.senderId === profileId,
      unread: false, // placeholder, filled below
    };
  });

  // Count unread per conversation
  for (const conv of result) {
    const count = await prisma.message.count({
      where: { conversationId: conv.id, recipientId: profileId, readAt: null },
    });
    conv.unread = count > 0;
  }

  res.json(result);
});

// Get or create a conversation between two users
app.post('/api/conversations', requireAuth, async (req, res) => {
  const myId = req.user!.profileId;
  const { participantId } = req.body;
  if (!participantId) return res.status(400).json({ error: 'participantId required' });
  if (participantId === myId) return res.status(400).json({ error: 'Cannot message yourself' });

  // Ensure consistent ordering for the unique constraint
  const [aId, bId] = [myId, participantId].sort();

  // Try to find existing
  let conversation = await prisma.conversation.findUnique({
    where: { participantAId_participantBId: { participantAId: aId, participantBId: bId } },
  });

  if (!conversation) {
    conversation = await prisma.conversation.create({
      data: { participantAId: aId, participantBId: bId },
    });
  }

  res.json(conversation);
});

// Get messages for a conversation
app.get('/api/conversations/:id/messages', requireAuth, async (req, res) => {
  const profileId = req.user!.profileId;
  const conversationId = p(req.params.id);

  // Verify user is a participant
  const conv = await prisma.conversation.findUnique({ where: { id: conversationId } });
  if (!conv || (conv.participantAId !== profileId && conv.participantBId !== profileId)) {
    return res.status(403).json({ error: 'Not a participant' });
  }

  const messages = await prisma.message.findMany({
    where: { conversationId },
    orderBy: { createdAt: 'asc' },
    include: {
      sender: { select: { id: true, firstName: true, lastName: true, avatar: true } },
    },
  });

  // Mark unread messages as read
  await prisma.message.updateMany({
    where: { conversationId, recipientId: profileId, readAt: null },
    data: { readAt: new Date() },
  });

  res.json(messages);
});

// Get conversation details (participants)
app.get('/api/conversations/:id', requireAuth, async (req, res) => {
  const profileId = req.user!.profileId;
  const conv = await prisma.conversation.findUnique({
    where: { id: p(req.params.id) },
    include: {
      participantA: { select: { id: true, firstName: true, lastName: true, avatar: true, role: true } },
      participantB: { select: { id: true, firstName: true, lastName: true, avatar: true, role: true } },
    },
  });
  if (!conv || (conv.participantAId !== profileId && conv.participantBId !== profileId)) {
    return res.status(403).json({ error: 'Not a participant' });
  }
  res.json(conv);
});

// Send a message
app.post('/api/conversations/:id/messages', requireAuth, async (req, res) => {
  const profileId = req.user!.profileId;
  const conversationId = p(req.params.id);
  const { text } = req.body;
  if (!text?.trim()) return res.status(400).json({ error: 'text required' });

  const conv = await prisma.conversation.findUnique({ where: { id: conversationId } });
  if (!conv || (conv.participantAId !== profileId && conv.participantBId !== profileId)) {
    return res.status(403).json({ error: 'Not a participant' });
  }

  const recipientId = conv.participantAId === profileId ? conv.participantBId : conv.participantAId;

  const message = await prisma.message.create({
    data: { conversationId, senderId: profileId, recipientId, text: text.trim() },
    include: {
      sender: { select: { id: true, firstName: true, lastName: true, avatar: true } },
    },
  });

  // Touch conversation updatedAt
  await prisma.conversation.update({ where: { id: conversationId }, data: { updatedAt: new Date() } });

  // Create notification for the recipient
  const senderName = `${message.sender.firstName || ''} ${message.sender.lastName || ''}`.trim() || 'Someone';
  await createNotification({
    profileId: recipientId,
    type: 'message',
    title: 'New Message',
    body: `${senderName}: ${text.trim().slice(0, 100)}`,
    referenceId: conversationId,
  });

  res.status(201).json(message);
});

// Get a contact profile for an org (first recruiter/admin/owner, fallback to any member)
app.get('/api/organizations/:id/contact', async (req, res) => {
  // Prefer recruiter/admin/owner
  let member = await prisma.organizationMember.findFirst({
    where: { orgId: p(req.params.id), role: { in: ['recruiter', 'admin', 'owner'] } },
    orderBy: { createdAt: 'asc' },
    include: { profile: { select: { id: true, firstName: true, lastName: true, avatar: true } } },
  });
  // Fallback to any member
  if (!member) {
    member = await prisma.organizationMember.findFirst({
      where: { orgId: p(req.params.id) },
      orderBy: { createdAt: 'asc' },
      include: { profile: { select: { id: true, firstName: true, lastName: true, avatar: true } } },
    });
  }
  if (!member) return res.status(404).json({ error: 'No contact found' });
  res.json(member.profile);
});

// ── Search Users (for employer outreach) ────────────────────
app.get('/api/profiles/search/job-seekers', requireAuth, async (req, res) => {
  const { q } = req.query;
  const where: any = { role: 'job_seeker' };
  if (q) {
    const search = q as string;
    where.OR = [
      { firstName: { contains: search, mode: 'insensitive' } },
      { lastName: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
      { jobSeekerProfile: { headline: { contains: search, mode: 'insensitive' } } },
    ];
  }
  const profiles = await prisma.profile.findMany({
    where,
    select: {
      id: true, firstName: true, lastName: true, avatar: true, email: true,
      jobSeekerProfile: { select: { headline: true, locationCity: true, locationState: true } },
      skills: { include: { skill: { select: { name: true } } }, take: 5 },
    },
    take: 50,
    orderBy: { firstName: 'asc' },
  });
  res.json(profiles);
});

// ── Start ─────────────────────────────────────────────────────────
app.listen(PORT, () => {
  logger.info('Server', `API server running on http://localhost:${PORT}`);
  logger.info('Server', `Logs written to ./logs/server.log`);
});
