'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import PageHeader from '@/components/shared/PageHeader';
import { borderRadius, shadows } from '@/lib/design-tokens';
import { useOrg } from '@/lib/org-context';
import { createJob } from '@/lib/api-org';

const jobTypes = [
  { value: 'full_time', label: 'Full-time' },
  { value: 'part_time', label: 'Part-time' },
  { value: 'contract', label: 'Contract' },
  { value: 'internship', label: 'Internship' },
  { value: 'temporary', label: 'Temporary' },
];

const workSettings = [
  { value: 'on_site', label: 'On-site' },
  { value: 'hybrid', label: 'Hybrid' },
  { value: 'remote', label: 'Remote' },
];

const salaryPeriods = [
  { value: 'hourly', label: 'Per hour' },
  { value: 'yearly', label: 'Per year' },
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

export default function NewJobPage() {
  const router = useRouter();
  const { activeOrg } = useOrg();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: '', description: '', locationCity: '', locationState: 'TX', locationZip: '',
    type: 'full_time', workSetting: 'on_site',
    salaryMin: '', salaryMax: '', salaryPeriod: 'hourly',
    requirements: '', benefits: '',
  });

  const set = (field: string, value: string) => setForm(prev => ({ ...prev, [field]: value }));

  const handleSubmit = async (status: 'draft' | 'published') => {
    if (!form.title.trim() || !form.description.trim()) return;
    setSaving(true);

    if (!activeOrg) return;
    try {
      await createJob(activeOrg.id, {
        title: form.title, description: form.description,
        locationCity: form.locationCity || null, locationState: form.locationState || null,
        locationZip: form.locationZip || null,
        type: form.type, workSetting: form.workSetting,
        salaryMin: form.salaryMin ? parseInt(form.salaryMin) : null,
        salaryMax: form.salaryMax ? parseInt(form.salaryMax) : null,
        salaryPeriod: form.salaryMin ? form.salaryPeriod : null,
        requirements: form.requirements ? form.requirements.split('\n').filter(Boolean) : [],
        benefits: form.benefits ? form.benefits.split('\n').filter(Boolean) : [],
        status,
      });
      router.push('/org/jobs');
    } catch (e) {
      console.error(e);
      setSaving(false);
    }
  };

  return (
    <div className="animate-fade-in-up">
      <PageHeader title="Create Job Posting" subtitle="Fill in the details below." />

      <div style={{
        backgroundColor: 'var(--color-white)', borderRadius: borderRadius.xl,
        boxShadow: shadows.raised, padding: '24px', maxWidth: '720px',
      }}>
        {/* Title */}
        <div style={{ marginBottom: '16px' }}>
          <label style={labelStyle}>Job Title *</label>
          <input style={inputStyle} value={form.title} onChange={e => set('title', e.target.value)}
            placeholder="e.g. Data Entry Specialist" />
        </div>

        {/* Description */}
        <div style={{ marginBottom: '16px' }}>
          <label style={labelStyle}>Description *</label>
          <textarea style={{ ...inputStyle, minHeight: '120px', resize: 'vertical' }}
            value={form.description} onChange={e => set('description', e.target.value)}
            placeholder="Describe the role, responsibilities, and ideal candidate..." />
        </div>

        {/* Location */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
          <div style={{ flex: 2 }}>
            <label style={labelStyle}>City</label>
            <input style={inputStyle} value={form.locationCity} onChange={e => set('locationCity', e.target.value)}
              placeholder="McAllen" />
          </div>
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>State</label>
            <input style={inputStyle} value={form.locationState} onChange={e => set('locationState', e.target.value)} />
          </div>
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>ZIP</label>
            <input style={inputStyle} value={form.locationZip} onChange={e => set('locationZip', e.target.value)}
              placeholder="78501" />
          </div>
        </div>

        {/* Type & Work Setting */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>Job Type</label>
            <select style={inputStyle} value={form.type} onChange={e => set('type', e.target.value)}>
              {jobTypes.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </div>
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>Work Setting</label>
            <select style={inputStyle} value={form.workSetting} onChange={e => set('workSetting', e.target.value)}>
              {workSettings.map(w => <option key={w.value} value={w.value}>{w.label}</option>)}
            </select>
          </div>
        </div>

        {/* Salary */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>Salary Min</label>
            <input style={inputStyle} type="number" value={form.salaryMin}
              onChange={e => set('salaryMin', e.target.value)} placeholder="15" />
          </div>
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>Salary Max</label>
            <input style={inputStyle} type="number" value={form.salaryMax}
              onChange={e => set('salaryMax', e.target.value)} placeholder="20" />
          </div>
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>Period</label>
            <select style={inputStyle} value={form.salaryPeriod} onChange={e => set('salaryPeriod', e.target.value)}>
              {salaryPeriods.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
            </select>
          </div>
        </div>

        {/* Requirements */}
        <div style={{ marginBottom: '16px' }}>
          <label style={labelStyle}>Requirements (one per line)</label>
          <textarea style={{ ...inputStyle, minHeight: '80px', resize: 'vertical' }}
            value={form.requirements} onChange={e => set('requirements', e.target.value)}
            placeholder="High school diploma&#10;1+ years experience&#10;Bilingual preferred" />
        </div>

        {/* Benefits */}
        <div style={{ marginBottom: '24px' }}>
          <label style={labelStyle}>Benefits (one per line)</label>
          <textarea style={{ ...inputStyle, minHeight: '80px', resize: 'vertical' }}
            value={form.benefits} onChange={e => set('benefits', e.target.value)}
            placeholder="Health insurance&#10;401k matching&#10;Paid time off" />
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
          <button onClick={() => router.back()} style={{
            padding: '10px 20px', borderRadius: borderRadius.md, fontSize: '14px', fontWeight: 500,
            border: '1px solid var(--color-neutral-200)', backgroundColor: 'var(--color-white)',
            color: 'var(--color-neutral-600)', cursor: 'pointer',
          }}>
            Cancel
          </button>
          <button onClick={() => handleSubmit('draft')} disabled={saving || !form.title.trim()} style={{
            padding: '10px 20px', borderRadius: borderRadius.md, fontSize: '14px', fontWeight: 500,
            border: '1px solid var(--color-neutral-200)', backgroundColor: 'var(--color-white)',
            color: 'var(--color-neutral-900)', cursor: 'pointer',
          }}>
            Save as Draft
          </button>
          <button onClick={() => handleSubmit('published')} disabled={saving || !form.title.trim() || !form.description.trim()} style={{
            padding: '10px 20px', borderRadius: borderRadius.md, fontSize: '14px', fontWeight: 600,
            border: 'none', backgroundColor: 'var(--color-primary)', color: '#fff', cursor: 'pointer',
          }}>
            {saving ? 'Publishing...' : 'Publish Job'}
          </button>
        </div>
      </div>
    </div>
  );
}
