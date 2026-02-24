'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Users, Mail, Calendar, MessageCircle } from 'lucide-react';
import PageHeader from '@/components/shared/PageHeader';
import { borderRadius, shadows } from '@/lib/design-tokens';
import { useOrg } from '@/lib/org-context';
import { fetchOrgApplicants, updateApplicationStatus } from '@/lib/api-org';
import { getOrCreateConversation } from '@/lib/api';
import { navigateToChat } from '@/lib/navigation';

const statusColors: Record<string, { bg: string; text: string }> = {
  submitted: { bg: '#E6F4F4', text: '#0D7377' },
  reviewed: { bg: '#EDE9FE', text: '#7C3AED' },
  interview: { bg: '#FEF3E0', text: '#D97706' },
  offered: { bg: '#D1FAE5', text: '#059669' },
  rejected: { bg: '#FDEAEA', text: '#DC3545' },
  withdrawn: { bg: '#F3F4F6', text: '#5C6370' },
};

const statusOptions = ['submitted', 'reviewed', 'interview', 'offered', 'rejected'];

export default function OrgApplicantsPage() {
  const { activeOrg } = useOrg();
  const router = useRouter();
  const [applicants, setApplicants] = useState<any[]>([]);
  const [filterStatus, setFilterStatus] = useState('all');
  const [loading, setLoading] = useState(true);
  const [messagingId, setMessagingId] = useState<string | null>(null);

  useEffect(() => {
    if (!activeOrg) return;
    setLoading(true);
    fetchOrgApplicants(activeOrg.id)
      .then(setApplicants)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [activeOrg]);

  const handleStatusChange = async (appId: string, newStatus: string) => {
    if (!activeOrg) return;
    try {
      await updateApplicationStatus(activeOrg.id, appId, { status: newStatus });
      setApplicants(prev => prev.map(a => a.id === appId ? { ...a, status: newStatus } : a));
    } catch (e) { console.error(e); }
  };

  const handleMessage = async (profileId: string) => {
    if (!profileId) return;
    setMessagingId(profileId);
    try {
      const conv = await getOrCreateConversation(profileId);
      navigateToChat(conv.id);
    } catch (e) {
      console.error('Failed to start conversation:', e);
    } finally {
      setMessagingId(null);
    }
  };

  const filtered = filterStatus === 'all' ? applicants : applicants.filter(a => a.status === filterStatus);

  return (
    <div className="animate-fade-in-up">
      <PageHeader title="Applicants" subtitle={`${applicants.length} total applicant${applicants.length !== 1 ? 's' : ''}`} />

      {/* Filters */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap' }}>
        {['all', ...statusOptions].map(s => (
          <button key={s} onClick={() => setFilterStatus(s)} style={{
            padding: '6px 16px', borderRadius: borderRadius.full, fontSize: '13px', fontWeight: 500,
            border: filterStatus === s ? '1.5px solid var(--color-primary)' : '1px solid var(--color-neutral-200)',
            backgroundColor: filterStatus === s ? 'rgba(20,163,168,0.08)' : 'var(--color-white)',
            color: filterStatus === s ? 'var(--color-primary)' : 'var(--color-neutral-600)',
            cursor: 'pointer', textTransform: 'capitalize',
          }}>
            {s === 'all' ? `All (${applicants.length})` : s}
          </button>
        ))}
      </div>

      {loading ? (
        <p style={{ color: 'var(--color-neutral-400)', padding: '40px', textAlign: 'center' }}>Loading...</p>
      ) : filtered.length === 0 ? (
        <div style={{
          padding: '40px', textAlign: 'center', color: 'var(--color-neutral-400)',
          backgroundColor: 'var(--color-white)', borderRadius: borderRadius.xl,
        }}>
          <Users size={32} style={{ marginBottom: '12px', opacity: 0.4 }} />
          <p style={{ fontSize: '16px' }}>No applicants yet</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {filtered.map(app => {
            const name = app.profile
              ? `${app.profile.firstName || ''} ${app.profile.lastName || ''}`.trim()
              : app.applicantName || 'Unknown';
            const jobTitle = app.job?.title || app.jobTitle || '';
            const sc = statusColors[app.status] || statusColors.submitted;
            return (
              <div key={app.id} style={{
                padding: '16px 20px', borderRadius: borderRadius.xl,
                backgroundColor: 'var(--color-white)', boxShadow: shadows.raised,
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 600 }}>{name}</h3>
                    <p style={{ margin: '2px 0 0', fontSize: '13px', color: 'var(--color-neutral-600)' }}>
                      Applied for: {jobTitle}
                    </p>
                  </div>
                  <span style={{
                    padding: '2px 10px', borderRadius: borderRadius.full, fontSize: '11px', fontWeight: 600,
                    backgroundColor: sc.bg, color: sc.text, textTransform: 'capitalize',
                  }}>
                    {app.status}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center', fontSize: '13px', color: 'var(--color-neutral-600)' }}>
                  {app.profile?.email && (
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Mail size={13} /> {app.profile.email}
                    </span>
                  )}
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Calendar size={13} /> {new Date(app.appliedAt).toLocaleDateString()}
                  </span>
                  {app.matchScore && <span>Match: {app.matchScore}%</span>}
                </div>
                {/* Status actions */}
                <div style={{ display: 'flex', gap: '6px', marginTop: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
                  {app.profile?.id && (
                    <button onClick={() => handleMessage(app.profile.id)} disabled={messagingId === app.profile.id} style={{
                      padding: '4px 12px', borderRadius: borderRadius.full, fontSize: '12px', fontWeight: 500,
                      border: '1px solid var(--color-primary)', backgroundColor: 'rgba(20,163,168,0.08)',
                      color: 'var(--color-primary)', cursor: messagingId === app.profile.id ? 'not-allowed' : 'pointer',
                      display: 'flex', alignItems: 'center', gap: '4px',
                      opacity: messagingId === app.profile.id ? 0.6 : 1,
                    }}>
                      <MessageCircle size={12} /> {messagingId === app.profile.id ? '...' : 'Message'}
                    </button>
                  )}
                  {statusOptions.filter(s => s !== app.status).map(s => (
                    <button key={s} onClick={() => handleStatusChange(app.id, s)} style={{
                      padding: '4px 12px', borderRadius: borderRadius.full, fontSize: '12px', fontWeight: 500,
                      border: '1px solid var(--color-neutral-200)', backgroundColor: 'var(--color-white)',
                      color: 'var(--color-neutral-600)', cursor: 'pointer', textTransform: 'capitalize',
                    }}>
                      → {s}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
