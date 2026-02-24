'use client';

import React, { useState } from 'react';
import PageHeader from '@/components/shared/PageHeader';
import { borderRadius, shadows } from '@/lib/design-tokens';
import { useOrg } from '@/lib/org-context';
import { updateOrg } from '@/lib/api-org';

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '10px 14px', borderRadius: borderRadius.md,
  border: '1.5px solid var(--color-neutral-200)', fontSize: '14px',
  backgroundColor: 'var(--color-white)', outline: 'none', boxSizing: 'border-box',
};

const labelStyle: React.CSSProperties = {
  display: 'block', fontSize: '13px', fontWeight: 600,
  color: 'var(--color-neutral-900)', marginBottom: '6px',
};

export default function OrgProfilePage() {
  const { activeOrg } = useOrg();
  const org = activeOrg;

  const [form, setForm] = useState({
    name: org?.name || '',
    description: (org as any)?.description || '',
    website: (org as any)?.website || '',
    industry: (org as any)?.industry || '',
    locationCity: (org as any)?.locationCity || '',
    locationState: (org as any)?.locationState || 'TX',
    locationZip: (org as any)?.locationZip || '',
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const set = (field: string, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
    setSaved(false);
  };

  const handleSave = async () => {
    setSaving(true);
    if (activeOrg) {
      try { await updateOrg(activeOrg.id, form); } catch (e) { console.error(e); }
    }
    setTimeout(() => { setSaving(false); setSaved(true); }, 0);
  };

  return (
    <div className="animate-fade-in-up">
      <PageHeader title="Organization" subtitle="Manage your organization's profile." />
      <div style={{
        backgroundColor: 'var(--color-white)', borderRadius: borderRadius.xl,
        boxShadow: shadows.raised, padding: '24px', maxWidth: '720px',
      }}>
        <div style={{ marginBottom: '16px' }}>
          <label style={labelStyle}>Organization Name</label>
          <input style={inputStyle} value={form.name} onChange={e => set('name', e.target.value)} />
        </div>
        <div style={{ marginBottom: '16px' }}>
          <label style={labelStyle}>Description</label>
          <textarea style={{ ...inputStyle, minHeight: '100px', resize: 'vertical' }}
            value={form.description} onChange={e => set('description', e.target.value)}
            placeholder="Tell job seekers about your organization..." />
        </div>
        <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>Website</label>
            <input style={inputStyle} value={form.website} onChange={e => set('website', e.target.value)}
              placeholder="https://..." />
          </div>
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>Industry</label>
            <input style={inputStyle} value={form.industry} onChange={e => set('industry', e.target.value)}
              placeholder="Healthcare" />
          </div>
        </div>
        <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
          <div style={{ flex: 2 }}>
            <label style={labelStyle}>City</label>
            <input style={inputStyle} value={form.locationCity} onChange={e => set('locationCity', e.target.value)} />
          </div>
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>State</label>
            <input style={inputStyle} value={form.locationState} onChange={e => set('locationState', e.target.value)} />
          </div>
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>ZIP</label>
            <input style={inputStyle} value={form.locationZip} onChange={e => set('locationZip', e.target.value)} />
          </div>
        </div>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
          {saved && <span style={{ fontSize: '13px', color: '#059669', alignSelf: 'center' }}>Saved</span>}
          <button onClick={handleSave} disabled={saving} style={{
            padding: '10px 20px', borderRadius: borderRadius.md, fontSize: '14px', fontWeight: 600,
            border: 'none', backgroundColor: 'var(--color-primary)', color: '#fff', cursor: 'pointer',
          }}>{saving ? 'Saving...' : 'Save Changes'}</button>
        </div>
      </div>
    </div>
  );
}
