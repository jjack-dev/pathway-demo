'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import PageHeader from '@/components/shared/PageHeader';
import { borderRadius, shadows } from '@/lib/design-tokens';
import { useOrg } from '@/lib/org-context';
import { createEvent } from '@/lib/api-org';

const eventTypes = [
  { value: 'career_fair', label: 'Career Fair' },
  { value: 'workshop', label: 'Workshop' },
  { value: 'info_session', label: 'Info Session' },
  { value: 'networking', label: 'Networking' },
  { value: 'other', label: 'Other' },
];

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '10px 14px', borderRadius: borderRadius.md,
  border: '1.5px solid var(--color-neutral-200)', fontSize: '14px',
  backgroundColor: 'var(--color-white)', outline: 'none', boxSizing: 'border-box',
};

const labelStyle: React.CSSProperties = {
  display: 'block', fontSize: '13px', fontWeight: 600,
  color: 'var(--color-neutral-900)', marginBottom: '6px',
};

export default function NewEventPage() {
  const router = useRouter();
  const { activeOrg } = useOrg();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: '', description: '', eventType: 'career_fair',
    startAt: '', endAt: '',
    locationName: '', locationCity: '', locationState: 'TX', locationZip: '',
  });

  const set = (field: string, value: string) => setForm(prev => ({ ...prev, [field]: value }));

  const handleSubmit = async () => {
    if (!form.title.trim() || !form.startAt) return;
    setSaving(true);
    if (!activeOrg) return;
    try {
      await createEvent(activeOrg.id, {
        ...form,
        startAt: new Date(form.startAt).toISOString(),
        endAt: form.endAt ? new Date(form.endAt).toISOString() : null,
      });
      router.push('/org/events');
    } catch (e) { console.error(e); setSaving(false); }
  };

  return (
    <div className="animate-fade-in-up">
      <PageHeader title="Create Event" subtitle="Set up a new event for your organization." />
      <div style={{
        backgroundColor: 'var(--color-white)', borderRadius: borderRadius.xl,
        boxShadow: shadows.raised, padding: '24px', maxWidth: '720px',
      }}>
        <div style={{ marginBottom: '16px' }}>
          <label style={labelStyle}>Event Title *</label>
          <input style={inputStyle} value={form.title} onChange={e => set('title', e.target.value)}
            placeholder="e.g. RGV Healthcare Career Fair" />
        </div>
        <div style={{ marginBottom: '16px' }}>
          <label style={labelStyle}>Description</label>
          <textarea style={{ ...inputStyle, minHeight: '100px', resize: 'vertical' }}
            value={form.description} onChange={e => set('description', e.target.value)}
            placeholder="Describe the event..." />
        </div>
        <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>Event Type</label>
            <select style={inputStyle} value={form.eventType} onChange={e => set('eventType', e.target.value)}>
              {eventTypes.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>Start Date & Time *</label>
            <input style={inputStyle} type="datetime-local" value={form.startAt} onChange={e => set('startAt', e.target.value)} />
          </div>
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>End Date & Time</label>
            <input style={inputStyle} type="datetime-local" value={form.endAt} onChange={e => set('endAt', e.target.value)} />
          </div>
        </div>
        <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
          <div style={{ flex: 2 }}>
            <label style={labelStyle}>Venue Name</label>
            <input style={inputStyle} value={form.locationName} onChange={e => set('locationName', e.target.value)}
              placeholder="McAllen Convention Center" />
          </div>
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>City</label>
            <input style={inputStyle} value={form.locationCity} onChange={e => set('locationCity', e.target.value)}
              placeholder="McAllen" />
          </div>
        </div>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '24px' }}>
          <button onClick={() => router.back()} style={{
            padding: '10px 20px', borderRadius: borderRadius.md, fontSize: '14px', fontWeight: 500,
            border: '1px solid var(--color-neutral-200)', backgroundColor: 'var(--color-white)',
            color: 'var(--color-neutral-600)', cursor: 'pointer',
          }}>Cancel</button>
          <button onClick={handleSubmit} disabled={saving || !form.title.trim() || !form.startAt} style={{
            padding: '10px 20px', borderRadius: borderRadius.md, fontSize: '14px', fontWeight: 600,
            border: 'none', backgroundColor: 'var(--color-primary)', color: '#fff', cursor: 'pointer',
          }}>{saving ? 'Creating...' : 'Create Event'}</button>
        </div>
      </div>
    </div>
  );
}
