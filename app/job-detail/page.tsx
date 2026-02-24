'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { MapPin, DollarSign, Clock, Star, Check, Send, MessageCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import Header from '@/components/layout/Header';
import { borderRadius, shadows } from '@/lib/design-tokens';
import { fetchJobDetail, fetchOrgContact, getOrCreateConversation } from '@/lib/api';
import { useAuth, getAuthToken } from '@/lib/auth';
import { navigateToChat } from '@/lib/navigation';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

const emptyJob = {
  id: '',
  title: '',
  company: { name: '', logo: '' },
  location: '',
  salary: '',
  type: '',
  matchScore: 0,
  description: '',
  skillsMatch: [] as { skill: string; hasSkill: boolean }[],
};

// Wrapper to ensure useSearchParams is inside Suspense
export default function JobDetailPage() {
  return (
    <Suspense fallback={
      <>
        <Header title="Job Details" showBack showAvatar={false} />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
          <div style={{ width: 32, height: 32, border: '3px solid var(--color-neutral-200)', borderTopColor: 'var(--color-primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        </div>
      </>
    }>
      <JobDetailInner />
    </Suspense>
  );
}

function JobDetailInner() {
  const searchParams = useSearchParams();
  // Support both ?id=xxx and #id=xxx (hash fallback for Capacitor)
  let jobId = searchParams.get('id') || '';
  if (!jobId && typeof window !== 'undefined') {
    const hash = window.location.hash;
    if (hash.startsWith('#id=')) jobId = hash.slice(4);
    // Also try to extract from search string directly (Capacitor sometimes strips searchParams)
    if (!jobId) {
      const match = window.location.search.match(/[?&]id=([^&]+)/);
      if (match) jobId = match[1];
    }
  }
  const { user } = useAuth();
  const router = useRouter();
  const [job, setJob] = useState(emptyJob);
  const [loading, setLoading] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [messagingRecruiter, setMessagingRecruiter] = useState(false);

  useEffect(() => {
    console.log('[JobDetail] jobId:', jobId, 'location:', window.location.href, 'search:', window.location.search);
    console.log('[JobDetail] API_BASE:', API_BASE);
    if (!jobId) { console.warn('[JobDetail] No jobId found in URL params'); setLoading(false); return; }
    fetchJobDetail(jobId)
      .then(data => { console.log('[JobDetail] Fetched job:', data.title); setJob(data); })
      .catch(err => console.error('[JobDetail] Fetch error:', err))
      .finally(() => setLoading(false));
  }, [jobId]);

  const handleApply = async () => {
    if (!user) { setSubmitted(true); return; }
    setSubmitting(true);
    try {
      const token = getAuthToken();
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;
      const res = await fetch(`${API_BASE}/api/applications`, {
        method: 'POST', credentials: 'include', headers,
        body: JSON.stringify({ jobId: job.id, profileId: user.id }),
      });
      if (res.ok || res.status === 201) {
        setSubmitted(true);
      } else {
        const err = await res.json().catch(() => ({}));
        alert(err.error || 'Failed to submit application');
      }
    } catch { alert('Network error — please try again'); }
    finally { setSubmitting(false); }
  };

  const handleMessageRecruiter = async () => {
    if (!user) return;
    setMessagingRecruiter(true);
    try {
      const contact = await fetchOrgContact((job.company as any).id);
      if (!contact?.id) { alert('No recruiter contact found for this organization.'); return; }
      const conv = await getOrCreateConversation(contact.id);
      navigateToChat(conv.id);
    } catch (e) {
      console.error('Failed to start conversation:', e);
      alert('Could not start conversation. Please try again.');
    } finally {
      setMessagingRecruiter(false);
    }
  };

  if (loading) {
    return (
      <>
        <Header title="Job Details" showBack showAvatar={false} />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
          <div style={{ width: 32, height: 32, border: '3px solid var(--color-neutral-200)', borderTopColor: 'var(--color-primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        </div>
      </>
    );
  }

  if (!jobId || !job.id) {
    return (
      <>
        <Header title="Job Details" showBack showAvatar={false} />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', padding: 24, textAlign: 'center' }}>
          <p style={{ color: 'var(--color-neutral-600)' }}>Job not found.</p>
        </div>
      </>
    );
  }

  if (submitted) {
    return (
      <>
        <Header title="Application" showBack showAvatar={false} />
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
          style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', padding: 24, textAlign: 'center' }}>
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2, type: 'spring' }}
            style={{ width: 80, height: 80, borderRadius: '50%', backgroundColor: 'var(--color-success-light, #E6F4F4)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 24 }}>
            <Check size={40} color="var(--color-success, #0D7377)" />
          </motion.div>
          <h1 style={{ fontSize: 24, fontWeight: 700, margin: '0 0 8px' }}>Application Submitted!</h1>
          <p style={{ color: 'var(--color-neutral-600)', margin: '0 0 24px' }}>Your application has been sent. They'll review it and get back to you soon.</p>
          <button onClick={() => router.push('/jobs')} style={{ padding: '12px 24px', borderRadius: borderRadius.lg, border: 'none', backgroundColor: 'var(--color-primary)', color: '#fff', fontWeight: 500, cursor: 'pointer' }}>
            Back to Jobs
          </button>
        </motion.div>
      </>
    );
  }

  return (
    <>
      <Header title="Job Details" showBack showAvatar={false} />
      <div style={{ paddingBottom: 100 }} className="animate-fade-in">
        <div style={{ backgroundColor: 'var(--color-white)', padding: '24px 16px', textAlign: 'center' }}>
          <div style={{ width: 80, height: 80, borderRadius: borderRadius.xl, backgroundColor: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 700, color: '#fff', margin: '0 auto 16px' }}>
            {job.company.name ? job.company.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() : job.company.logo}
          </div>
          <h1 style={{ margin: '0 0 4px', fontSize: 20, fontWeight: 700 }}>{job.title}</h1>
          <p style={{ margin: '0 0 16px', color: 'var(--color-neutral-600)' }}>{job.company.name}</p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 24, marginBottom: 16, fontSize: 14, color: 'var(--color-neutral-600)' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <MapPin size={20} color="var(--color-primary)" style={{ marginBottom: 4 }} /><span>{job.location}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <DollarSign size={20} color="var(--color-primary)" style={{ marginBottom: 4 }} /><span>{job.salary}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <Clock size={20} color="var(--color-primary)" style={{ marginBottom: 4 }} /><span>{job.type}</span>
            </div>
          </div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '8px 16px', borderRadius: 9999, backgroundColor: 'var(--color-success-light, #E6F4F4)' }}>
            <Star size={16} color="var(--color-primary)" />
            <span style={{ fontWeight: 600, color: 'var(--color-primary)' }}>
              {job.matchScore == 100 ? 'A perfect match' : job.matchScore >= 85 ? 'A great match' : job.matchScore >= 50 ? 'A partial match' : 'No match'}
            </span>
          </div>
        </div>
        <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ backgroundColor: 'var(--color-white)', borderRadius: borderRadius.lg, padding: 16, boxShadow: shadows.raised }}>
            <h2 style={{ margin: '0 0 12px', fontWeight: 600 }}>Skills Match</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {job.skillsMatch.map(item => (
                <div key={item.skill} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Check size={20} color="var(--color-success, #0D7377)" /><span>{item.skill}</span></div>
                  <span style={{ fontSize: 14, color: 'var(--color-success, #0D7377)', display: 'flex', alignItems: 'center', gap: 4 }}><Check size={16} /> You have this</span>
                </div>
              ))}
            </div>
          </div>
          <div style={{ backgroundColor: 'var(--color-white)', borderRadius: borderRadius.lg, padding: 16, boxShadow: shadows.raised }}>
            <h2 style={{ margin: '0 0 12px', fontWeight: 600 }}>About This Role</h2>
            <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, color: 'var(--color-neutral-600)' }}>{job.description}</p>
          </div>
        </div>
      </div>
      <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, padding: 16, paddingBottom: 'max(16px, env(safe-area-inset-bottom, 0px))', backgroundColor: 'var(--color-white)', borderTop: '1px solid var(--color-neutral-200)', zIndex: 100, display: 'flex', gap: 10 }}>
        {user && (job.company as any).id && (
          <button onClick={handleMessageRecruiter} disabled={messagingRecruiter} aria-label="Message recruiter" style={{ padding: 14, borderRadius: borderRadius.lg, border: '2px solid var(--color-primary)', backgroundColor: 'transparent', color: 'var(--color-primary)', fontWeight: 600, fontSize: 14, cursor: messagingRecruiter ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, opacity: messagingRecruiter ? 0.6 : 1 }}>
            <MessageCircle size={18} /> {messagingRecruiter ? '...' : 'Message'}
          </button>
        )}
        <button onClick={handleApply} disabled={submitting} style={{ flex: 1, padding: 14, borderRadius: borderRadius.lg, border: 'none', backgroundColor: submitting ? 'var(--color-neutral-400)' : 'var(--color-primary)', color: '#fff', fontWeight: 600, fontSize: 16, cursor: submitting ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          <Send size={20} /> {submitting ? 'Submitting...' : 'Apply Now'}
        </button>
      </div>
    </>
  );
}
