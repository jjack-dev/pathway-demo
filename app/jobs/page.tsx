'use client';

import React, { useState } from 'react';
import { Search, Heart, MapPin, DollarSign, Clock } from 'lucide-react';
import SeekerLayout from '@/components/layout/SeekerLayout';
import { borderRadius, shadows, transitions } from '@/lib/design-tokens';
import { fetchJobs } from '@/lib/api';
import { navigateToJob } from '@/lib/navigation';

const filters = ['All', 'Near Me', 'Remote', 'Part-Time', 'Entry Level'];

export default function JobsPage() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [activeFilter, setActiveFilter] = useState('All');
  const [savedJobs, setSavedJobs] = useState<Set<string>>(new Set());

  React.useEffect(() => {
    fetchJobs().then(setJobs).catch(console.error);
  }, []);

  const toggleSave = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSavedJobs(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <SeekerLayout title="Jobs">
      <div style={{ padding: '16px', paddingBottom: '120px' }} className="animate-fade-in">
        {/* Search */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '12px 16px',
          borderRadius: borderRadius.lg,
          backgroundColor: 'var(--color-white)',
          marginBottom: '16px',
        }}>
          <Search size={20} color="var(--color-neutral-400, #9CA3AF)" />
          <input
            type="text"
            placeholder="Search jobs, companies..."
            style={{
              flex: 1,
              border: 'none',
              backgroundColor: 'transparent',
              outline: 'none',
              fontSize: '14px',
              color: 'var(--color-neutral-900)',
              fontFamily: 'inherit',
            }}
          />
        </div>

        {/* Filters */}
        <div style={{
          display: 'flex',
          gap: '8px',
          overflowX: 'auto',
          marginBottom: '16px',
          paddingBottom: '4px',
        }} className="scrollbar-hide">
          {filters.map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              style={{
                padding: '8px 16px',
                borderRadius: '9999px',
                border: 'none',
                backgroundColor: activeFilter === filter ? 'var(--color-primary)' : 'var(--color-white)',
                color: activeFilter === filter ? '#fff' : 'var(--color-neutral-600)',
                fontWeight: 500,
                fontSize: '14px',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                transition: `all ${transitions.fast}`,
              }}
            >
              {filter}
            </button>
          ))}
        </div>

        <p style={{ margin: '0 0 16px', fontSize: '14px', color: 'var(--color-neutral-600)' }}>
          Showing {jobs.length} opportunities
        </p>

        {/* Job Cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {jobs.map((job) => (
            <div
              key={job.id}
              onClick={() => {
                console.log('[JobsList] Navigating to job:', job.id);
                navigateToJob(job.id);
              }}
              style={{
                padding: '16px',
                borderRadius: borderRadius.lg,
                backgroundColor: 'var(--color-white)',
                boxShadow: shadows.raised,
                cursor: 'pointer',
              }}
              className="card-hover"
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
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
                    <h3 style={{ margin: 0, fontWeight: 600 }}>{job.title}</h3>
                    <p style={{ margin: '2px 0 0', fontSize: '14px', color: 'var(--color-neutral-600)' }}>{job.company}</p>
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

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginBottom: '12px', fontSize: '12px', color: 'var(--color-neutral-600)' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><MapPin size={12} /> {job.location}</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><DollarSign size={12} /> {job.salary}</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Clock size={12} /> {job.type}</span>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
                {job.tags.map((tag: string) => (
                  <span key={tag} style={{
                    padding: '4px 12px',
                    borderRadius: '9999px',
                    fontSize: '12px',
                    backgroundColor: 'var(--color-success-light, #E6F4F4)',
                    color: 'var(--color-primary)',
                  }}>
                    {tag}
                  </span>
                ))}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '14px', fontWeight: 600, color: job.match >= 85 ? 'var(--color-success, #0D7377)' : job.match >= 70 ? 'var(--color-primary)' : 'var(--color-neutral-600)' }}>
                  {job.match == 100 ? 'A perfect match' : job.match >= 85 ? 'A great match' : job.match >= 50 ? 'A partial match' : 'No match'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </SeekerLayout>
  );
}
