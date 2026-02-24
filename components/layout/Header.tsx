'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronLeft } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import ProfileDrawer from './ProfileDrawer';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

interface HeaderProps {
  title?: string;
  showBack?: boolean;
  showAvatar?: boolean;
  onBack?: () => void;
}

const Header: React.FC<HeaderProps> = ({
  title,
  showBack = false,
  showAvatar = true,
  onBack,
}) => {
  const router = useRouter();
  const { user } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const initial = user?.firstName?.[0]?.toUpperCase() || 'U';

  useEffect(() => {
    if (!user?.id) return;

    const fetchCount = () => {
      fetch(`${API_BASE}/api/notifications/${user.id}/unread-count`, { credentials: 'include' })
        .then(r => r.ok ? r.json() : { count: 0 })
        .then(d => setUnreadCount(d.count))
        .catch(() => {});
    };

    fetchCount();
    const interval = setInterval(fetchCount, 15000); // Poll every 15s

    // Re-fetch when app returns to foreground
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') fetchCount();
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [user?.id]);

  const handleBack = () => {
    if (onBack) onBack();
    else router.back();
  };

  return (
    <>
      <header style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 'calc(env(safe-area-inset-top, 0px) + 12px)',
        paddingBottom: '12px',
        paddingLeft: '16px',
        paddingRight: '16px',
        backgroundColor: 'var(--color-white)',
        borderBottom: '1px solid var(--color-neutral-200)',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}>
        {showBack ? (
          <>
            <button
              onClick={handleBack}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                padding: '4px', color: 'var(--color-neutral-900)',
                display: 'flex', alignItems: 'center',
              }}
            >
              <ChevronLeft size={24} />
            </button>
            {title && (
              <span style={{ fontWeight: 600, fontSize: '16px', color: 'var(--color-neutral-900)' }}>
                {title}
              </span>
            )}
            <div style={{ width: '32px' }} />
          </>
        ) : (
          <>
            <h1 style={{ margin: 0, fontSize: '28px', fontWeight: 700, color: 'var(--color-neutral-900)' }}>
              {title || 'Feed'}
            </h1>
            {showAvatar && (
              <button
                onClick={() => setDrawerOpen(true)}
                style={{
                  position: 'relative', width: '36px', height: '36px',
                  borderRadius: '50%', backgroundColor: '#E0E0E0', border: 'none',
                  cursor: 'pointer', display: 'flex', alignItems: 'center',
                  justifyContent: 'center', fontSize: '14px', fontWeight: 600, color: '#333',
                }}
              >
                {initial}
                {unreadCount > 0 && (
                  <span style={{
                    position: 'absolute', top: '-4px', right: '-4px',
                    minWidth: '18px', height: '18px', borderRadius: '9px',
                    backgroundColor: '#DC2626', color: '#fff', fontSize: '10px',
                    fontWeight: 700, display: 'flex', alignItems: 'center',
                    justifyContent: 'center', padding: '0 4px',
                    border: '2px solid var(--color-white)',
                  }}>
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>
            )}
          </>
        )}
      </header>
      <ProfileDrawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} unreadCount={unreadCount} />
    </>
  );
};

export default Header;
