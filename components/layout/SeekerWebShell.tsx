'use client';

import React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Newspaper, Briefcase, Search, Calendar, MessageCircle, Target, Bell, User } from 'lucide-react';
import { useAuth } from '@/lib/auth';

const navItems = [
  { icon: Newspaper, label: 'Feed', path: '/dashboard' },
  { icon: Briefcase, label: 'Jobs', path: '/jobs' },
  { icon: Search, label: 'Search', path: '/search' },
  { icon: Calendar, label: 'Events', path: '/events' },
  { icon: MessageCircle, label: 'Messages', path: '/messages' },
];

/**
 * Desktop web shell for job seekers.
 * Renders a top navigation bar + centered content area.
 * Only used on wide viewports when not in the native app.
 */
export default function SeekerWebShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useAuth();
  const initial = user?.firstName?.[0]?.toUpperCase() || 'U';

  return (
    <div data-portal="seeker" style={{ minHeight: '100vh', backgroundColor: 'var(--color-neutral-50)' }}>
      {/* Top nav bar */}
      <header style={{
        position: 'sticky', top: 0, zIndex: 100,
        backgroundColor: 'rgba(255,255,255,0.97)', backdropFilter: 'blur(12px)',
        borderBottom: '1px solid var(--color-neutral-200)',
      }}>
        <div style={{
          maxWidth: '1100px', margin: '0 auto', padding: '0 24px',
          height: '56px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Target size={22} color="#0D7377" />
            <span style={{ fontSize: '17px', fontWeight: 700, color: '#1A1D21', fontFamily: 'var(--font-plus-jakarta), serif' }}>
              RGV Pathways
            </span>
          </div>

          <nav style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            {navItems.map(({ icon: Icon, label, path }) => {
              const active = pathname === path || pathname?.startsWith(path + '/');
              return (
                <button key={path} onClick={() => router.push(path)} style={{
                  display: 'flex', alignItems: 'center', gap: '6px',
                  padding: '8px 14px', borderRadius: '8px', border: 'none',
                  backgroundColor: active ? 'rgba(13,115,119,0.08)' : 'transparent',
                  color: active ? '#0D7377' : '#5C6370',
                  fontWeight: active ? 600 : 500, fontSize: '14px', cursor: 'pointer',
                }}>
                  <Icon size={18} strokeWidth={active ? 2.2 : 1.6} />
                  {label}
                </button>
              );
            })}
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button onClick={() => router.push('/notifications')} style={{
              background: 'none', border: 'none', cursor: 'pointer', padding: '6px',
              color: '#5C6370', display: 'flex', alignItems: 'center',
            }}>
              <Bell size={20} />
            </button>
            <button onClick={() => router.push('/profile')} style={{
              width: '32px', height: '32px', borderRadius: '50%',
              backgroundColor: '#E0E0E0', border: 'none', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '13px', fontWeight: 600, color: '#333',
            }}>
              {initial}
            </button>
          </div>
        </div>
      </header>

      {/* Content area */}
      <main style={{ maxWidth: '900px', margin: '0 auto', padding: '24px' }}>
        {children}
      </main>
    </div>
  );
}
