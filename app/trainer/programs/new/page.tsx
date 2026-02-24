'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import PageHeader from '@/components/shared/PageHeader';
import { borderRadius, shadows } from '@/lib/design-tokens';
import { useOrg } from '@/lib/org-context';
import { createTraining } from '@/lib/api-org';

const modes = [
  { value: 'online', label: 'Online' },
  { value: 'in_person', label: 'In-Person' },
  { value: 'hybrid', label: 'Hybrid' },
];

const durationUnits = [
  { value: 'days', label: 'Days' },
  { value: 'weeks', label: 'Weeks' },
  { value: 'months', label: 'Months' },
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

export default function NewProgramPage() {
  const router = useRouter();
  const { activeOrg } = useOrg();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: '', description: '', mode: 'online',
    durationValue: '', durationUnit: 'weeks',
    isFree: true, costAmount: '',
    prerequisites: '', curriculum: '', careerOutcome: '',
  });

  const set = (field: string, value: string | boolean) => setForm(prev => ({ ...prev, [field]: value }));

  const handleSubmit = async () => {
    if (!form.title.trim()) return;
    setSaving(true);
    if (!activeOrg) return;
    try {
      await createTraining(activeOrg.id, {
        title: form.title, description: form.description || null,
        mode: form.mode,
        durationValue: form.durationValue ? parseInt(form.durationValue) : null,
        durationUnit: form.durationUnit,
        isFree: form.isFree,
        costAmount: !form.isFree && form.costAmount ? parseFloat(form.costAmount) : null,
        prerequisites: form.prerequisites ? form.prerequisites.split('\n').filter(Boolean) : [],
        curriculum: form.curriculum ? form.curriculum.split('\n').filter(Boolean) : [],
        careerOutcome: form.careerOutcome || null,
      });
      router.push('/trainer/programs');
    } catch (e) { console.error(e); setSaving(false); }
  };

  return (
    <div className="animate-fade-in-up">
      <PageHeader title="Create Program" subtitle="Set up a new training program." />
      <div style={{
        backgroundColor: 'var(--color-white)', borderRadius: borderRadius.xl,
        boxShadow: shadows.raised, padding: '24px', maxWidth: '720px',
      }}>
        <div style={{ marginBottom: '16px' }}>
          <label style={labelStyle}>Program Title *</label>
          <input style={inputStyle} value={form.title} onChange={e => set('title', e.target.value)}
            placeholder="e.g. Excel Certification Program" />
        </div>
        <div style={{ marginBottom: '16px' }}>
          <label style={labelStyle}>Description</label>
          <textarea style={{ ...inputStyle, minHeight: '100px', resize: 'vertical' }}
            value={form.description} onChange={e => set('description', e.target.value)}
            placeholder="Describe the program, what students will learn..." />
        </div>
        <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>Mode</label>
            <select style={inputStyle} value={form.mode} onChange={e => set('mode', e.target.value)}>
              {modes.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
            </select>
          </div>
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>Duration</label>
            <input style={inputStyle} type="number" value={form.durationValue}
              onChange={e => set('durationValue', e.target.value)} placeholder="6" />
          </div>
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>Unit</label>
            <select style={inputStyle} value={form.durationUnit} onChange={e => set('durationUnit', e.target.value)}>
              {durationUnits.map(u => <option key={u.value} value={u.value}>{u.label}</option>)}
            </select>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '12px', marginBottom: '16px', alignItems: 'center' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', cursor: 'pointer' }}>
            <input type="checkbox" checked={form.isFree} onChange={e => set('isFree', e.target.checked)} />
            Free program
          </label>
          {!form.isFree && (
            <div style={{ flex: 1 }}>
              <input style={inputStyle} type="number" value={form.costAmount}
                onChange={e => set('costAmount', e.target.value)} placeholder="Cost ($)" />
            </div>
          )}
        </div>
        <div style={{ marginBottom: '16px' }}>
          <label style={labelStyle}>Prerequisites (one per line)</label>
          <textarea style={{ ...inputStyle, minHeight: '60px', resize: 'vertical' }}
            value={form.prerequisites} onChange={e => set('prerequisites', e.target.value)}
            placeholder="High school diploma&#10;Basic computer skills" />
        </div>
        <div style={{ marginBottom: '16px' }}>
          <label style={labelStyle}>Curriculum (one topic per line)</label>
          <textarea style={{ ...inputStyle, minHeight: '80px', resize: 'vertical' }}
            value={form.curriculum} onChange={e => set('curriculum', e.target.value)}
            placeholder="Module 1: Introduction&#10;Module 2: Advanced Topics" />
        </div>
        <div style={{ marginBottom: '24px' }}>
          <label style={labelStyle}>Career Outcome</label>
          <input style={inputStyle} value={form.careerOutcome} onChange={e => set('careerOutcome', e.target.value)}
            placeholder="e.g. Data Analyst, Medical Coder" />
        </div>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
          <button onClick={() => router.back()} style={{
            padding: '10px 20px', borderRadius: borderRadius.md, fontSize: '14px', fontWeight: 500,
            border: '1px solid var(--color-neutral-200)', backgroundColor: 'var(--color-white)',
            color: 'var(--color-neutral-600)', cursor: 'pointer',
          }}>Cancel</button>
          <button onClick={handleSubmit} disabled={saving || !form.title.trim()} style={{
            padding: '10px 20px', borderRadius: borderRadius.md, fontSize: '14px', fontWeight: 600,
            border: 'none', backgroundColor: 'var(--color-primary)', color: '#fff', cursor: 'pointer',
          }}>{saving ? 'Creating...' : 'Create Program'}</button>
        </div>
      </div>
    </div>
  );
}
