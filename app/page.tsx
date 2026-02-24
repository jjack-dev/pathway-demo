'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { PORTAL_ROUTES } from '@/components/providers/AuthGuard';

export default function RootPage() {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (loading) return;
    if (user) {
      router.replace(PORTAL_ROUTES[user.role] || '/dashboard');
    } else {
      router.replace('/login');
    }
  }, [user, loading, router]);

  return null;
}
