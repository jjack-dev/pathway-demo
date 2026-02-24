'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Briefcase, Users, Calendar, Plus, Trash2, Edit, Eye, EyeOff, MoreHorizontal } from 'lucide-react';
import PageHeader from '@/components/shared/PageHeader';
import StatsCard from '@/components/shared/StatsCard';
import { borderRadius, shadows } from '@/lib/design-tokens';
import { useOrg } from '@/lib/org-context';
import { fetchOrgAnalytics, fetchOrgJobs, updateJob, deleteJob, fetchOrgEvents, deleteEvent } from '@/lib/api-org';

interface DashboardStats {
  activeJobs: number;
  totalApplicants: number;
  upcomingEvents: number;
  recentApplications: Array<{
    id: string; appliedAt: string;
    job: { title: string };
    profile: { firstName: string; lastName: string };
  }>;
}

const defaultStats: DashboardStats = {
  activeJobs: 5, totalApplicants: 23, upcomingEvents: 2, recentApplications: [],
};

const statusColors: Record<string, { bg: string; text: string }> = {
  published: { bg: '#E6F4F4', text: '#0D7377' },
  draft: { bg: '#FEF3E0', text: '#E6A23C' },
  closed: { bg: '#F3F4F6', text: '#5C6370' },
};

export default function OrgDashboardPage() {
  const { activeOrg } = useOrg();
  const [stats, setStats] = useState<DashboardStats>(defaultStats);
  const [jobs, setJobs] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  useEffect(() => {
    if (!activeOrg) return;
    fetchOrgAnalytics(activeOrg.id).then((d: any) => setStats(d)).catch(console.error);
    fetchOrgJobs(activeOrg.id).then(setJobs).catch(console.error);
    fetchOrgEvents(activeOrg.id).then(setEvents).catch(console.error);
  }, [activeOrg]);

  const handleToggleJobStatus = async (jobId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'published' ? 'closed' : 'published';
    if (!activeOrg) return;
    try {
      await updateJob(activeOrg.id, jobId, { status: newStatus });
      setJobs(prev => prev.map(j => j.id === jobId ? { ...j, status: newStatus } : j));
    } catch (e) { console.error(e); }
  };

  const handleDeleteJob = async (jobId: string) => {
    if (!confirm('Delete this job posting?')) return;
    if (!activeOrg) return;
    try {
      await deleteJob(activeOrg.id, jobId);
      setJobs(prev => prev.filter(j => j.id !== jobId));
    } catch (e) { console.error(e); }
  };

  const handleDeleteEvent = async (eventId: string) => {
    if (!confirm('Delete this event?')) return;
    if (!activeOrg) return;
    try {
      await deleteEvent(activeOrg.id, eventId);
      setEvents(prev => prev.filter(e => e.id !== eventId));
    } catch (e) { console.error(e); }
  };

  const recentApps = stats.recentApplications.length > 0
    ? stats.recentApplications.slice(0, 5).map(a => ({
        id: a.id,
        text: `${a.profile.firstName} ${a.profile.lastName} applied for ${a.job.title}`,
        time: new Date(a.appliedAt).toLocaleDateString(),
      }))
    : [
        { id: '1', text: 'New application for Data Entry Specialist', time: '2 hours ago' },
        { id: '2', text: 'Job posting "Medical Records Clerk" published', time: '1 day ago' },
      ];

  const cardStyle: React.CSSProperties = {
    backgroundColor: 'var(--color-white)', borderRadius: borderRadius.xl,
    boxShadow: shadows.raised, padding: '20px', marginBottom: '20px',
  };

  const sectionTitle: React.CSSProperties = {
    margin: '0 0 16px', fontSize: '16px', fontWeight: 600,
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
  };

  return (
    <div className="animate-fade-in-up">
      <PageHeader
        title="Dashboard"
        subtitle={activeOrg ? `${activeOrg.name} — Overview` : 'Welcome back.'}
        actions={
          <div style={{ display: 'flex', gap: '8px' }}>
            <Link href="/org/events/new" style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              padding: '10px 16px', borderRadius: borderRadius.md,
              border: '1px solid var(--color-neutral-200)', backgroundColor: 'var(--color-white)',
              color: 'var(--color-neutral-900)', fontSize: '14px', fontWeight: 500, textDecoration: 'none',
            }}>
              <Calendar size={15} /> New Event
            </Link>
            <Link href="/org/jobs/new" style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              padding: '10px 16px', borderRadius: borderRadius.md,
              backgroundColor: 'var(--color-primary)', color: '#fff',
              fontSize: '14px', fontWeight: 600, textDecoration: 'none',
            }}>
              <Plus size={15} /> Post a Job
            </Link>
          </div>
        }
      />

      {/* Stats */}
      <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginBottom: '24px' }}>
        <StatsCard icon={<Briefcase size={20} />} label="Active Postings" value={jobs.filter(j => j.status === 'published').length} />
        <StatsCard icon={<Users size={20} />} label="Total Applicants" value={stats.totalApplicants} />
        <StatsCard icon={<Calendar size={20} />} label="Upcoming Events" value={events.filter(e => new Date(e.startAt) > new Date()).length} />
      </div>

      {/* Two-column layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        {/* Job Postings with CRUD */}
        <div style={cardStyle}>
          <div style={sectionTitle}>
            <span>Job Postings</span>
            <Link href="/org/jobs" style={{ fontSize: '13px', color: 'var(--color-primary)', textDecoration: 'none' }}>View all →</Link>
          </div>
          {jobs.length === 0 ? (
            <p style={{ color: 'var(--color-neutral-400)', fontSize: '14px', textAlign: 'center', padding: '20px 0' }}>
              No job postings yet. <Link href="/org/jobs/new" style={{ color: 'var(--color-primary)' }}>Create one</Link>
            </p>
          ) : jobs.slice(0, 5).map(job => {
            const sc = statusColors[job.status] || statusColors.draft;
            const menuOpen = openMenu === `job-${job.id}`;
            return (
              <div key={job.id} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '10px 0', borderBottom: '1px solid var(--color-neutral-100)',
              }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Link href={`/org/jobs/${job.id}`} style={{
                      fontSize: '14px', fontWeight: 500, color: 'var(--color-neutral-900)',
                      textDecoration: 'none', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                    }}>{job.title}</Link>
                    <span style={{
                      padding: '1px 8px', borderRadius: borderRadius.full, fontSize: '10px', fontWeight: 600,
                      backgroundColor: sc.bg, color: sc.text, textTransform: 'capitalize', flexShrink: 0,
                    }}>{job.status}</span>
                  </div>
                  <span style={{ fontSize: '12px', color: 'var(--color-neutral-400)' }}>
                    {job.applicantCount ?? job._count?.applications ?? 0} applicants
                  </span>
                </div>
                <div style={{ position: 'relative' }}>
                  <button onClick={() => setOpenMenu(menuOpen ? null : `job-${job.id}`)} style={{
                    background: 'none', border: 'none', padding: '4px', cursor: 'pointer',
                    color: 'var(--color-neutral-400)',
                  }}>
                    <MoreHorizontal size={16} />
                  </button>
                  {menuOpen && (
                    <div style={{
                      position: 'absolute', right: 0, top: '100%', zIndex: 10,
                      backgroundColor: '#fff', borderRadius: borderRadius.md,
                      boxShadow: '0 4px 16px rgba(0,0,0,0.12)', border: '1px solid var(--color-neutral-100)',
                      minWidth: '140px', overflow: 'hidden',
                    }}>
                      <Link href={`/org/jobs/${job.id}`} onClick={() => setOpenMenu(null)} style={{
                        display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px',
                        fontSize: '13px', color: 'var(--color-neutral-700)', textDecoration: 'none',
                      }}><Edit size={13} /> Edit</Link>
                      <button onClick={() => { handleToggleJobStatus(job.id, job.status); setOpenMenu(null); }} style={{
                        display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px',
                        fontSize: '13px', color: 'var(--color-neutral-700)', background: 'none', border: 'none',
                        width: '100%', cursor: 'pointer', textAlign: 'left',
                      }}>
                        {job.status === 'published' ? <><EyeOff size={13} /> Unpublish</> : <><Eye size={13} /> Publish</>}
                      </button>
                      <button onClick={() => { handleDeleteJob(job.id); setOpenMenu(null); }} style={{
                        display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px',
                        fontSize: '13px', color: '#DC3545', background: 'none', border: 'none',
                        width: '100%', cursor: 'pointer', textAlign: 'left',
                      }}><Trash2 size={13} /> Delete</button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Events with CRUD */}
        <div style={cardStyle}>
          <div style={sectionTitle}>
            <span>Events</span>
            <Link href="/org/events" style={{ fontSize: '13px', color: 'var(--color-primary)', textDecoration: 'none' }}>View all →</Link>
          </div>
          {events.length === 0 ? (
            <p style={{ color: 'var(--color-neutral-400)', fontSize: '14px', textAlign: 'center', padding: '20px 0' }}>
              No events yet. <Link href="/org/events/new" style={{ color: 'var(--color-primary)' }}>Create one</Link>
            </p>
          ) : events.slice(0, 5).map(evt => {
            const start = new Date(evt.startAt);
            const isPast = start < new Date();
            return (
              <div key={evt.id} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '10px 0', borderBottom: '1px solid var(--color-neutral-100)',
                opacity: isPast ? 0.5 : 1,
              }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '14px', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {evt.title}
                  </div>
                  <span style={{ fontSize: '12px', color: 'var(--color-neutral-400)' }}>
                    {start.toLocaleDateString()} • {evt.rsvpCount ?? 0} RSVPs
                  </span>
                </div>
                <button onClick={() => handleDeleteEvent(evt.id)} style={{
                  background: 'none', border: 'none', padding: '4px', cursor: 'pointer',
                  color: 'var(--color-neutral-300)',
                }} title="Delete event">
                  <Trash2 size={14} />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Activity */}
      <div style={cardStyle}>
        <div style={sectionTitle}>
          <span>Recent Activity</span>
          <Link href="/org/applicants" style={{ fontSize: '13px', color: 'var(--color-primary)', textDecoration: 'none' }}>View applicants →</Link>
        </div>
        {recentApps.map(item => (
          <div key={item.id} style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '10px 0', borderBottom: '1px solid var(--color-neutral-100)',
          }}>
            <span style={{ fontSize: '14px', color: 'var(--color-neutral-900)' }}>{item.text}</span>
            <span style={{ fontSize: '12px', color: 'var(--color-neutral-400)', whiteSpace: 'nowrap', marginLeft: '16px' }}>{item.time}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
