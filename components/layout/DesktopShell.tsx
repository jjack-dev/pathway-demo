'use client';

import React, { useState } from 'react';
import OrgSidebar, { type SidebarNavItem } from './OrgSidebar';
import OrgTopBar from './OrgTopBar';
import { transitions } from '@/lib/design-tokens';

interface DesktopShellProps {
  navItems: SidebarNavItem[];
  portal: 'employer' | 'trainer';
  orgName?: string;
  orgLogo?: string | null;
  children: React.ReactNode;
}

const SIDEBAR_WIDTH = 240;
const SIDEBAR_COLLAPSED_WIDTH = 68;

const DesktopShell: React.FC<DesktopShellProps> = ({ navItems, portal, orgName, orgLogo, children }) => {
  const [collapsed, setCollapsed] = useState(false);
  const sidebarWidth = collapsed ? SIDEBAR_COLLAPSED_WIDTH : SIDEBAR_WIDTH;

  return (
    <div data-portal={portal} style={{ minHeight: '100vh', backgroundColor: 'var(--color-neutral-50)' }}>
      <OrgSidebar
        navItems={navItems}
        collapsed={collapsed}
        onToggle={() => setCollapsed(!collapsed)}
        orgName={orgName}
        orgLogo={orgLogo}
      />
      <OrgTopBar sidebarWidth={sidebarWidth} />
      <main style={{
        marginLeft: `${sidebarWidth}px`,
        marginTop: '56px',
        padding: '24px',
        transition: `margin-left ${transitions.normal}`,
        minHeight: 'calc(100vh - 56px)',
      }}>
        {children}
      </main>
    </div>
  );
};

export default DesktopShell;
