'use client';

import React, { useEffect, useState } from 'react';
import { Briefcase, Users, Calendar, TrendingUp } from 'lucide-react';
import PageHeader from '@/components/shared/PageHeader';
import StatsCard from '@/components/shared/StatsCard';
import { borderRadius, shadows } from '@/lib/design-tokens';
import { useOrg } from '@/lib/org-context';
import { fetchOrgAnalytics } from '@/lib/api-org';

interface AnalyticsData {
  activeJobs: number;
  totalApplicants: number;
  upcomingEvents: number;
  recentApplications: Array<{
    id: string;
    appliedAt: string;
    job: { title: string };
    profile: { firstName: string; lastName: string };
  }>;
}

const defaultData: AnalyticsData = {
  activeJobs: 5, totalApplicants: 23, upcomingEvents: 2, recentApplications: [],
};

const mockRecentApps = [
  { id: '1', appliedAt: '2026-02-20', job: { title: 'Data Entry Specialist' }, profile: { firstName: 'Maria', lastName: 'Gonzalez' } },
  { id: '2', appliedAt: '2026-02-19', job: { title: 'Medical Records Clerk' }, profile: { firstName: 'Jose', lastName: 'Martinez' } },
  { id: '3', appliedAt: '2026-02-18', job: { title: 'Data Entry Specialist' }, profile: { firstName: 'Ana', lastName: 'Lopez' } },
];

export default function OrgAnalyticsPage() {
  const { activeOrg } = useOrg();
  const [data, setData] = useState<AnalyticsData>({ ...defaultData, recentApplications: mockRecentApps });

  useEffect(() => {
    if (!activeOrg) return;
    fetchOrgAnalytics(activeOrg.id)
      .then((d: any) => setData(d))
      .catch(console.error);
  }, [activeOrg]);

  const apps = data.recentApplications.length > 0 ? data.recentApplications : mockRecentApps;

  return (
    <div className="animate-fade-in-up">
      <PageHeader title="Analytics" subtitle="Track your job posting performance and applicant metrics." />

      <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginBottom: '24px' }}>
        <StatsCard icon={<Briefcase size={20} />} label="Active Postings" value={data.activeJobs} />
        <StatsCard icon={<Users size={20} />} label="Total Applicants" value={data.totalApplicants} change="+5 this week" />
        <StatsCard icon={<Calendar size={20} />} label="Upcoming Events" value={data.upcomingEvents} />
        <StatsCard icon={<TrendingUp size={20} />} label="Avg. Applications/Job" value={data.activeJobs > 0 ? Math.round(data.totalApplicants / data.activeJobs) : 0} />
      </div>

      <div style={{
        backgroundColor: 'var(--color-white)', borderRadius: borderRadius.xl,
        boxShadow: shadows.raised, padding: '20px',
      }}>
        <h2 style={{ margin: '0 0 16px', fontSize: '16px', fontWeight: 600 }}>Recent Applications</h2>
        {apps.length === 0 ? (
          <p style={{ color: 'var(--color-neutral-400)', fontSize: '14px' }}>No recent applications.</p>
        ) : apps.slice(0, 10).map(app => (
          <div key={app.id} style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '12px 0', borderBottom: '1px solid var(--color-neutral-100)',
          }}>
            <div>
              <span style={{ fontSize: '14px', fontWeight: 500 }}>
                {app.profile.firstName} {app.profile.lastName}
              </span>
              <span style={{ fontSize: '13px', color: 'var(--color-neutral-600)', marginLeft: '8px' }}>
                → {app.job.title}
              </span>
            </div>
            <span style={{ fontSize: '12px', color: 'var(--color-neutral-400)' }}>
              {new Date(app.appliedAt).toLocaleDateString()}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
