/**
 * API client for the Express backend.
 * Transforms Prisma-shaped responses into the flat shapes the UI pages expect.
 */

import { getAuthToken } from './auth';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

function authHeaders(): Record<string, string> {
  const headers: Record<string, string> = {};
  const token = getAuthToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return headers;
}

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error(`API ${path}: ${res.status}`);
  return res.json();
}

// ── Helpers ───────────────────────────────────────────────────────

const jobTypeLabels: Record<string, string> = {
  full_time: 'Full-time',
  part_time: 'Part-time',
  contract: 'Contract',
  internship: 'Internship',
  temporary: 'Temporary',
};

function formatSalary(min?: number, max?: number, period?: string) {
  if (min == null || max == null) return '';
  const suffix = period === 'hourly' ? '/hr' : 'k';
  return `$${min}-${max}${suffix}`;
}

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function formatTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hour${hrs > 1 ? 's' : ''} ago`;
  const days = Math.floor(hrs / 24);
  return `${days} day${days > 1 ? 's' : ''} ago`;
}


async function patch<T>(path: string, body: any): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'PATCH', credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`API PATCH ${path}: ${res.status}`);
  return res.json();
}

async function put<T>(path: string, body: any): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'PUT', credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`API PUT ${path}: ${res.status}`);
  return res.json();
}

async function post<T>(path: string, body: any): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST', credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`API POST ${path}: ${res.status}`);
  return res.json();
}

async function del(path: string): Promise<void> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'DELETE', credentials: 'include',
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error(`API DELETE ${path}: ${res.status}`);
}

// ── Full Profile (for profile page) ──────────────────────────────

export async function fetchFullProfile(profileId: string) {
  const p = await get<any>(`/api/profiles/${profileId}`);
  return {
    id: p.id,
    email: p.email,
    firstName: p.firstName || '',
    lastName: p.lastName || '',
    phone: p.phone || '',
    avatar: p.avatar || null,
    role: p.role,
    onboardingStatus: p.onboardingStatus,
    profileCompletion: p.profileCompletion ?? 0,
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
    followerCount: 0,
    followingCount: 0,
  };
}

// ── Profile Mutations ─────────────────────────────────────────────

export const updateProfile = (id: string, data: any) => patch(`/api/profiles/${id}`, data);
export const updateJobSeekerProfile = (id: string, data: any) => patch(`/api/profiles/${id}/job-seeker`, data);
export const updatePreferences = (id: string, data: any) => put(`/api/profiles/${id}/preferences`, data);
export const updateNotificationSettings = (id: string, data: any) => put(`/api/profiles/${id}/notification-settings`, data);
export const addSkill = (id: string, skillId: string, level?: string) => post(`/api/profiles/${id}/skills`, { skillId, level });
export const removeSkill = (id: string, skillId: string) => del(`/api/profiles/${id}/skills/${skillId}`);
export const addExperience = (id: string, data: any) => post(`/api/profiles/${id}/experience`, data);
export const updateExperience = (id: string, expId: string, data: any) => patch(`/api/profiles/${id}/experience/${expId}`, data);
export const removeExperience = (id: string, expId: string) => del(`/api/profiles/${id}/experience/${expId}`);
export const addEducation = (id: string, data: any) => post(`/api/profiles/${id}/education`, data);
export const updateEducation = (id: string, eduId: string, data: any) => patch(`/api/profiles/${id}/education/${eduId}`, data);
export const removeEducation = (id: string, eduId: string) => del(`/api/profiles/${id}/education/${eduId}`);
export const addCertification = (id: string, data: any) => post(`/api/profiles/${id}/certifications`, data);
export const removeCertification = (id: string, certId: string) => del(`/api/profiles/${id}/certifications/${certId}`);
export const deleteProfile = (id: string) => del(`/api/profiles/${id}`);

// ── Profile ───────────────────────────────────────────────────────

export async function fetchProfile(email = 'seeker@gmail.com') {
  const p = await get<any>(`/api/profiles/email/${email}`);
  const jsp = p.jobSeekerProfile;
  return {
    id: p.id,
    name: `${p.firstName} ${p.lastName}`,
    initials: `${p.firstName[0]}${p.lastName[0]}`,
    title: jsp?.headline || '',
    location: jsp ? `${jsp.locationCity}, ${jsp.locationState}` : '',
    profileStrength: p.profileCompletion ?? 0,
    currentGoal: jsp?.currentGoal || '',
    goalSalary: jsp?.goalSalary || '',
    skills: (p.skills || []).map((us: any) => us.skill.name),
  };
}

// ── Jobs (list) ───────────────────────────────────────────────────

export async function fetchJobs() {
  const jobs = await get<any[]>('/api/jobs');
  return jobs.map(j => ({
    id: j.id,
    title: j.title,
    company: j.organization?.name || '',
    logo: j.organization?.logo || null,
    location: j.locationCity || '',
    salary: formatSalary(j.salaryMin, j.salaryMax, j.salaryPeriod),
    type: jobTypeLabels[j.type] || j.type,
    match: 85, // placeholder until matching engine exists
    tags: (j.skills || []).map((js: any) => js.skill.name),
  }));
}

// ── Dashboard Jobs (top 2) ────────────────────────────────────────

export async function fetchDashboardJobs() {
  const jobs = await fetchJobs();
  return jobs.slice(0, 2).map(({ tags, type, ...rest }) => rest);
}

// ── Dashboard Events ──────────────────────────────────────────────

export async function fetchDashboardEvents() {
  const events = await get<any[]>('/api/events');
  return events.slice(0, 2).map(e => ({
    id: e.id,
    title: e.title,
    location: e.venueName || '',
    date: formatDate(e.startAt),
    time: formatTime(e.startAt),
    attending: e.attendeeCount ?? e._count?.rsvps ?? 0,
  }));
}

// ── Events (full list) ────────────────────────────────────────────

export async function fetchEvents() {
  const events = await get<any[]>('/api/events');
  return events.map(e => {
    const timeStr = e.endAt
      ? `${formatTime(e.startAt)} - ${formatTime(e.endAt)}`
      : formatTime(e.startAt);
    return {
      id: e.id,
      title: e.title,
      location: e.venueName || '',
      address: e.address || '',
      time: timeStr,
      date: formatDate(e.startAt),
      attending: e.attendeeCount ?? e._count?.rsvps ?? 0,
      lat: e.lat ?? 0,
      lng: e.lng ?? 0,
      description: e.description || '',
    };
  });
}

// ── Job Detail ────────────────────────────────────────────────────

export async function fetchJobDetail(id: string) {
  const j = await get<any>(`/api/jobs/${id}`);
  return {
    id: j.id,
    title: j.title,
    company: { name: j.organization?.name || '', logo: j.organization?.logo || null, id: j.organization?.id || '' },
    location: j.locationCity || '',
    salary: formatSalary(j.salaryMin, j.salaryMax, j.salaryPeriod),
    type: jobTypeLabels[j.type] || j.type,
    matchScore: 92,
    description: j.description || '',
    skillsMatch: (j.skills || []).map((js: any) => ({
      skill: js.skill.name,
      hasSkill: true, // placeholder
    })),
  };
}


// ── Pathway ───────────────────────────────────────────────────────

export async function fetchPathway(profileId: string) {
  const pathways = await get<any[]>(`/api/pathways/user/${profileId}`);
  if (!pathways.length) return { title: '', targetSalary: '', steps: [] };
  const pw = pathways[0];
  const template = pw.template;
  const progress = pw.stepProgress || [];

  // Group step progress into the mock shape with substeps
  const steps = progress.map((sp: any, i: number) => ({
    id: i + 1,
    title: sp.stepTitle,
    status: sp.status as string,
    substeps: [
      {
        title: sp.stepTitle,
        subtitle: sp.stepSubtitle?.split(' — ')[1] || sp.stepSubtitle || '',
        completed: sp.completed,
      },
    ],
  }));

  return {
    title: template?.title || '',
    targetSalary: template?.targetSalary || '',
    steps,
  };
}

// ── Notifications ─────────────────────────────────────────────────

export async function fetchNotifications(profileId: string) {
  const notifs = await get<any[]>(`/api/notifications/${profileId}`);
  return notifs.map(n => ({
    id: n.id,
    type: n.type,
    title: n.title,
    message: n.body || n.message || '',
    time: timeAgo(n.createdAt),
    read: !!n.readAt,
    referenceId: n.referenceId,
  }));
}

export async function markNotificationRead(notificationId: string) {
  return patch(`/api/notifications/${notificationId}/read`, {});
}

export async function markAllNotificationsRead(profileId: string) {
  return patch(`/api/notifications/${profileId}/read-all`, {});
}

export async function fetchUnreadNotificationCount(profileId: string) {
  const data = await get<{ count: number }>(`/api/notifications/${profileId}/unread-count`);
  return data.count;
}

// ── Search Results ────────────────────────────────────────────────

export async function fetchSearchResults() {
  const [jobs, events, orgs] = await Promise.all([
    get<any[]>('/api/jobs'),
    get<any[]>('/api/events'),
    get<any[]>('/api/organizations'),
  ]);

  return {
    jobs: jobs.map(j => ({
      id: j.id,
      type: 'job' as const,
      title: j.title,
      subtitle: `${j.organization?.name || ''} • ${j.locationCity || ''}`,
      icon: j.organization?.logo || null,
    })),
    events: events.map(e => ({
      id: e.id,
      type: 'event' as const,
      title: e.title,
      subtitle: `${formatDate(e.startAt)} • ${e.venueName || ''}`,
      icon: null,
    })),
    users: orgs.map(o => ({
      id: o.id,
      type: 'user' as const,
      title: o.name,
      subtitle: `${o.industry || ''} • ${o.locationCity || ''}, ${o.locationState || ''}`,
      icon: o.logo || null,
    })),
  };
}

// ── Messaging ─────────────────────────────────────────────────────

export async function fetchConversations() {
  return get<any[]>('/api/conversations');
}

export async function getOrCreateConversation(participantId: string) {
  return post<any>('/api/conversations', { participantId });
}

export async function fetchConversation(id: string) {
  return get<any>(`/api/conversations/${id}`);
}

export async function fetchConversationMessages(conversationId: string) {
  return get<any[]>(`/api/conversations/${conversationId}/messages`);
}

export async function sendMessage(conversationId: string, text: string) {
  return post<any>(`/api/conversations/${conversationId}/messages`, { text });
}

export async function fetchOrgContact(orgId: string) {
  return get<any>(`/api/organizations/${orgId}/contact`);
}

export async function searchJobSeekers(query?: string) {
  const path = query ? `/api/profiles/search/job-seekers?q=${encodeURIComponent(query)}` : '/api/profiles/search/job-seekers';
  return get<any[]>(path);
}

// Legacy compat — used by messages page
export async function fetchMessages() {
  try {
    const convos = await fetchConversations();
    return convos.map((c: any) => ({
      id: c.id,
      sender: `${c.otherParticipant?.firstName || ''} ${c.otherParticipant?.lastName || ''}`.trim() || 'Unknown',
      avatar: c.otherParticipant?.avatar || null,
      lastMessage: c.lastMessage || '',
      time: c.lastMessageAt ? timeAgo(c.lastMessageAt) : '',
      unread: c.unread,
    }));
  } catch {
    return [];
  }
}

// ── Training Detail ───────────────────────────────────────────────

export async function fetchTrainingDetail(id: string) {
  const t = await get<any>(`/api/training/${id}`);
  return {
    id: t.id,
    title: t.title,
    provider: {
      id: t.organization?.id || '',
      name: t.organization?.name || '',
      logo: t.organization?.logo || null,
      location: {
        city: t.organization?.locationCity || '',
        state: t.organization?.locationState || '',
        zipCode: '',
      },
      verified: t.organization?.verified ?? false,
    },
    description: t.description || '',
    duration: { value: t.durationValue || 0, unit: t.durationUnit || 'weeks' },
    cost: { amount: t.costAmount || 0, currency: 'USD', isFree: t.isFree ?? true, financialAid: t.financialAid ?? false },
    mode: t.mode || 'online',
    image: t.image || null,
    skills: (t.skills || []).map((ts: any) => ({
      id: ts.skill.id,
      name: ts.skill.name,
      category: ts.skill.category,
    })),
    careerOutcome: t.careerOutcome || '',
    prerequisites: t.prerequisites || [],
    curriculum: t.curriculum || [],
    rating: t.rating ?? 0,
    enrolled: t.enrolled ?? 0,
    completionRate: t.completionRate ?? 0,
    relatedJobs: (t.relatedJobs || []).map((rj: any) => {
      const j = rj.job;
      return {
        id: j.id,
        title: j.title,
        company: { id: j.organization?.id || '', name: j.organization?.name || '', logo: j.organization?.logo || null, verified: true },
        location: { city: j.locationCity || '', state: j.locationState || '', zipCode: '' },
        salary: { min: j.salaryMin, max: j.salaryMax, period: j.salaryPeriod, currency: 'USD' },
        type: j.type,
        description: j.description || '',
        requirements: j.requirements || [],
        benefits: j.benefits || [],
        skills: [],
        matchScore: 85,
        postedAt: j.postedAt,
        isRemote: j.isRemote ?? false,
      };
    }),
  };
}
