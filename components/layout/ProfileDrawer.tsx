'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  X, Bell, Bookmark, FileText, Building2, QrCode,
  Target, Settings, User, GraduationCap, HelpCircle, LogOut,
} from 'lucide-react';
import { useAuth } from '@/lib/auth';

interface ProfileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  unreadCount?: number;
}

interface MenuItem {
  icon: React.ReactNode;
  label: string;
  action: () => void;
  badge?: number;
}

const DRAWER_BG = '#1A1D21';
const DIVIDER = '#2D3139';
const TEXT_PRIMARY = '#FFFFFF';
const TEXT_SECONDARY = '#9CA3AF';

const ProfileDrawer: React.FC<ProfileDrawerProps> = ({ isOpen, onClose, unreadCount = 0 }) => {
  const router = useRouter();
  const { user, logout } = useAuth();

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  const navigate = (path: string) => {
    onClose();
    router.push(path);
  };

  const handleSignOut = async () => {
    onClose();
    await logout();
    router.replace('/login');
  };

  const initials = user
    ? `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase() || 'U'
    : 'U';
  const fullName = user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'User' : 'User';

  const mainItems: MenuItem[] = [
    { icon: <Bell size={20} />, label: 'Notifications', action: () => navigate('/notifications'), badge: unreadCount },
    { icon: <Bookmark size={20} />, label: 'Saved', action: () => navigate('/saved') },
    { icon: <FileText size={20} />, label: 'Job applications', action: () => navigate('/applications') },
    { icon: <Building2 size={20} />, label: 'Employers', action: () => navigate('/search?type=employers') },
    { icon: <QrCode size={20} />, label: 'QR code for events', action: () => navigate('/events') },
  ];

  const settingsItems: MenuItem[] = [
    { icon: <Target size={20} />, label: 'Career interests', action: () => navigate('/career-interests') },
    { icon: <Settings size={20} />, label: 'Notification settings', action: () => navigate('/settings/notifications') },
    { icon: <User size={20} />, label: 'Account settings', action: () => navigate('/settings/account') },
    { icon: <GraduationCap size={20} />, label: 'School connection', action: () => navigate('/profile') },
  ];

  const bottomItems: MenuItem[] = [
    { icon: <HelpCircle size={20} />, label: 'Help Center', action: () => navigate('/help') },
    { icon: <LogOut size={20} />, label: 'Sign out', action: handleSignOut },
  ];

  const renderItem = (item: MenuItem, idx: number) => (
    <button
      key={idx}
      onClick={item.action}
      style={{
        display: 'flex', alignItems: 'center', gap: '14px',
        width: '100%', padding: '14px 20px', background: 'none', border: 'none',
        color: TEXT_PRIMARY, fontSize: '15px', cursor: 'pointer', textAlign: 'left',
      }}
      onMouseEnter={e => (e.currentTarget.style.backgroundColor = DIVIDER)}
      onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}
    >
      <span style={{ color: TEXT_SECONDARY, display: 'flex' }}>{item.icon}</span>
      <span style={{ flex: 1 }}>{item.label}</span>
      {item.badge != null && item.badge > 0 && (
        <span style={{
          minWidth: '22px', height: '22px', borderRadius: '11px',
          backgroundColor: '#DC2626', color: '#fff', fontSize: '11px', fontWeight: 700,
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 6px',
        }}>
          {item.badge > 9 ? '9+' : item.badge}
        </span>
      )}
    </button>
  );

  const divider = <div style={{ height: '1px', backgroundColor: DIVIDER, margin: '4px 0' }} />;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            style={{
              position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)',
              zIndex: 999,
            }}
          />
          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            style={{
              position: 'fixed', top: 0, right: 0, bottom: 0,
              width: '85%', maxWidth: '360px',
              backgroundColor: DRAWER_BG, zIndex: 1000,
              display: 'flex', flexDirection: 'column',
              overflowY: 'auto',
              paddingTop: 'env(safe-area-inset-top, 0px)',
            }}
          >
            {/* Close button */}
            <div style={{ display: 'flex', justifyContent: 'flex-start', padding: '16px 20px 8px' }}>
              <button
                onClick={onClose}
                aria-label="Close menu"
                style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: '#6B7280', padding: '4px', display: 'flex',
                }}
              >
                <X size={24} />
              </button>
            </div>

            {/* Avatar + Name */}
            <button
              onClick={() => navigate('/profile')}
              style={{
                display: 'flex', alignItems: 'center', gap: '14px',
                padding: '12px 20px 20px', background: 'none', border: 'none',
                cursor: 'pointer', textAlign: 'left', width: '100%',
              }}
            >
              <div style={{
                width: '52px', height: '52px', borderRadius: '50%',
                backgroundColor: 'var(--color-primary)', display: 'flex',
                alignItems: 'center', justifyContent: 'center',
                fontSize: '18px', fontWeight: 700, color: '#fff', flexShrink: 0,
              }}>
                {initials}
              </div>
              <span style={{ fontSize: '18px', fontWeight: 700, color: TEXT_PRIMARY }}>
                {fullName}
              </span>
            </button>

            {divider}
            {mainItems.map(renderItem)}
            {divider}
            {settingsItems.map(renderItem)}
            {divider}
            {bottomItems.map(renderItem)}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default ProfileDrawer;
