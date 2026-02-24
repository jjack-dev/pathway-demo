'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Users, ArrowLeft } from 'lucide-react';
import PageHeader from '@/components/shared/PageHeader';
import { borderRadius } from '@/lib/design-tokens';

export default function OrgJobDetailClient() {
  const { id } = useParams();

  return (
    <div className="animate-fade-in-up">
      <PageHeader
        title="Job Detail"
        subtitle={`Job ID: ${id}`}
        actions={
          <Link href={`/org/jobs/${id}/applicants`} style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            padding: '10px 20px', borderRadius: borderRadius.md,
            border: '1px solid var(--color-primary)',
            backgroundColor: 'transparent', color: 'var(--color-primary)',
            fontSize: '14px', fontWeight: 600, textDecoration: 'none',
          }}>
            <Users size={16} /> View Applicants
          </Link>
        }
      />
      <p style={{ color: 'var(--color-neutral-400)' }}>
        Job editing form will be built in a future iteration. For now, use the job creation form.
      </p>
      <Link href="/org/jobs" style={{
        display: 'inline-flex', alignItems: 'center', gap: '6px',
        marginTop: '16px', color: 'var(--color-primary)', fontSize: '14px', fontWeight: 500,
      }}>
        <ArrowLeft size={16} /> Back to Jobs
      </Link>
    </div>
  );
}
