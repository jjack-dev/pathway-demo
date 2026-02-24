'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Bell, LogOut } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { borderRadius, transitions } from '@/lib/design-tokens';

interface OrgTopBarProps {
  sidebarWidth: number;
}

const OrgTopBar: React.FC<OrgTopBarProps> = ({ sidebarWidth }) => {
  const { user, logout } = useAuth();
  const router = useRouter();

  const initials = user
    ? `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase() || 'U'
    : 'U';
  const fullName = user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'User' : 'User';

  const handleLogout = async () => {
    await logout();
    router.replace('/login');
  };

  return (
    <header style={{
      position: 'fixed',
      top: 0,
      left: `${sidebarWidth}px`,
      right: 0,
      height: '56px',
      backgroundColor: 'var(--color-white)',
      borderBottom: '1px solid var(--color-neutral-200)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'flex-end',
      padding: '0 24px',
      zIndex: 40,
      transition: `left ${transitions.normal}`,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <button
          onClick={() => {}}
          style={{
            background: 'none', border: 'none', cursor: 'pointer',
            color: 'var(--color-neutral-600)', display: 'flex',
            padding: '6px', borderRadius: borderRadius.md,
          }}
          title="Notifications"
        >
          <Bell size={20} />
        </button>

        <div style={{
          display: 'flex', alignItems: 'center', gap: '10px',
          padding: '4px 8px', borderRadius: borderRadius.md,
        }}>
          <div style={{
            width: '32px', height: '32px', borderRadius: '50%',
            backgroundColor: 'var(--color-primary)', display: 'flex',
            alignItems: 'center', justifyContent: 'center',
            fontSize: '13px', fontWeight: 600, color: '#fff',
          }}>
            {initials}
          </div>
          <span style={{ fontSize: '14px', fontWeight: 500, color: 'var(--color-neutral-900)' }}>
            {fullName}
          </span>
        </div>

        <button
          onClick={handleLogout}
          style={{
            background: 'none', border: 'none', cursor: 'pointer',
            color: 'var(--color-neutral-400)', display: 'flex',
            padding: '6px', borderRadius: borderRadius.md,
          }}
          title="Sign out"
        >
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
};

export default OrgTopBar;
