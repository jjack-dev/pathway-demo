'use client';

import React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Newspaper, Briefcase, Calendar, MessageCircle, Search } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';

interface NavItem {
  icon: React.ElementType;
  label: string;
  path: string;
}

const navItems: NavItem[] = [
  { icon: Newspaper, label: 'Feed', path: '/dashboard' },
  { icon: Briefcase, label: 'Jobs', path: '/jobs' },
  { icon: Calendar, label: 'Events', path: '/events' },
  { icon: MessageCircle, label: 'Inbox', path: '/messages' },
];

const BottomNavigation: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  const isActive = (path: string) => pathname?.startsWith(path);
  const isSearchActive = pathname?.startsWith('/search');

  // Adaptive glass tokens
  const glass = {
    bg: isDark ? 'rgba(255, 255, 255, 0.10)' : 'rgba(0, 0, 0, 0.06)',
    activeBg: isDark ? 'rgba(255, 255, 255, 0.20)' : 'rgba(0, 0, 0, 0.10)',
    border: isDark ? 'rgba(255, 255, 255, 0.25)' : 'rgba(255, 255, 255, 0.60)',
    highlightTop: isDark ? 'rgba(255, 255, 255, 0.30)' : 'rgba(255, 255, 255, 0.70)',
    highlightBottom: isDark ? 'rgba(0, 0, 0, 0.10)' : 'rgba(0, 0, 0, 0.04)',
    activeHighlight: isDark ? 'rgba(255,255,255,0.25)' : 'rgba(255,255,255,0.50)',
    color: isDark ? '#fff' : '#1A1D21',
  };

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 40,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'flex-end',
        paddingLeft: '16px',
        paddingRight: '16px',
        paddingBottom: 'max(12px, env(safe-area-inset-bottom, 0px))',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          maxWidth: '400px',
          width: '100%',
          pointerEvents: 'auto',
        }}
      >
        {/* ── Pill nav container ── */}
        <nav
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            gap: '2px',
            padding: '8px 8px',
            borderRadius: '32px',
            background: glass.bg,
            backdropFilter: 'blur(40px) saturate(200%) brightness(1.1)',
            WebkitBackdropFilter: 'blur(40px) saturate(200%) brightness(1.1)',
            border: `0.5px solid ${glass.border}`,
            boxShadow: [
              `inset 0 1px 1px 0 ${glass.highlightTop}`,
              `inset 0 -0.5px 0.5px 0 ${glass.highlightBottom}`,
              '0 8px 32px rgba(0, 0, 0, 0.12)',
              '0 2px 8px rgba(0, 0, 0, 0.06)',
            ].join(', '),
          }}
        >
          {navItems.map(({ icon: Icon, label, path }) => {
            const active = isActive(path);
            return (
              <button
                key={path}
                onClick={() => router.push(path)}
                aria-label={label}
                aria-current={active ? 'page' : undefined}
                style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '3px',
                  padding: '8px 0',
                  borderRadius: '22px',
                  border: 'none',
                  cursor: 'pointer',
                  color: glass.color,
                  backgroundColor: active ? glass.activeBg : 'transparent',
                  boxShadow: active
                    ? `inset 0 1px 1px ${glass.activeHighlight}, 0 1px 4px rgba(0,0,0,0.08)`
                    : 'none',
                  transition: 'background-color 0.25s ease, box-shadow 0.25s ease, opacity 0.25s ease',
                  opacity: active ? 1 : 0.7,
                }}
              >
                <Icon size={22} strokeWidth={active ? 2.2 : 1.6} />
                <span
                  style={{
                    fontSize: '10px',
                    fontWeight: active ? 600 : 500,
                    lineHeight: 1,
                    letterSpacing: '0.2px',
                  }}
                >
                  {label}
                </span>
              </button>
            );
          })}
        </nav>

        {/* ── Standalone circular search button ── */}
        <button
          onClick={() => router.push('/search')}
          aria-label="Search"
          aria-current={isSearchActive ? 'page' : undefined}
          style={{
            width: '56px',
            height: '56px',
            borderRadius: '50%',
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            color: glass.color,
            background: isSearchActive ? glass.activeBg : glass.bg,
            backdropFilter: 'blur(40px) saturate(200%) brightness(1.1)',
            WebkitBackdropFilter: 'blur(40px) saturate(200%) brightness(1.1)',
            border: `0.5px solid ${glass.border}`,
            boxShadow: [
              `inset 0 1px 1px 0 ${glass.highlightTop}`,
              `inset 0 -0.5px 0.5px 0 ${glass.highlightBottom}`,
              '0 8px 32px rgba(0, 0, 0, 0.12)',
              '0 2px 8px rgba(0, 0, 0, 0.06)',
            ].join(', '),
            transition: 'background-color 0.25s ease, box-shadow 0.25s ease',
          }}
        >
          <Search size={22} strokeWidth={isSearchActive ? 2.2 : 1.8} />
        </button>
      </div>
    </div>
  );
};

export default BottomNavigation;
