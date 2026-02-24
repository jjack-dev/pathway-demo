'use client';

import React, { useState, useCallback } from 'react';
import { Briefcase, Calendar, Target, MessageCircle, Bell, CheckCheck } from 'lucide-react';
import SeekerLayout from '@/components/layout/SeekerLayout';
import { useAuth } from '@/lib/auth';
import { fetchNotifications, markNotificationRead, markAllNotificationsRead } from '@/lib/api';

const iconMap: Record<string, { icon: React.ElementType; color: string }> = {
  job_match: { icon: Briefcase, color: 'var(--color-primary)' },
  event: { icon: Calendar, color: 'var(--color-accent-gold, #D4A056)' },
  pathway: { icon: Target, color: 'var(--color-success, #0D7377)' },
  message: { icon: MessageCircle, color: 'var(--color-primary)' },
  application: { icon: Briefcase, color: 'var(--color-info, #2563EB)' },
  system: { icon: Bell, color: 'var(--color-neutral-600)' },
};

export default function NotificationsPage() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<any[]>([]);

  React.useEffect(() => {
    if (!user?.id) return;
    fetchNotifications(user.id).then(setNotifications).catch(console.error);
  }, [user?.id]);

  const handleMarkRead = useCallback(async (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    try { await markNotificationRead(id); } catch { /* already updated optimistically */ }
  }, []);

  const handleMarkAllRead = useCallback(async () => {
    if (!user?.id) return;
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    try { await markAllNotificationsRead(user.id); } catch { /* already updated optimistically */ }
  }, [user?.id]);

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <SeekerLayout title="Notifications" showBack showAvatar={false}>
      <div style={{ padding: '16px', paddingBottom: '120px' }} className="animate-fade-in">
        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllRead}
            style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              marginBottom: '12px', marginLeft: 'auto',
              padding: '8px 14px', borderRadius: '8px',
              border: '1px solid var(--color-neutral-200)',
              background: 'var(--color-white)', cursor: 'pointer',
              fontSize: '13px', color: 'var(--color-primary)', fontWeight: 500,
            }}
          >
            <CheckCheck size={16} /> Mark all read
          </button>
        )}

        {notifications.length === 0 && (
          <div style={{ textAlign: 'center', padding: '48px 16px', color: 'var(--color-neutral-400)' }}>
            <Bell size={40} style={{ margin: '0 auto 12px', opacity: 0.4 }} />
            <p style={{ fontSize: '15px' }}>No notifications yet</p>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {notifications.map((notification) => {
            const { icon: Icon, color } = iconMap[notification.type] || { icon: Bell, color: 'var(--color-neutral-600)' };
            return (
              <div
                key={notification.id}
                onClick={() => !notification.read && handleMarkRead(notification.id)}
                style={{
                  display: 'flex',
                  gap: '12px',
                  padding: '16px',
                  borderRadius: '12px',
                  cursor: notification.read ? 'default' : 'pointer',
                  backgroundColor: notification.read ? 'var(--color-white)' : 'var(--color-success-light, #E6F4F4)',
                  transition: 'background-color 0.2s ease',
                }}
              >
                <div style={{
                  width: '40px', height: '40px', borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0, backgroundColor: `${color}20`,
                }}>
                  <Icon size={20} color={color} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ margin: '0 0 2px', fontWeight: 600, fontSize: '14px' }}>{notification.title}</p>
                  <p style={{
                    margin: '0 0 4px', fontSize: '14px', color: 'var(--color-neutral-600)',
                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                  }}>
                    {notification.message}
                  </p>
                  <p style={{ margin: 0, fontSize: '12px', color: 'var(--color-neutral-400, #9CA3AF)' }}>
                    {notification.time}
                  </p>
                </div>
                {!notification.read && (
                  <div style={{
                    width: '8px', height: '8px', borderRadius: '50%',
                    backgroundColor: 'var(--color-primary)', flexShrink: 0, marginTop: '8px',
                  }} />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </SeekerLayout>
  );
}
