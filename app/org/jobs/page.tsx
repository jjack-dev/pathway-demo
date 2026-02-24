'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, Briefcase, MapPin, Users, Clock } from 'lucide-react';
import PageHeader from '@/components/shared/PageHeader';
import { borderRadius, shadows } from '@/lib/design-tokens';
import { useOrg } from '@/lib/org-context';
import { fetchOrgJobs } from '@/lib/api-org';

type StatusFilter = 'all' | 'published' | 'draft' | 'closed';

const statusColors: Record<string, { bg: string; text: string }> = {
  published: { bg: '#E6F4F4', text: '#0D7377' },
  draft: { bg: '#FEF3E0', text: '#E6A23C' },
  closed: { bg: '#F3F4F6', text: '#5C6370' },
  archived: { bg: '#F3F4F6', text: '#98A0AD' },
};

const jobTypeLabels: Record<string, string> = {
  full_time: 'Full-time', part_time: 'Part-time', contract: 'Contract',
  internship: 'Internship', temporary: 'Temporary',
};

export default function OrgJobsPage() {
  const { activeOrg } = useOrg();
  const [jobs, setJobs] = useState<any[]>([]);
  const [filter, setFilter] = useState<StatusFilter>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!activeOrg) return;
    setLoading(true);
    fetchOrgJobs(activeOrg.id)
      .then(setJobs)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [activeOrg]);

  const filtered = filter === 'all' ? jobs : jobs.filter(j => j.status === filter);

  return (
    <div className="animate-fade-in-up">
      <PageHeader
        title="Job Postings"
        subtitle={`${jobs.length} total posting${jobs.length !== 1 ? 's' : ''}`}
        actions={
          <Link href="/org/jobs/new" style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            padding: '10px 20px', borderRadius: borderRadius.md,
            backgroundColor: 'var(--color-primary)', color: '#fff',
            fontSize: '14px', fontWeight: 600, textDecoration: 'none',
          }}>
            <Plus size={16} /> Post a Job
          </Link>
        }
      />

      {/* Status Filters */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
        {(['all', 'published', 'draft', 'closed'] as StatusFilter[]).map(s => (
          <button key={s} onClick={() => setFilter(s)} style={{
            padding: '6px 16px', borderRadius: borderRadius.full, fontSize: '13px', fontWeight: 500,
            border: filter === s ? '1.5px solid var(--color-primary)' : '1px solid var(--color-neutral-200)',
            backgroundColor: filter === s ? 'rgba(20,163,168,0.08)' : 'var(--color-white)',
            color: filter === s ? 'var(--color-primary)' : 'var(--color-neutral-600)',
            cursor: 'pointer', textTransform: 'capitalize',
          }}>
            {s === 'all' ? `All (${jobs.length})` : `${s} (${jobs.filter(j => j.status === s).length})`}
          </button>
        ))}
      </div>

      {/* Jobs List */}
      {loading ? (
        <p style={{ color: 'var(--color-neutral-400)', padding: '40px', textAlign: 'center' }}>Loading...</p>
      ) : filtered.length === 0 ? (
        <div style={{
          padding: '40px', textAlign: 'center', color: 'var(--color-neutral-400)',
          backgroundColor: 'var(--color-white)', borderRadius: borderRadius.xl,
        }}>
          <Briefcase size={32} style={{ marginBottom: '12px', opacity: 0.4 }} />
          <p style={{ fontSize: '16px', marginBottom: '8px' }}>No {filter !== 'all' ? filter : ''} job postings</p>
          <p style={{ fontSize: '14px' }}>Create your first job posting to start attracting candidates.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {filtered.map(job => {
            const sc = statusColors[job.status] || statusColors.draft;
            const appCount = job._count?.applications ?? job.applicantCount ?? 0;
            return (
              <Link key={job.id} href={`/org/jobs/${job.id}`} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '16px 20px', borderRadius: borderRadius.xl,
                backgroundColor: 'var(--color-white)', boxShadow: shadows.raised,
                textDecoration: 'none', color: 'inherit',
              }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                    <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 600 }}>{job.title}</h3>
                    <span style={{
                      padding: '2px 10px', borderRadius: borderRadius.full, fontSize: '11px', fontWeight: 600,
                      backgroundColor: sc.bg, color: sc.text, textTransform: 'capitalize',
                    }}>
                      {job.status}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: '16px', fontSize: '13px', color: 'var(--color-neutral-600)' }}>
                    {job.locationCity && (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <MapPin size={13} /> {job.locationCity}
                      </span>
                    )}
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Clock size={13} /> {jobTypeLabels[job.type] || job.type}
                    </span>
                    {job.salaryMin && job.salaryMax && (
                      <span>${job.salaryMin}-${job.salaryMax}{job.salaryPeriod === 'hourly' ? '/hr' : 'k'}</span>
                    )}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-neutral-600)', fontSize: '13px' }}>
                  <Users size={15} /> {appCount} applicant{appCount !== 1 ? 's' : ''}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
