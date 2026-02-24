import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { parse as parseCookie } from 'cookie';
import prisma from './db';

const JWT_SECRET = process.env.JWT_SECRET || 'rgv-pathways-local-dev-secret';
const TOKEN_EXPIRY = '7d';
const COOKIE_NAME = 'rgv_token';
const OTP_EXPIRY_MS = 5 * 60 * 1000; // 5 minutes

export interface AuthPayload {
  profileId: string;
  email: string;
  role: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthPayload;
    }
  }
}

// ── In-memory OTP store (dev only) ────────────────────────────────
interface OtpEntry {
  code: string;
  email: string;
  expiresAt: number;
  firstName?: string;
  lastName?: string;
  role?: string;
  phone?: string;
}

const otpStore = new Map<string, OtpEntry>();

function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// ── Helpers ───────────────────────────────────────────────────────

function signToken(payload: AuthPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: TOKEN_EXPIRY });
}

function setTokenCookie(res: Response, token: string) {
  res.setHeader('Set-Cookie', `${COOKIE_NAME}=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${7 * 24 * 60 * 60}`);
}

function clearTokenCookie(res: Response) {
  res.setHeader('Set-Cookie', `${COOKIE_NAME}=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0`);
}

function profileResponse(profile: any) {
  return {
    id: profile.id,
    email: profile.email,
    firstName: profile.firstName,
    lastName: profile.lastName,
    role: profile.role,
    onboardingStatus: profile.onboardingStatus,
    profileCompletion: profile.profileCompletion,
  };
}

// ── Middleware ─────────────────────────────────────────────────────

export function authMiddleware(req: Request, _res: Response, next: NextFunction) {
  try {
    const cookies = req.headers.cookie ? parseCookie(req.headers.cookie) : {};
    const token = cookies[COOKIE_NAME] || req.headers.authorization?.replace('Bearer ', '');
    if (token) {
      req.user = jwt.verify(token, JWT_SECRET) as AuthPayload;
    }
  } catch {
    // Invalid token — continue as unauthenticated
  }
  next();
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  next();
}

// ── Send OTP ──────────────────────────────────────────────────────
// Generates a 6-digit code and returns it in the response.
// In production this would send via email/SMS instead.

export async function sendOtp(req: Request, res: Response) {
  const { email, phone, firstName, lastName, role } = req.body;
  const contact = email || phone;

  if (!contact) {
    return res.status(400).json({ error: 'Email or phone is required' });
  }

  const normalized = (email || '').toLowerCase().trim();
  const code = generateOtp();
  const key = normalized || phone;

  // Check if account exists
  const existing = normalized
    ? await prisma.profile.findUnique({ where: { email: normalized }, select: { id: true, role: true } })
    : null;

  otpStore.set(key, {
    code,
    email: normalized,
    expiresAt: Date.now() + OTP_EXPIRY_MS,
    firstName,
    lastName,
    role,
    phone,
  });

  // Clean expired entries periodically
  for (const [k, v] of otpStore) {
    if (v.expiresAt < Date.now()) otpStore.delete(k);
  }

  console.log(`[DEV OTP] ${key} → ${code}`);

  res.json({
    ok: true,
    // DEV ONLY: return the code so the UI can display it
    devCode: code,
    expiresIn: OTP_EXPIRY_MS / 1000,
    isExistingAccount: !!existing,
    accountRole: existing?.role,
  });
}

// ── Verify OTP ────────────────────────────────────────────────────
// Validates the code. If the account doesn't exist, creates it.

export async function verifyOtp(req: Request, res: Response) {
  const { email, phone, code } = req.body;
  const key = (email || '').toLowerCase().trim() || phone;

  if (!key || !code) {
    return res.status(400).json({ error: 'Contact and code are required' });
  }

  const entry = otpStore.get(key);

  if (!entry) {
    return res.status(400).json({ error: 'No verification code found. Request a new one.' });
  }
  if (entry.expiresAt < Date.now()) {
    otpStore.delete(key);
    return res.status(400).json({ error: 'Code expired. Request a new one.' });
  }
  if (entry.code !== code) {
    return res.status(400).json({ error: 'Invalid code. Please try again.' });
  }

  // Code is valid — consume it
  otpStore.delete(key);

  const normalized = entry.email;

  // Find or create profile
  let profile = normalized
    ? await prisma.profile.findUnique({ where: { email: normalized } })
    : null;

  // Enforce job_seeker role for mobile clients (Capacitor iOS app)
  const isMobileClient = req.headers['x-platform'] === 'mobile';

  // For phone-based auth, check by phone placeholder email
  if (!profile && !normalized && entry.phone) {
    const phoneEmail = `phone_${entry.phone}@local.dev`;
    profile = await prisma.profile.findUnique({ where: { email: phoneEmail } });
    if (!profile) {
      profile = await prisma.profile.create({
        data: {
          email: phoneEmail,
          firstName: entry.firstName || null,
          lastName: entry.lastName || null,
          phone: entry.phone,
          role: isMobileClient ? 'job_seeker' : ((entry.role as any) || 'job_seeker'),
          onboardingStatus: 'required',
        },
      });
    }
  } else if (!profile && normalized) {
    profile = await prisma.profile.create({
      data: {
        email: normalized,
        firstName: entry.firstName || null,
        lastName: entry.lastName || null,
        phone: entry.phone || null,
        role: isMobileClient ? 'job_seeker' : ((entry.role as any) || 'job_seeker'),
        onboardingStatus: 'required',
      },
    });
  }

  if (!profile) {
    return res.status(500).json({ error: 'Failed to create account' });
  }

  const payload: AuthPayload = { profileId: profile.id, email: profile.email, role: profile.role };
  const token = signToken(payload);
  setTokenCookie(res, token);

  res.json({
    token,
    profile: profileResponse(profile),
  });
}

// ── Check Email ───────────────────────────────────────────────────

export async function checkEmail(req: Request, res: Response) {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'Email is required' });

  const profile = await prisma.profile.findUnique({
    where: { email: email.toLowerCase().trim() },
    select: { id: true, role: true },
  });

  if (!profile) {
    return res.json({ status: 'not_found' });
  }
  return res.json({ status: 'found', role: profile.role });
}

// ── Me ────────────────────────────────────────────────────────────

export async function me(req: Request, res: Response) {
  if (!req.user) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  const profile = await prisma.profile.findUnique({
    where: { id: req.user.profileId },
    include: {
      jobSeekerProfile: true,
      skills: { include: { skill: true } },
      orgMemberships: {
        include: {
          organization: {
            select: { id: true, name: true, slug: true, logo: true, orgTypes: true },
          },
        },
      },
    },
  });

  if (!profile) {
    return res.status(404).json({ error: 'Profile not found' });
  }

  res.json({
    id: profile.id,
    email: profile.email,
    firstName: profile.firstName,
    lastName: profile.lastName,
    role: profile.role,
    onboardingStatus: profile.onboardingStatus,
    profileCompletion: profile.profileCompletion,
    jobSeekerProfile: profile.jobSeekerProfile,
    skills: profile.skills.map(us => us.skill.name),
    memberships: profile.orgMemberships.map(m => ({
      orgId: m.orgId,
      role: m.role,
      organization: m.organization,
    })),
  });
}

// ── Logout ────────────────────────────────────────────────────────

export async function logout(_req: Request, res: Response) {
  clearTokenCookie(res);
  res.json({ ok: true });
}
