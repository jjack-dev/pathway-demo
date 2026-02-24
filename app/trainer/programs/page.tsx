'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, GraduationCap, Users, Star, Clock } from 'lucide-react';
import PageHeader from '@/components/shared/PageHeader';
import { borderRadius, shadows } from '@/lib/design-tokens';
import { useOrg } from '@/lib/org-context';
import { fetchOrgTraining } from '@/lib/api-org';

const modeLabels: Record<string, string> = {
  online: 'Online', in_person: 'In-Person', hybrid: 'Hybrid',
};

export default function TrainerProgramsPage() {
  const { activeOrg } = useOrg();
  const [programs, setPrograms] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!activeOrg) return;
    setLoading(true);
    fetchOrgTraining(activeOrg.id)
      .then(setPrograms)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [activeOrg]);

  return (
    <div className="animate-fade-in-up">
      <PageHeader
        title="Training Programs"
        subtitle={`${programs.length} program${programs.length !== 1 ? 's' : ''}`}
        actions={
          <Link href="/trainer/programs/new" style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            padding: '10px 20px', borderRadius: borderRadius.md,
            backgroundColor: 'var(--color-primary)', color: '#fff',
            fontSize: '14px', fontWeight: 600, textDecoration: 'none',
          }}>
            <Plus size={16} /> New Program
          </Link>
        }
      />

      {loading ? (
        <p style={{ color: 'var(--color-neutral-400)', padding: '40px', textAlign: 'center' }}>Loading...</p>
      ) : programs.length === 0 ? (
        <div style={{
          padding: '40px', textAlign: 'center', color: 'var(--color-neutral-400)',
          backgroundColor: 'var(--color-white)', borderRadius: borderRadius.xl,
        }}>
          <GraduationCap size={32} style={{ marginBottom: '12px', opacity: 0.4 }} />
          <p style={{ fontSize: '16px', marginBottom: '8px' }}>No programs yet</p>
          <p style={{ fontSize: '14px' }}>Create your first training program to start enrolling students.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {programs.map(prog => (
            <div key={prog.id} style={{
              padding: '16px 20px', borderRadius: borderRadius.xl,
              backgroundColor: 'var(--color-white)', boxShadow: shadows.raised,
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 600 }}>{prog.title}</h3>
                  <div style={{ display: 'flex', gap: '12px', marginTop: '6px', fontSize: '13px', color: 'var(--color-neutral-600)' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Clock size={13} /> {prog.durationValue} {prog.durationUnit}
                    </span>
                    <span>{modeLabels[prog.mode] || prog.mode}</span>
                    <span>{prog.isFree ? 'Free' : `$${prog.costAmount || ''}`}</span>
                  </div>
                </div>
                <span style={{
                  padding: '2px 10px', borderRadius: borderRadius.full, fontSize: '11px', fontWeight: 600,
                  backgroundColor: prog.status === 'active' ? '#D1FAE5' : '#F3F4F6',
                  color: prog.status === 'active' ? '#059669' : '#5C6370',
                  textTransform: 'capitalize',
                }}>{prog.status}</span>
              </div>
              <div style={{ display: 'flex', gap: '16px', fontSize: '13px', color: 'var(--color-neutral-600)' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Users size={13} /> {prog.enrolled || 0} enrolled
                </span>
                {prog.completionRate != null && <span>{prog.completionRate}% completion</span>}
                {prog.rating != null && (
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Star size={13} /> {prog.rating}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
