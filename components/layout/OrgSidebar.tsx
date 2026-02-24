'use client';

import React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard, Briefcase, Users, Calendar, Building2,
  MessageCircle, BarChart3, Settings, GraduationCap, Star,
  ChevronLeft, ChevronRight, Target, Search,
} from 'lucide-react';
import { borderRadius, transitions } from '@/lib/design-tokens';

export interface SidebarNavItem {
  icon: React.ElementType;
  label: string;
  path: string;
}

export const employerNavItems: SidebarNavItem[] = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/org/dashboard' },
  { icon: Briefcase, label: 'Job Postings', path: '/org/jobs' },
  { icon: Users, label: 'Applicants', path: '/org/applicants' },
  { icon: Search, label: 'Candidates', path: '/org/candidates' },
  { icon: Calendar, label: 'Events', path: '/org/events' },
  { icon: Building2, label: 'Organization', path: '/org/organization' },
  { icon: MessageCircle, label: 'Messages', path: '/org/messages' },
  { icon: BarChart3, label: 'Analytics', path: '/org/analytics' },
  { icon: Settings, label: 'Settings', path: '/org/settings' },
];

export const trainerNavItems: SidebarNavItem[] = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/trainer/dashboard' },
  { icon: GraduationCap, label: 'Programs', path: '/trainer/programs' },
  { icon: Building2, label: 'Organization', path: '/trainer/organization' },
  { icon: Star, label: 'Ratings', path: '/trainer/ratings' },
  { icon: BarChart3, label: 'Analytics', path: '/trainer/analytics' },
  { icon: Settings, label: 'Settings', path: '/trainer/settings' },
];

interface OrgSidebarProps {
  navItems: SidebarNavItem[];
  collapsed: boolean;
  onToggle: () => void;
  orgName?: string;
  orgLogo?: string | null;
}

const OrgSidebar: React.FC<OrgSidebarProps> = ({ navItems, collapsed, onToggle, orgName, orgLogo }) => {
  const pathname = usePathname();
  const router = useRouter();

  const isActive = (path: string) => pathname === path || pathname.startsWith(path + '/');

  return (
    <aside style={{
      width: collapsed ? '68px' : '240px',
      minHeight: '100vh',
      backgroundColor: '#1A1D21',
      display: 'flex',
      flexDirection: 'column',
      transition: `width ${transitions.normal}`,
      position: 'fixed',
      top: 0,
      left: 0,
      bottom: 0,
      zIndex: 50,
    }}>
      {/* Logo / Brand */}
      <div style={{
        padding: collapsed ? '20px 12px' : '20px 16px',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        borderBottom: '1px solid #2D3139',
      }}>
        <div style={{
          width: '36px', height: '36px', borderRadius: borderRadius.md,
          backgroundColor: 'var(--color-primary)', display: 'flex',
          alignItems: 'center', justifyContent: 'center', flexShrink: 0,
        }}>
          {orgLogo ? (
            <span style={{ fontSize: '20px' }}>{orgLogo}</span>
          ) : (
            <Target size={20} color="#fff" />
          )}
        </div>
        {!collapsed && (
          <div style={{ overflow: 'hidden' }}>
            <p style={{ margin: 0, fontSize: '14px', fontWeight: 600, color: '#fff', whiteSpace: 'nowrap' }}>
              {orgName || 'RGV Pathways'}
            </p>
            <p style={{ margin: 0, fontSize: '11px', color: '#6B7280' }}>Portal</p>
          </div>
        )}
      </div>

      {/* Nav Items */}
      <nav style={{ flex: 1, padding: '12px 8px', display: 'flex', flexDirection: 'column', gap: '2px' }}>
        {navItems.map(({ icon: Icon, label, path }) => {
          const active = isActive(path);
          return (
            <button
              key={path}
              onClick={() => router.push(path)}
              title={collapsed ? label : undefined}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: collapsed ? '10px 12px' : '10px 12px',
                borderRadius: borderRadius.md,
                border: 'none',
                cursor: 'pointer',
                backgroundColor: active ? 'rgba(20, 163, 168, 0.15)' : 'transparent',
                color: active ? '#14A3A8' : '#9CA3AF',
                fontSize: '14px',
                fontWeight: active ? 600 : 400,
                width: '100%',
                textAlign: 'left',
                transition: `background-color ${transitions.fast}, color ${transitions.fast}`,
                justifyContent: collapsed ? 'center' : 'flex-start',
              }}
              onMouseEnter={e => {
                if (!active) e.currentTarget.style.backgroundColor = '#2D3139';
              }}
              onMouseLeave={e => {
                if (!active) e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              <Icon size={20} strokeWidth={active ? 2.2 : 1.6} />
              {!collapsed && <span>{label}</span>}
            </button>
          );
        })}
      </nav>

      {/* Collapse toggle */}
      <div style={{ padding: '12px 8px', borderTop: '1px solid #2D3139' }}>
        <button
          onClick={onToggle}
          style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            width: '100%', padding: '8px', borderRadius: borderRadius.md,
            border: 'none', cursor: 'pointer', backgroundColor: 'transparent',
            color: '#6B7280', transition: `color ${transitions.fast}`,
          }}
          onMouseEnter={e => (e.currentTarget.style.color = '#9CA3AF')}
          onMouseLeave={e => (e.currentTarget.style.color = '#6B7280')}
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          {!collapsed && <span style={{ marginLeft: '8px', fontSize: '13px' }}>Collapse</span>}
        </button>
      </div>
    </aside>
  );
};

export default OrgSidebar;
