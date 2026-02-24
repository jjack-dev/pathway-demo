'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { isNativeApp } from '@/lib/platform';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
const TOKEN_KEY = 'rgv_auth_token';

// ── Token storage (accessible from api.ts) ────────────────────────

let _token: string | null = null;

export function getAuthToken(): string | null {
  if (_token) return _token;
  if (typeof window !== 'undefined') {
    _token = localStorage.getItem(TOKEN_KEY);
  }
  return _token;
}

function setAuthToken(token: string | null) {
  _token = token;
  if (typeof window !== 'undefined') {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  }
}

// ── Types ─────────────────────────────────────────────────────────

interface AuthUser {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role: string;
  onboardingStatus: string;
  profileCompletion?: number;
  skills?: string[];
  memberships?: Array<{
    orgId: string;
    role: string;
    organization: {
      id: string;
      name: string;
      slug: string;
      logo?: string;
      orgTypes: string[];
    };
  }>;
}

interface SendOtpResult {
  ok?: boolean;
  devCode?: string;
  expiresIn?: number;
  isExistingAccount?: boolean;
  accountRole?: string;
  error?: string;
}

interface VerifyOtpResult {
  token?: string;
  profile?: AuthUser;
  isNewAccount?: boolean;
  error?: string;
}

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  sendOtp: (data: { email?: string; phone?: string; firstName?: string; lastName?: string; role?: string }) => Promise<SendOtpResult>;
  verifyOtp: (data: { email?: string; phone?: string; code: string }) => Promise<VerifyOtpResult>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  checkEmail: (email: string) => Promise<{ status: string; role?: string }>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

function authHeaders(): Record<string, string> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const token = getAuthToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;
  headers['X-Platform'] = isNativeApp() ? 'mobile' : 'web';
  return headers;
}

async function apiFetch(path: string, opts?: RequestInit) {
  return fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    ...opts,
    headers: { ...authHeaders(), ...(opts?.headers || {}) },
  });
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const res = await apiFetch('/api/auth/me');
      if (res.ok) {
        setUser(await res.json());
      } else {
        setUser(null);
        setAuthToken(null);
      }
    } catch {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    refreshUser().finally(() => setLoading(false));
  }, [refreshUser]);

  const sendOtp = async (data: { email?: string; phone?: string; firstName?: string; lastName?: string; role?: string }): Promise<SendOtpResult> => {
    try {
      const res = await apiFetch('/api/auth/send-otp', {
        method: 'POST',
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) return { error: json.error || 'Failed to send code' };
      return json;
    } catch {
      return { error: 'Network error' };
    }
  };

  const verifyOtp = async (data: { email?: string; phone?: string; code: string }): Promise<VerifyOtpResult> => {
    try {
      const res = await apiFetch('/api/auth/verify-otp', {
        method: 'POST',
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) return { error: json.error || 'Verification failed' };
      // Store the JWT token for cross-origin auth (Capacitor)
      if (json.token) setAuthToken(json.token);
      if (json.profile) setUser(json.profile);
      return json;
    } catch {
      return { error: 'Network error' };
    }
  };

  const logout = async () => {
    await apiFetch('/api/auth/logout', { method: 'POST' });
    setAuthToken(null);
    setUser(null);
  };

  const checkEmail = async (email: string) => {
    try {
      const res = await apiFetch('/api/auth/check-email', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      return await res.json();
    } catch {
      return { status: 'error' };
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, sendOtp, verifyOtp, logout, refreshUser, checkEmail }}>
      {children}
    </AuthContext.Provider>
  );
}
