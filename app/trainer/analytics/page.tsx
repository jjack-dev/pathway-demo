'use client';

import React, { useEffect, useState } from 'react';
import { GraduationCap, Users, Star, TrendingUp } from 'lucide-react';
import PageHeader from '@/components/shared/PageHeader';
import StatsCard from '@/components/shared/StatsCard';
import { borderRadius, shadows } from '@/lib/design-tokens';
import { useOrg } from '@/lib/org-context';
import { fetchOrgTraining, fetchOrgRatings } from '@/lib/api-org';

export default function TrainerAnalyticsPage() {
  const { activeOrg } = useOrg();
  const [programs, setPrograms] = useState<any[]>([]);
  const [ratings, setRatings] = useState<any[]>([]);

  useEffect(() => {
    if (!activeOrg) return;
    fetchOrgTraining(activeOrg.id).then(setPrograms).catch(console.error);
    fetchOrgRatings(activeOrg.id).then(setRatings).catch(console.error);
  }, [activeOrg]);

  const totalEnrolled = programs.reduce((sum, p) => sum + (p.enrolled || 0), 0);
  const avgCompletion = programs.length > 0
    ? Math.round(programs.reduce((sum, p) => sum + (p.completionRate || 0), 0) / programs.length)
    : 0;
  const avgRating = ratings.length > 0
    ? (ratings.reduce((sum, r) => sum + r.score, 0) / ratings.length).toFixed(1)
    : '—';

  return (
    <div className="animate-fade-in-up">
      <PageHeader title="Analytics" subtitle="Track enrollment stats and completion rates." />

      <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginBottom: '24px' }}>
        <StatsCard icon={<GraduationCap size={20} />} label="Active Programs" value={programs.filter(p => p.status === 'active').length} />
        <StatsCard icon={<Users size={20} />} label="Total Enrolled" value={totalEnrolled} />
        <StatsCard icon={<TrendingUp size={20} />} label="Avg. Completion" value={`${avgCompletion}%`} />
        <StatsCard icon={<Star size={20} />} label="Avg. Rating" value={avgRating} />
      </div>

      <div style={{
        backgroundColor: 'var(--color-white)', borderRadius: borderRadius.xl,
        boxShadow: shadows.raised, padding: '20px',
      }}>
        <h2 style={{ margin: '0 0 16px', fontSize: '16px', fontWeight: 600 }}>Program Performance</h2>
        {programs.length === 0 ? (
          <p style={{ color: 'var(--color-neutral-400)', fontSize: '14px' }}>No programs to analyze.</p>
        ) : programs.map(prog => (
          <div key={prog.id} style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '12px 0', borderBottom: '1px solid var(--color-neutral-100)',
          }}>
            <div>
              <span style={{ fontSize: '14px', fontWeight: 500 }}>{prog.title}</span>
              <span style={{ fontSize: '13px', color: 'var(--color-neutral-600)', marginLeft: '8px' }}>
                {prog.enrolled || 0} enrolled
              </span>
            </div>
            <div style={{ display: 'flex', gap: '16px', fontSize: '13px', color: 'var(--color-neutral-600)' }}>
              {prog.completionRate != null && <span>{prog.completionRate}% completion</span>}
              {prog.rating != null && (
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Star size={13} fill="#D97706" color="#D97706" /> {prog.rating}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
