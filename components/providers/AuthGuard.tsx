'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { isNativeApp } from '@/lib/platform';
import { setRouter } from '@/lib/navigation';

const PUBLIC_PATHS = ['/login', '/signup', '/', '/org'];

/** Role → default landing page */
export const PORTAL_ROUTES: Record<string, string> = {
  job_seeker: '/dashboard',
  employer: '/org/dashboard',
  training_provider: '/trainer/dashboard',
  admin: '/org/dashboard',
};

/** Role → allowed URL prefixes */
export const PORTAL_PREFIXES: Record<string, string[]> = {
  job_seeker: [
    '/dashboard', '/jobs', '/events', '/messages', '/pathway', '/search',
    '/saved', '/applications', '/notifications', '/profile', '/settings',
    '/career-interests', '/onboarding', '/help', '/chat', '/training',
    '/job-detail', '/training-detail',
  ],
  employer: ['/org'],
  training_provider: ['/trainer'],
  admin: ['/org', '/trainer'],
};

function isAllowedPath(role: string, pathname: string): boolean {
  const prefixes = PORTAL_PREFIXES[role];
  if (!prefixes) return false;
  return prefixes.some(p => pathname === p || pathname.startsWith(p + '/'));
}

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  // Register router for navigation helpers (navigateToJob, etc.)
  useEffect(() => { setRouter(router); }, [router]);

  useEffect(() => {
    if (loading) return;

    const isPublic = PUBLIC_PATHS.some(p => pathname === p || pathname.startsWith(p + '?'));

    // Native app users cannot access org/trainer portals
    if (isNativeApp() && (pathname.startsWith('/org/') || pathname.startsWith('/trainer/'))) {
      router.replace('/dashboard');
      return;
    }

    if (!user && !isPublic) {
      router.replace('/login');
    } else if (user) {
      const landing = PORTAL_ROUTES[user.role] || '/dashboard';

      // Redirect from auth/root pages to portal home
      if (pathname === '/login' || pathname === '/signup' || pathname === '/' || pathname === '/org') {
        router.replace(landing);
        return;
      }

      // Prevent cross-portal access
      if (!isPublic && !isAllowedPath(user.role, pathname)) {
        router.replace(landing);
      }
    }
  }, [user, loading, pathname, router]);

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'var(--color-neutral-50)',
      }}>
        <div style={{
          width: '32px',
          height: '32px',
          border: '3px solid var(--color-neutral-200)',
          borderTopColor: 'var(--color-primary)',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite',
        }} />
      </div>
    );
  }

  return <>{children}</>;
}
