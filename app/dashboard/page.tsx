'use client';

import React from 'react';
import Link from 'next/link';
import { Target, ChevronRight, Calendar, MapPin, DollarSign, Heart, Users } from 'lucide-react';
import { motion } from 'framer-motion';
import SeekerLayout from '@/components/layout/SeekerLayout';
import { borderRadius, shadows } from '@/lib/design-tokens';
import { fetchDashboardJobs, fetchDashboardEvents, fetchPathway } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { navigateToJob } from '@/lib/navigation';

interface PathwayData {
  title: string;
  targetSalary: string;
  steps: { id: number; title: string; status: string; substeps: { title: string; subtitle: string; completed: boolean }[] }[];
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [dashboardJobs, setDashboardJobs] = React.useState<any[]>([]);
  const [dashboardEvents, setDashboardEvents] = React.useState<any[]>([]);
  const [pathway, setPathway] = React.useState<PathwayData | null>(null);
  const [savedJobs, setSavedJobs] = React.useState<Set<string>>(new Set());

  const userName = user?.firstName || '';

  React.useEffect(() => {
    fetchDashboardJobs().then(setDashboardJobs).catch(console.error);
    fetchDashboardEvents().then(setDashboardEvents).catch(console.error);
    if (user?.id) {
      fetchPathway(user.id).then(p => {
        if (p && p.title) setPathway(p);
      }).catch(() => {});
    }
  }, [user?.id]);

  const toggleSave = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSavedJobs(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // Compute pathway progress
  const totalSteps = pathway?.steps?.length || 0;
  const completedSteps = pathway?.steps?.filter(s => s.status === 'completed').length || 0;
  const currentStep = pathway?.steps?.find(s => s.status === 'current');
  const progressPct = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;
  const nextStepLabel = currentStep?.substeps?.[0]
    ? `${currentStep.substeps[0].title}${currentStep.substeps[0].subtitle ? ': ' + currentStep.substeps[0].subtitle : ''}`
    : currentStep?.title || '';

  return (
    <SeekerLayout title="Feed">
      <div style={{ padding: '16px', paddingBottom: '120px' }} className="animate-fade-in-up">

        {/* Pathway Progress Card — only shown if user has a pathway */}
        {pathway && pathway.title && (
          <div style={{
            backgroundColor: 'var(--color-primary)',
            borderRadius: borderRadius.xl,
            padding: '16px',
            marginBottom: '20px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <div style={{
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                backgroundColor: 'rgba(255,255,255,0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                <Target size={14} color="#fff" />
              </div>
              <span style={{ color: 'rgba(255,255,255,0.9)', fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Your Pathway
              </span>
            </div>
            <p style={{ color: '#fff', fontWeight: 500, margin: '0 0 12px' }}>
              {nextStepLabel ? `Next Step: ${nextStepLabel}` : pathway.title}
            </p>
            <div style={{
              height: '8px',
              backgroundColor: 'rgba(255,255,255,0.3)',
              borderRadius: '4px',
              overflow: 'hidden',
              marginBottom: '8px',
            }}>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progressPct}%` }}
                transition={{ duration: 1, delay: 0.3 }}
                style={{ height: '100%', borderRadius: '4px', backgroundColor: '#B8E6E8' }}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'rgba(255,255,255,0.8)', fontSize: '14px' }}>{progressPct}% complete</span>
              <Link href="/pathway" style={{
                backgroundColor: '#fff',
                color: 'var(--color-primary)',
                borderRadius: '8px',
                padding: '8px 16px',
                fontWeight: 500,
                fontSize: '14px',
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
              }}>
                Continue <ChevronRight size={16} />
              </Link>
            </div>
          </div>
        )}

        {/* Recommended Jobs */}
        <section style={{ marginBottom: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h2 style={{ margin: 0, fontWeight: 600 }}>Recommended For You</h2>
            </div>
            <Link href="/jobs" style={{
              color: 'var(--color-primary)',
              fontSize: '14px',
              fontWeight: 500,
              textDecoration: 'none',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
            }}>
              See All <ChevronRight size={16} />
            </Link>
          </div>
          <div style={{
            display: 'flex',
            gap: '12px',
            overflowX: 'auto',
            margin: '0 -16px',
            padding: '0 16px 8px',
          }} className="scrollbar-hide">
            {dashboardJobs.map(job => (
              <div
                key={job.id}
                onClick={() => {
                  console.log('[Dashboard] Navigating to job:', job.id);
                  navigateToJob(job.id);
                }}
                style={{
                  minWidth: '280px',
                  padding: '16px',
                  borderRadius: borderRadius.lg,
                  backgroundColor: 'var(--color-white)',
                  boxShadow: shadows.raised,
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{
                      width: '40px', height: '40px', borderRadius: '8px',
                      backgroundColor: 'var(--color-primary)', color: '#fff',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '14px', fontWeight: 700, flexShrink: 0,
                    }}>
                      {job.company?.split(' ').map((w: string) => w[0]).join('').slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h3 style={{ margin: 0, fontSize: '14px', fontWeight: 600 }}>{job.title}</h3>
                      <p style={{ margin: '2px 0 0', fontSize: '12px', color: 'var(--color-neutral-600)' }}>{job.company}</p>
                    </div>
                  </div>
                  <button
                    onClick={(e) => toggleSave(job.id, e)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}
                  >
                    <Heart
                      size={20}
                      color={savedJobs.has(job.id) ? 'var(--color-primary)' : 'var(--color-neutral-400, #9CA3AF)'}
                      fill={savedJobs.has(job.id) ? 'var(--color-primary)' : 'none'}
                    />
                  </button>
                </div>
                <div style={{ display: 'flex', gap: '12px', fontSize: '12px', color: 'var(--color-neutral-600)' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><MapPin size={12} /> {job.location}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><DollarSign size={12} /> {job.salary}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Upcoming Events */}
        <section>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <Calendar size={16} color="var(--color-neutral-600)" />
            <h2 style={{ margin: 0, fontWeight: 600 }}>Upcoming Near You</h2>
          </div>
          {dashboardEvents.map(event => (
            <Link
              key={event.id}
              href="/events"
              style={{
                display: 'flex',
                gap: '16px',
                padding: '16px',
                borderRadius: borderRadius.lg,
                backgroundColor: 'var(--color-white)',
                boxShadow: shadows.raised,
                textDecoration: 'none',
                color: 'inherit',
              }}
            >
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '8px 16px',
                borderRadius: borderRadius.lg,
                backgroundColor: 'var(--color-primary)',
              }}>
                <span style={{ color: 'rgba(255,255,255,0.8)', fontSize: '12px' }}>{event.date.split(' ')[0]}</span>
                <span style={{ color: '#fff', fontSize: '24px', fontWeight: 700 }}>{event.date.split(' ')[1]}</span>
              </div>
              <div style={{ flex: 1 }}>
                <h3 style={{ margin: '0 0 4px', fontSize: '16px', fontWeight: 600 }}>{event.title}</h3>
                <p style={{ margin: '0 0 4px', fontSize: '12px', color: 'var(--color-neutral-600)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <MapPin size={12} /> {event.location.split(',')[0]}
                </p>
                <p style={{ margin: 0, fontSize: '12px', color: 'var(--color-neutral-600)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Users size={12} /> {event.attending} attending
                </p>
              </div>
              <button style={{
                alignSelf: 'center',
                padding: '8px 16px',
                borderRadius: borderRadius.md,
                border: '1px solid var(--color-primary)',
                backgroundColor: 'transparent',
                color: 'var(--color-primary)',
                fontSize: '14px',
                fontWeight: 500,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
              }}>
                RSVP <ChevronRight size={16} />
              </button>
            </Link>
          ))}
        </section>
      </div>
    </SeekerLayout>
  );
}
