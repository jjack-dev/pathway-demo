'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import { Clock, DollarSign, MapPin, Award, Building, Share2, ArrowRight, Star, Users } from 'lucide-react';
import Header from '@/components/layout/Header';
import JobCard from '@/components/cards/JobCard';
import { borderRadius, shadows, transitions } from '@/lib/design-tokens';
import { fetchTrainingDetail } from '@/lib/api';

export default function TrainingDetailClient() {
  const params = useParams();
  const [mockTraining, setMockTraining] = React.useState<any>({
    title: '', provider: { name: '', logo: null }, description: '', rating: 0, enrolled: 0,
    duration: { value: 0, unit: 'weeks' }, cost: { isFree: true, amount: 0 }, mode: 'online',
    careerOutcome: '', curriculum: [], skills: [], prerequisites: [], relatedJobs: [],
  });
  const [relatedJobs, setRelatedJobs] = React.useState<any[]>([]);

  React.useEffect(() => {
    const id = params?.id as string;
    if (id) {
      fetchTrainingDetail(id).then(t => {
        setMockTraining(t as any);
        setRelatedJobs(t.relatedJobs as any);
      }).catch(console.error);
    }
  }, [params?.id]);

  return (
    <>
      <Header title="Program Details" showBack showAvatar={false} />
      <div style={{ padding: '16px', paddingBottom: '120px' }} className="animate-fade-in-up">
        <div style={{
          height: '200px', backgroundColor: 'rgba(13, 115, 119, 0.1)',
          borderRadius: borderRadius.xl, marginBottom: '24px',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', fontWeight: 700, color: 'var(--color-primary)',
        }}>
          {mockTraining.title ? mockTraining.title.split(' ').map((w: string) => w[0]).join('').slice(0, 3).toUpperCase() : 'PRG'}
        </div>

        <h1 style={{ margin: '0 0 8px', fontSize: '24px', fontWeight: 700 }}>{mockTraining.title}</h1>
        <p style={{
          margin: '0 0 16px', fontSize: '16px', color: 'var(--color-primary)',
          fontWeight: 500, display: 'flex', alignItems: 'center', gap: '8px',
        }}>
          <Building size={16} />
          {mockTraining.provider.name}
        </p>

        <div style={{ display: 'flex', gap: '16px', marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Star size={16} fill="var(--color-accent-gold)" color="var(--color-accent-gold)" />
            <span style={{ fontWeight: 600 }}>{mockTraining.rating}</span>
            <span style={{ color: 'var(--color-neutral-600)', fontSize: '14px' }}>rating</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Users size={16} color="var(--color-neutral-600)" />
            <span style={{ fontWeight: 600 }}>{mockTraining.enrolled.toLocaleString()}</span>
            <span style={{ color: 'var(--color-neutral-600)', fontSize: '14px' }}>enrolled</span>
          </div>
        </div>

        <div style={{
          backgroundColor: 'var(--color-white)', borderRadius: borderRadius.lg, padding: '16px',
          display: 'flex', justifyContent: 'space-around', textAlign: 'center',
          marginBottom: '16px', boxShadow: shadows.raised,
        }}>
          <div>
            <Clock size={24} color="var(--color-primary)" />
            <p style={{ margin: '8px 0 0', fontWeight: 600 }}>{mockTraining.duration.value} {mockTraining.duration.unit}</p>
            <p style={{ margin: '4px 0 0', fontSize: '12px', color: 'var(--color-neutral-600)' }}>Duration</p>
          </div>
          <div>
            <DollarSign size={24} color="var(--color-success)" />
            <p style={{ margin: '8px 0 0', fontWeight: 600 }}>{mockTraining.cost.isFree ? 'Free' : `${mockTraining.cost.amount}`}</p>
            <p style={{ margin: '4px 0 0', fontSize: '12px', color: 'var(--color-neutral-600)' }}>Cost</p>
          </div>
          <div>
            <MapPin size={24} color="var(--color-accent-gold)" />
            <p style={{ margin: '8px 0 0', fontWeight: 600, textTransform: 'capitalize' }}>{mockTraining.mode}</p>
            <p style={{ margin: '4px 0 0', fontSize: '12px', color: 'var(--color-neutral-600)' }}>Format</p>
          </div>
        </div>

        <div style={{
          backgroundColor: 'rgba(212, 160, 86, 0.1)', border: '1px solid rgba(212, 160, 86, 0.3)',
          borderRadius: borderRadius.lg, padding: '16px', marginBottom: '16px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Award size={24} color="var(--color-accent-gold)" />
            <div>
              <p style={{ margin: 0, fontWeight: 600, color: 'var(--color-neutral-900)' }}>Career Outcome</p>
              <p style={{ margin: '4px 0 0', color: 'var(--color-neutral-600)' }}>{mockTraining.careerOutcome}</p>
            </div>
          </div>
        </div>

        <div style={{ backgroundColor: 'var(--color-white)', borderRadius: borderRadius.lg, padding: '16px', marginBottom: '16px', boxShadow: shadows.raised }}>
          <h3 style={{ margin: '0 0 12px', fontSize: '16px', fontWeight: 600 }}>Program Overview</h3>
          <p style={{ margin: 0, fontSize: '14px', color: 'var(--color-neutral-600)', lineHeight: 1.6 }}>{mockTraining.description}</p>
        </div>

        <div style={{ backgroundColor: 'var(--color-white)', borderRadius: borderRadius.lg, padding: '16px', marginBottom: '16px', boxShadow: shadows.raised }}>
          <h3 style={{ margin: '0 0 12px', fontSize: '16px', fontWeight: 600 }}>What You'll Learn</h3>
          <ul style={{ margin: 0, paddingLeft: '20px', color: 'var(--color-neutral-600)', fontSize: '14px', lineHeight: 1.8 }}>
            {mockTraining.curriculum.map((item: string, i: number) => (<li key={i}>{item}</li>))}
          </ul>
        </div>

        <div style={{ backgroundColor: 'var(--color-white)', borderRadius: borderRadius.lg, padding: '16px', marginBottom: '16px', boxShadow: shadows.raised }}>
          <h3 style={{ margin: '0 0 12px', fontSize: '16px', fontWeight: 600 }}>Skills You'll Gain</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {mockTraining.skills.map((skill: any) => (
              <span key={skill.id} style={{
                backgroundColor: 'rgba(13, 115, 119, 0.1)', color: 'var(--color-primary)',
                padding: '6px 12px', borderRadius: borderRadius.full, fontSize: '12px', fontWeight: 500,
              }}>{skill.name}</span>
            ))}
          </div>
        </div>

        <div style={{ backgroundColor: 'var(--color-white)', borderRadius: borderRadius.lg, padding: '16px', marginBottom: '24px', boxShadow: shadows.raised }}>
          <h3 style={{ margin: '0 0 12px', fontSize: '16px', fontWeight: 600 }}>Prerequisites</h3>
          <ul style={{ margin: 0, paddingLeft: '20px', color: 'var(--color-neutral-600)', fontSize: '14px', lineHeight: 1.8 }}>
            {mockTraining.prerequisites.map((prereq: string, i: number) => (<li key={i}>{prereq}</li>))}
          </ul>
        </div>

        <h3 style={{ margin: '0 0 16px', fontSize: '16px', fontWeight: 600 }}>Jobs This Unlocks</h3>
        {relatedJobs.map(job => (<JobCard key={job.id} job={job} compact />))}
      </div>

      <div style={{
        position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)',
        width: '100%', maxWidth: '430px', padding: '16px',
        paddingBottom: 'max(16px, env(safe-area-inset-bottom, 0px))',
        backgroundColor: 'var(--color-white)',
        borderTop: '1px solid var(--color-neutral-200)', display: 'flex', gap: '12px', zIndex: 100,
      }}>
        <button style={{
          backgroundColor: 'transparent', color: 'var(--color-primary)',
          border: '2px solid var(--color-primary)', borderRadius: borderRadius.md,
          padding: '14px', cursor: 'pointer', transition: `all ${transitions.fast}`,
        }}>
          <Share2 size={20} />
        </button>
        <button style={{
          flex: 1, backgroundColor: 'var(--color-primary)', color: '#FFFFFF', border: 'none',
          borderRadius: borderRadius.md, padding: '14px 24px', fontSize: '14px', fontWeight: 600,
          cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
          gap: '8px', transition: `all ${transitions.fast}`,
        }}>
          Enroll Now <ArrowRight size={18} />
        </button>
      </div>
    </>
  );
}
