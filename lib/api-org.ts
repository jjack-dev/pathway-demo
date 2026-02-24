/**
 * API client for org-scoped endpoints (employer & trainer portals).
 */

import { getAuthToken } from './auth';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

function authHeaders(): Record<string, string> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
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

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST', credentials: 'include',
    headers: authHeaders(),
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`API POST ${path}: ${res.status}`);
  return res.json();
}

async function patch<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'PATCH', credentials: 'include',
    headers: authHeaders(),
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`API PATCH ${path}: ${res.status}`);
  return res.json();
}

async function del(path: string): Promise<void> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'DELETE', credentials: 'include',
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error(`API DELETE ${path}: ${res.status}`);
}

// ── Org Jobs ──────────────────────────────────────────────────────
export const fetchOrgJobs = (orgId: string) => get<unknown[]>(`/api/org/${orgId}/jobs`);
export const createJob = (orgId: string, data: unknown) => post(`/api/org/${orgId}/jobs`, data);
export const updateJob = (orgId: string, jobId: string, data: unknown) => patch(`/api/org/${orgId}/jobs/${jobId}`, data);
export const deleteJob = (orgId: string, jobId: string) => del(`/api/org/${orgId}/jobs/${jobId}`);

// ── Org Applicants ────────────────────────────────────────────────
export const fetchOrgApplicants = (orgId: string) => get<unknown[]>(`/api/org/${orgId}/applicants`);
export const fetchJobApplicants = (orgId: string, jobId: string) => get<unknown[]>(`/api/org/${orgId}/jobs/${jobId}/applicants`);
export const updateApplicationStatus = (orgId: string, appId: string, data: unknown) => patch(`/api/org/${orgId}/applications/${appId}`, data);

// ── Org Events ────────────────────────────────────────────────────
export const fetchOrgEvents = (orgId: string) => get<unknown[]>(`/api/org/${orgId}/events`);
export const createEvent = (orgId: string, data: unknown) => post(`/api/org/${orgId}/events`, data);
export const updateEvent = (orgId: string, eventId: string, data: unknown) => patch(`/api/org/${orgId}/events/${eventId}`, data);
export const deleteEvent = (orgId: string, eventId: string) => del(`/api/org/${orgId}/events/${eventId}`);

// ── Org Members ───────────────────────────────────────────────────
export const fetchOrgMembers = (orgId: string) => get<unknown[]>(`/api/org/${orgId}/members`);
export const inviteMember = (orgId: string, data: unknown) => post(`/api/org/${orgId}/members`, data);
export const updateMemberRole = (orgId: string, profileId: string, data: unknown) => patch(`/api/org/${orgId}/members/${profileId}`, data);
export const removeMember = (orgId: string, profileId: string) => del(`/api/org/${orgId}/members/${profileId}`);

// ── Org Profile ───────────────────────────────────────────────────
export const updateOrg = (orgId: string, data: unknown) => patch(`/api/org/${orgId}`, data);
export const fetchOrgAnalytics = (orgId: string) => get(`/api/org/${orgId}/analytics`);

// ── Training Programs ─────────────────────────────────────────────
export const fetchOrgTraining = (orgId: string) => get<unknown[]>(`/api/org/${orgId}/training`);
export const createTraining = (orgId: string, data: unknown) => post(`/api/org/${orgId}/training`, data);
export const updateTraining = (orgId: string, id: string, data: unknown) => patch(`/api/org/${orgId}/training/${id}`, data);
export const deleteTraining = (orgId: string, id: string) => del(`/api/org/${orgId}/training/${id}`);

// ── Ratings ───────────────────────────────────────────────────────
export const fetchOrgRatings = (orgId: string) => get<unknown[]>(`/api/org/${orgId}/ratings`);
export const fetchTrainingAnalytics = (orgId: string) => get(`/api/org/${orgId}/training-analytics`);

// ── Shared ────────────────────────────────────────────────────────
export const fetchUserOrganizations = (profileId: string) => get<unknown[]>(`/api/profiles/${profileId}/organizations`);
export const createOrganization = (data: unknown) => post('/api/organizations', data);
