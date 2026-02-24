'use client';

import React, { useState } from 'react';
import { Heart, MapPin, DollarSign, Clock } from 'lucide-react';
import { borderRadius, shadows, transitions } from '@/lib/design-tokens';
import type { Job, SalaryPeriod, SkillCategory } from '@/types';

/** Shape consumed by JobCard — supports both legacy mock data and normalized DB data */
interface JobCardData {
  id: string;
  title: string;
  type: string;
  company: { name: string; logo?: string | null };
  location: { city: string };
  salary: { min: number; max: number; period: SalaryPeriod };
  skills?: { id: string; name: string; category?: SkillCategory }[];
  matchScore?: number;
  isSaved?: boolean;
}

interface JobCardProps {
  job: JobCardData;
  compact?: boolean;
  onSave?: (jobId: string) => void;
  onClick?: () => void;
}

const JobCard: React.FC<JobCardProps> = ({ job, compact = false, onSave, onClick }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isHeartAnimating, setIsHeartAnimating] = useState(false);

  const handleSave = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsHeartAnimating(true);
    setTimeout(() => setIsHeartAnimating(false), 300);
    onSave?.(job.id);
  };

  const formatSalary = (salary: JobCardData['salary']) => {
    const min = salary.period === 'hourly' ? salary.min : Math.round(salary.min / 1000);
    const max = salary.period === 'hourly' ? salary.max : Math.round(salary.max / 1000);
    const suffix = salary.period === 'hourly' ? '/hr' : 'k';
    return `$${min}-${max}${suffix}`;
  };

  const formatJobType = (type: JobCardData['type']) => {
    const labels: Record<string, string> = {
      full_time: 'Full-time',
      part_time: 'Part-time',
      contract: 'Contract',
      internship: 'Internship',
      temporary: 'Temporary',
    };
    return labels[type] || type;
  };

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        backgroundColor: 'var(--color-white)',
        borderRadius: borderRadius.lg,
        padding: '16px',
        marginBottom: '16px',
        boxShadow: shadows.raised,
        cursor: 'pointer',
        transform: isHovered ? 'translateY(-2px)' : 'translateY(0)',
        transition: `all ${transitions.fast}`,
      }}
    >
      {/* Header Row */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: '12px',
      }}>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <div style={{
            width: '48px',
            height: '48px',
            backgroundColor: 'var(--color-neutral-50)',
            borderRadius: borderRadius.md,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '24px',
          }}>
            {job.company.logo || job.company.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()}
          </div>
          <div>
            <h3 style={{
              margin: 0,
              fontSize: '16px',
              fontWeight: 600,
              color: 'var(--color-neutral-900)',
            }}>
              {job.title}
            </h3>
            <p style={{
              margin: '4px 0 0',
              fontSize: '14px',
              color: 'var(--color-neutral-600)',
            }}>
              {job.company.name}
            </p>
          </div>
        </div>

        <button
          onClick={handleSave}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: '8px',
            borderRadius: borderRadius.md,
            color: job.isSaved ? 'var(--color-accent)' : 'var(--color-neutral-600)',
            transform: isHeartAnimating ? 'scale(1.2)' : 'scale(1)',
            transition: `all ${transitions.fast}`,
          }}
        >
          <Heart size={20} fill={job.isSaved ? 'currentColor' : 'none'} />
        </button>
      </div>

      {/* Meta Info */}
      <div style={{
        display: 'flex',
        gap: '16px',
        marginBottom: '12px',
        fontSize: '13px',
        color: 'var(--color-neutral-600)',
      }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <MapPin size={14} /> {job.location.city}
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <DollarSign size={14} /> {formatSalary(job.salary)}
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <Clock size={14} /> {formatJobType(job.type)}
        </span>
      </div>

      {!compact && (
        <>
          {/* Skills */}
          <div style={{ marginBottom: '12px' }}>
            {job.skills?.slice(0, 3).map(skill => (
              <span
                key={skill.id}
                style={{
                  backgroundColor: 'rgba(13, 115, 119, 0.1)',
                  color: 'var(--color-primary)',
                  padding: '6px 12px',
                  borderRadius: borderRadius.full,
                  fontSize: '12px',
                  fontWeight: 500,
                  display: 'inline-block',
                  marginRight: '8px',
                  marginBottom: '8px',
                }}
              >
                {skill.name}
              </span>
            ))}
          </div>

          {/* Match Score */}
          {job.matchScore !== undefined && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{
                fontSize: '13px',
                fontWeight: 600,
                color: job.matchScore >= 85 ? 'var(--color-success)' : job.matchScore >= 70 ? 'var(--color-primary)' : 'var(--color-neutral-600)',
              }}>
                {job.matchScore == 100 ? 'A perfect match' : job.matchScore >= 85 ? 'A great match' : job.matchScore >= 50 ? 'A partial match' : 'No match'}
              </span>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default JobCard;
