'use client';

import React, { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Clock, DollarSign, MapPin, Award, Building, Share2, ArrowRight, Star, Users } from 'lucide-react';
import Header from '@/components/layout/Header';
import JobCard from '@/components/cards/JobCard';
import { borderRadius, shadows, transitions } from '@/lib/design-tokens';
import { fetchTrainingDetail } from '@/lib/api';

const emptyTraining = {
  id: '', title: '', image: null as string | null,
  provider: { id: '', name: '', logo: null as string | null, location: { city: '', state: '', zipCode: '' }, verified: false },
  description: '', duration: { value: 0, unit: 'weeks' },
  cost: { amount: 0, currency: 'USD', isFree: true, financialAid: false },
  mode: 'online', skills: [] as any[], careerOutcome: '',
  prerequisites: [] as string[], curriculum: [] as string[],
  rating: 0, enrolled: 0, completionRate: 0, relatedJobs: [] as any[],
};

export default function TrainingDetailPage() {
  return (
    <Suspense fallback={
      <>
        <Header title="Program Details" showBack showAvatar={false} />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
          <div style={{ width: 32, height: 32, border: '3px solid var(--color-neutral-200)', borderTopColor: 'var(--color-primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        </div>
      </>
    }>
      <TrainingDetailInner />
    </Suspense>
  );
}

function TrainingDetailInner() {
  const searchParams = useSearchParams();
  let trainingId = searchParams.get('id') || '';
  if (!trainingId && typeof window !== 'undefined') {
    const match = window.location.search.match(/[?&]id=([^&]+)/);
    if (match) trainingId = match[1];
  }
  const [training, setTraining] = React.useState(emptyTraining);
  const [relatedJobs, setRelatedJobs] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (!trainingId) { setLoading(false); return; }
    fetchTrainingDetail(trainingId)
      .then(t => { setTraining(t as any); setRelatedJobs(t.relatedJobs as any); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [trainingId]);

  if (loading) {
    return (
      <>
        <Header title="Program Details" showBack showAvatar={false} />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
          <div style={{ width: 32, height: 32, border: '3px solid var(--color-neutral-200)', borderTopColor: 'var(--color-primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        </div>
      </>
    );
  }

  if (!trainingId || !training.id) {
    return (
      <>
        <Header title="Program Details" showBack showAvatar={false} />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', padding: 24 }}>
          <p style={{ color: 'var(--color-neutral-600)' }}>Program not found.</p>
        </div>
      </>
    );
  }

  return (
    <>
      <Header title="Program Details" showBack showAvatar={false} />
      <div style={{ padding: 16, paddingBottom: 120 }} className="animate-fade-in-up">
        <div style={{ height: 200, backgroundColor: 'rgba(13, 115, 119, 0.1)', borderRadius: borderRadius.xl, marginBottom: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 700, color: 'var(--color-primary)' }}>
          {training.title ? training.title.split(' ').map(w => w[0]).join('').slice(0, 3).toUpperCase() : 'PRG'}
        </div>
        <h1 style={{ margin: '0 0 8px', fontSize: 24, fontWeight: 700 }}>{training.title}</h1>
        <p style={{ margin: '0 0 16px', fontSize: 16, color: 'var(--color-primary)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Building size={16} />{training.provider.name}
        </p>
        <div style={{ display: 'flex', gap: 16, marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <Star size={16} fill="var(--color-accent-gold)" color="var(--color-accent-gold)" />
            <span style={{ fontWeight: 600 }}>{training.rating}</span>
            <span style={{ color: 'var(--color-neutral-600)', fontSize: 14 }}>rating</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <Users size={16} color="var(--color-neutral-600)" />
            <span style={{ fontWeight: 600 }}>{training.enrolled.toLocaleString()}</span>
            <span style={{ color: 'var(--color-neutral-600)', fontSize: 14 }}>enrolled</span>
          </div>
        </div>
        <div style={{ backgroundColor: 'var(--color-white)', borderRadius: borderRadius.lg, padding: 16, display: 'flex', justifyContent: 'space-around', textAlign: 'center', marginBottom: 16, boxShadow: shadows.raised }}>
          <div><Clock size={24} color="var(--color-primary)" /><p style={{ margin: '8px 0 0', fontWeight: 600 }}>{training.duration.value} {training.duration.unit}</p><p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--color-neutral-600)' }}>Duration</p></div>
          <div><DollarSign size={24} color="var(--color-success)" /><p style={{ margin: '8px 0 0', fontWeight: 600 }}>{training.cost.isFree ? 'Free' : `$${training.cost.amount}`}</p><p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--color-neutral-600)' }}>Cost</p></div>
          <div><MapPin size={24} color="var(--color-accent-gold)" /><p style={{ margin: '8px 0 0', fontWeight: 600, textTransform: 'capitalize' }}>{training.mode}</p><p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--color-neutral-600)' }}>Format</p></div>
        </div>
        <div style={{ backgroundColor: 'rgba(212, 160, 86, 0.1)', border: '1px solid rgba(212, 160, 86, 0.3)', borderRadius: borderRadius.lg, padding: 16, marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Award size={24} color="var(--color-accent-gold)" />
            <div><p style={{ margin: 0, fontWeight: 600 }}>Career Outcome</p><p style={{ margin: '4px 0 0', color: 'var(--color-neutral-600)' }}>{training.careerOutcome}</p></div>
          </div>
        </div>
        <div style={{ backgroundColor: 'var(--color-white)', borderRadius: borderRadius.lg, padding: 16, marginBottom: 16, boxShadow: shadows.raised }}>
          <h3 style={{ margin: '0 0 12px', fontSize: 16, fontWeight: 600 }}>Program Overview</h3>
          <p style={{ margin: 0, fontSize: 14, color: 'var(--color-neutral-600)', lineHeight: 1.6 }}>{training.description}</p>
        </div>
        <div style={{ backgroundColor: 'var(--color-white)', borderRadius: borderRadius.lg, padding: 16, marginBottom: 16, boxShadow: shadows.raised }}>
          <h3 style={{ margin: '0 0 12px', fontSize: 16, fontWeight: 600 }}>What You'll Learn</h3>
          <ul style={{ margin: 0, paddingLeft: 20, color: 'var(--color-neutral-600)', fontSize: 14, lineHeight: 1.8 }}>
            {training.curriculum.map((item, i) => <li key={i}>{item}</li>)}
          </ul>
        </div>
        <div style={{ backgroundColor: 'var(--color-white)', borderRadius: borderRadius.lg, padding: 16, marginBottom: 16, boxShadow: shadows.raised }}>
          <h3 style={{ margin: '0 0 12px', fontSize: 16, fontWeight: 600 }}>Skills You'll Gain</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {training.skills.map(skill => (
              <span key={skill.id} style={{ backgroundColor: 'rgba(13, 115, 119, 0.1)', color: 'var(--color-primary)', padding: '6px 12px', borderRadius: borderRadius.full, fontSize: 12, fontWeight: 500 }}>{skill.name}</span>
            ))}
          </div>
        </div>
        <div style={{ backgroundColor: 'var(--color-white)', borderRadius: borderRadius.lg, padding: 16, marginBottom: 24, boxShadow: shadows.raised }}>
          <h3 style={{ margin: '0 0 12px', fontSize: 16, fontWeight: 600 }}>Prerequisites</h3>
          <ul style={{ margin: 0, paddingLeft: 20, color: 'var(--color-neutral-600)', fontSize: 14, lineHeight: 1.8 }}>
            {training.prerequisites.map((prereq, i) => <li key={i}>{prereq}</li>)}
          </ul>
        </div>
        <h3 style={{ margin: '0 0 16px', fontSize: 16, fontWeight: 600 }}>Jobs This Unlocks</h3>
        {relatedJobs.map(job => <JobCard key={job.id} job={job} compact />)}
      </div>
      <div style={{ position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)', width: '100%', maxWidth: 430, padding: 16, paddingBottom: 'max(16px, env(safe-area-inset-bottom, 0px))', backgroundColor: 'var(--color-white)', borderTop: '1px solid var(--color-neutral-200)', display: 'flex', gap: 12, zIndex: 100 }}>
        <button style={{ backgroundColor: 'transparent', color: 'var(--color-primary)', border: '2px solid var(--color-primary)', borderRadius: borderRadius.md, padding: 14, cursor: 'pointer', transition: `all ${transitions.fast}` }}>
          <Share2 size={20} />
        </button>
        <button style={{ flex: 1, backgroundColor: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: borderRadius.md, padding: '14px 24px', fontSize: 14, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, transition: `all ${transitions.fast}` }}>
          Enroll Now <ArrowRight size={18} />
        </button>
      </div>
    </>
  );
}
