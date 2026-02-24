'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import DesktopShell from '@/components/layout/DesktopShell';
import { trainerNavItems } from '@/components/layout/OrgSidebar';
import { OrgProvider, useOrg } from '@/lib/org-context';

function TrainerLayoutInner({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const { activeOrg } = useOrg();
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace('/login');
      return;
    }
    if (user.role !== 'training_provider' && user.role !== 'admin') {
      router.replace('/dashboard');
      return;
    }
    setReady(true);
  }, [user, authLoading, router]);

  if (!ready || authLoading) {
    return (
      <div style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
        backgroundColor: 'var(--color-neutral-50)',
      }}>
        <div style={{
          width: '32px', height: '32px',
          border: '3px solid var(--color-neutral-200)',
          borderTopColor: 'var(--color-primary)',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite',
        }} />
      </div>
    );
  }

  const orgName = activeOrg?.name || 'Training Provider';
  const orgLogo = activeOrg?.logo;

  return (
    <DesktopShell navItems={trainerNavItems} portal="trainer" orgName={orgName} orgLogo={orgLogo}>
      {children}
    </DesktopShell>
  );
}

export default function TrainerLayout({ children }: { children: React.ReactNode }) {
  return (
    <OrgProvider>
      <TrainerLayoutInner>{children}</TrainerLayoutInner>
    </OrgProvider>
  );
}
