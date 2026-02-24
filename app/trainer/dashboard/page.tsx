'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { GraduationCap, Users, Star, CheckCircle, Plus } from 'lucide-react';
import PageHeader from '@/components/shared/PageHeader';
import StatsCard from '@/components/shared/StatsCard';
import { borderRadius, shadows } from '@/lib/design-tokens';
import { useOrg } from '@/lib/org-context';
import { fetchOrgTraining, fetchOrgRatings } from '@/lib/api-org';

export default function TrainerDashboardPage() {
  const { activeOrg } = useOrg();
  const [programs, setPrograms] = useState<any[]>([]);
  const [ratings, setRatings] = useState<any[]>([]);

  useEffect(() => {
    if (!activeOrg) return;
    fetchOrgTraining(activeOrg.id).then(setPrograms).catch(console.error);
    fetchOrgRatings(activeOrg.id).then(setRatings).catch(console.error);
  }, [activeOrg]);

  const activeCount = programs.filter(p => p.status === 'active').length;
  const totalEnrolled = programs.reduce((sum, p) => sum + (p.enrolled || 0), 0);
  const avgRating = ratings.length > 0
    ? (ratings.reduce((sum, r) => sum + r.score, 0) / ratings.length).toFixed(1)
    : '—';

  const recentActivity = [
    ...ratings.slice(0, 2).map(r => ({
      id: r.id,
      text: `Rating received: ${r.score}★ for ${r.programTitle || r.training?.title || 'a program'}`,
      time: new Date(r.createdAt).toLocaleDateString(),
    })),
    ...programs.slice(0, 2).map(p => ({
      id: p.id,
      text: `Program "${p.title}" — ${p.enrolled || 0} enrolled`,
      time: 'Active',
    })),
  ];

  return (
    <div className="animate-fade-in-up">
      <PageHeader
        title="Dashboard"
        subtitle="Overview of your training programs and enrollments."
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

      <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginBottom: '24px' }}>
        <StatsCard icon={<GraduationCap size={20} />} label="Active Programs" value={activeCount} />
        <StatsCard icon={<Users size={20} />} label="Total Enrolled" value={totalEnrolled} />
        <StatsCard icon={<Star size={20} />} label="Average Rating" value={avgRating} />
        <StatsCard icon={<CheckCircle size={20} />} label="Total Ratings" value={ratings.length} color="#059669" />
      </div>

      <div style={{
        backgroundColor: 'var(--color-white)', borderRadius: borderRadius.xl,
        boxShadow: shadows.raised, padding: '20px',
      }}>
        <h2 style={{ margin: '0 0 16px', fontSize: '16px', fontWeight: 600 }}>Recent Activity</h2>
        {recentActivity.length === 0 ? (
          <p style={{ color: 'var(--color-neutral-400)', fontSize: '14px' }}>No recent activity.</p>
        ) : recentActivity.map(item => (
          <div key={item.id} style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '12px 0', borderBottom: '1px solid var(--color-neutral-100)',
          }}>
            <span style={{ fontSize: '14px', color: 'var(--color-neutral-900)' }}>{item.text}</span>
            <span style={{ fontSize: '12px', color: 'var(--color-neutral-400)', whiteSpace: 'nowrap', marginLeft: '16px' }}>{item.time}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
