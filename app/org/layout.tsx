'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import DesktopShell from '@/components/layout/DesktopShell';
import { employerNavItems } from '@/components/layout/OrgSidebar';
import { OrgProvider, useOrg } from '@/lib/org-context';

function OrgLayoutInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, loading: authLoading } = useAuth();
  const { activeOrg } = useOrg();
  const router = useRouter();
  const [ready, setReady] = useState(false);

  // Public landing page — render children directly, no auth required
  const isPublicPage = pathname === '/org';

  useEffect(() => {
    if (isPublicPage) return;
    if (authLoading) return;
    if (!user) { router.replace('/login'); return; }
    if (user.role !== 'employer' && user.role !== 'admin') { router.replace('/dashboard'); return; }
    setReady(true);
  }, [user, authLoading, router, isPublicPage]);

  if (isPublicPage) return <>{children}</>;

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
          borderRadius: '50%', animation: 'spin 0.8s linear infinite',
        }} />
      </div>
    );
  }

  const orgName = activeOrg?.name || 'Organization';
  const orgLogo = activeOrg?.logo;

  return (
    <DesktopShell navItems={employerNavItems} portal="employer" orgName={orgName} orgLogo={orgLogo}>
      {children}
    </DesktopShell>
  );
}

export default function OrgLayout({ children }: { children: React.ReactNode }) {
  return (
    <OrgProvider>
      <OrgLayoutInner>{children}</OrgLayoutInner>
    </OrgProvider>
  );
}
