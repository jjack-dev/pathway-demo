'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Mail, Calendar, MessageCircle } from 'lucide-react';
import PageHeader from '@/components/shared/PageHeader';
import { borderRadius, shadows } from '@/lib/design-tokens';
import { useOrg } from '@/lib/org-context';
import { fetchJobApplicants } from '@/lib/api-org';
import { getOrCreateConversation } from '@/lib/api';
import { navigateToChat } from '@/lib/navigation';

const statusColors: Record<string, { bg: string; text: string }> = {
  submitted: { bg: '#E6F4F4', text: '#0D7377' },
  reviewed: { bg: '#EDE9FE', text: '#7C3AED' },
  interview: { bg: '#FEF3E0', text: '#D97706' },
  offered: { bg: '#D1FAE5', text: '#059669' },
  rejected: { bg: '#FDEAEA', text: '#DC3545' },
};

export default function JobApplicantsClient() {
  const { id } = useParams();
  const router = useRouter();
  const { activeOrg } = useOrg();
  const [applicants, setApplicants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [messagingId, setMessagingId] = useState<string | null>(null);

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

  useEffect(() => {
    if (!activeOrg || !id) return;
    setLoading(true);
    fetchJobApplicants(activeOrg.id, id as string)
      .then(setApplicants)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [activeOrg, id]);

  return (
    <div className="animate-fade-in-up">
      <Link href={`/org/jobs/${id}`} style={{
        display: 'inline-flex', alignItems: 'center', gap: '6px',
        marginBottom: '16px', color: 'var(--color-primary)', fontSize: '14px', fontWeight: 500,
      }}>
        <ArrowLeft size={16} /> Back to Job
      </Link>

      <PageHeader title="Applicants" subtitle={`${applicants.length} applicant${applicants.length !== 1 ? 's' : ''} for this position`} />

      {loading ? (
        <p style={{ color: 'var(--color-neutral-400)', padding: '40px', textAlign: 'center' }}>Loading...</p>
      ) : applicants.length === 0 ? (
        <div style={{
          padding: '40px', textAlign: 'center', color: 'var(--color-neutral-400)',
          backgroundColor: 'var(--color-white)', borderRadius: borderRadius.xl,
        }}>
          <p>No applicants for this position yet.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {applicants.map(app => {
            const name = app.profile
              ? `${app.profile.firstName || ''} ${app.profile.lastName || ''}`.trim()
              : app.applicantName || 'Unknown';
            const sc = statusColors[app.status] || statusColors.submitted;
            return (
              <div key={app.id} style={{
                padding: '16px 20px', borderRadius: borderRadius.xl,
                backgroundColor: 'var(--color-white)', boxShadow: shadows.raised,
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              }}>
                <div style={{ flex: 1 }}>
                  <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 600 }}>{name}</h3>
                  <div style={{ display: 'flex', gap: '12px', fontSize: '13px', color: 'var(--color-neutral-600)', marginTop: '4px' }}>
                    {app.profile?.email && (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Mail size={13} /> {app.profile.email}
                      </span>
                    )}
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Calendar size={13} /> {new Date(app.appliedAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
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
                  <span style={{
                    padding: '2px 10px', borderRadius: borderRadius.full, fontSize: '11px', fontWeight: 600,
                    backgroundColor: sc.bg, color: sc.text, textTransform: 'capitalize',
                  }}>
                    {app.status}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
