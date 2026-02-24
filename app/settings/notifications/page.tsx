'use client';

import React, { useState, useEffect } from 'react';
import Header from '@/components/layout/Header';
import { useAuth } from '@/lib/auth';
import { fetchFullProfile, updateNotificationSettings } from '@/lib/api';

interface Settings {
  jobMatches: boolean;
  eventReminders: boolean;
  pathwayUpdates: boolean;
  messages: boolean;
  marketing: boolean;
}

const defaultSettings: Settings = {
  jobMatches: true, eventReminders: true, pathwayUpdates: true, messages: true, marketing: false,
};

const labels: Record<keyof Settings, string> = {
  jobMatches: 'Job matches',
  eventReminders: 'Event reminders',
  pathwayUpdates: 'Pathway updates',
  messages: 'Messages',
  marketing: 'Marketing & tips',
};

export default function NotificationSettingsPage() {
  const { user } = useAuth();
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user?.id) return;
    fetchFullProfile(user.id).then(p => {
      if (p.notificationSettings) setSettings(p.notificationSettings as any);
    }).catch(() => {});
  }, [user?.id]);

  const toggle = async (key: keyof Settings) => {
    const updated = { ...settings, [key]: !settings[key] };
    setSettings(updated);
    if (!user?.id) return;
    setSaving(true);
    try { await updateNotificationSettings(user.id, updated); } catch {}
    setSaving(false);
  };

  return (
    <>
      <Header title="Notification Settings" showBack />
      <div style={{ padding: '16px' }} className="animate-fade-in">
        {(Object.keys(labels) as (keyof Settings)[]).map(key => (
          <div key={key} style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '16px', backgroundColor: 'var(--color-white)', borderRadius: '12px',
            marginBottom: '8px',
          }}>
            <span style={{ fontSize: '15px', fontWeight: 500 }}>{labels[key]}</span>
            <button
              onClick={() => toggle(key)}
              style={{
                width: '48px', height: '28px', borderRadius: '14px', border: 'none', cursor: 'pointer',
                backgroundColor: settings[key] ? 'var(--color-primary)' : 'var(--color-neutral-300)',
                position: 'relative', transition: 'background-color 0.2s',
              }}
            >
              <div style={{
                width: '22px', height: '22px', borderRadius: '50%', backgroundColor: '#fff',
                position: 'absolute', top: '3px',
                left: settings[key] ? '23px' : '3px', transition: 'left 0.2s',
              }} />
            </button>
          </div>
        ))}
        {saving && <p style={{ fontSize: '13px', color: 'var(--color-neutral-500)', textAlign: 'center' }}>Saving...</p>}
      </div>
    </>
  );
}
