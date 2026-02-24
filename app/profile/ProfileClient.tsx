'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronLeft, Pencil, Plus, MapPin, Briefcase, GraduationCap, Award } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { borderRadius } from '@/lib/design-tokens';
import { fetchFullProfile } from '@/lib/api';

type Tab = 'about' | 'posts' | 'insights';

interface FullProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  avatar: string | null;
  role: string;
  onboardingStatus: string;
  profileCompletion: number;
  headline: string;
  bio: string;
  locationCity: string;
  locationState: string;
  currentGoal: string;
  goalSalary: string;
  skills: { id: string; name: string; category: string; level: string; verified: boolean }[];
  experiences: any[];
  education: any[];
  certifications: any[];
  preferences: { preferredCities: string[]; industries: string[]; goals: string[]; roleInterests: string[] } | null;
  followerCount: number;
  followingCount: number;
}

export default function ProfileClient() {
  const router = useRouter();
  const { user } = useAuth();
  const [profile, setProfile] = useState<FullProfile | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('about');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) return;
    setLoading(true);
    fetchFullProfile(user.id).then(p => setProfile(p as any)).catch(console.error).finally(() => setLoading(false));
  }, [user?.id]);

  if (loading || !profile) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: '32px', height: '32px', border: '3px solid var(--color-neutral-200)', borderTopColor: 'var(--color-primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      </div>
    );
  }

  const initials = `${profile.firstName?.[0] || ''}${profile.lastName?.[0] || ''}`.toUpperCase() || 'U';
  const fullName = `${profile.firstName || ''} ${profile.lastName || ''}`.trim();
  const location = [profile.locationCity, profile.locationState].filter(Boolean).join(', ');

  const tabs: { key: Tab; label: string }[] = [
    { key: 'about', label: 'About' },
    { key: 'posts', label: 'Posts' },
    { key: 'insights', label: 'Insights' },
  ];

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--color-neutral-50)' }} className="animate-fade-in">
      {/* Top bar */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10,
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: 'calc(env(safe-area-inset-top, 0px) + 12px) 16px 12px',
      }}>
        <button onClick={() => router.back()} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#fff', display: 'flex', padding: '4px' }}>
          <ChevronLeft size={24} />
        </button>
        <button onClick={() => {}} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#fff', display: 'flex', padding: '4px' }}>
          <Pencil size={20} />
        </button>
      </div>

      {/* Banner */}
      <div style={{
        height: '140px', position: 'relative',
        background: 'linear-gradient(135deg, #14A3A8 0%, #00BCD4 25%, #E040FB 50%, #FFD54F 75%, #14A3A8 100%)',
      }} />

      {/* Avatar overlapping banner */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: '-40px', position: 'relative', zIndex: 5 }}>
        <div style={{
          width: '80px', height: '80px', borderRadius: '50%',
          backgroundColor: 'var(--color-primary)', display: 'flex',
          alignItems: 'center', justifyContent: 'center',
          fontSize: '24px', fontWeight: 700, color: '#fff',
          border: '4px solid var(--color-white)',
        }}>
          {initials}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '10px' }}>
          <h1 style={{ margin: 0, fontSize: '22px', fontWeight: 700, color: 'var(--color-neutral-900)' }}>{fullName}</h1>
          <Pencil size={16} color="var(--color-neutral-500)" style={{ cursor: 'pointer' }} />
        </div>
        {profile.headline && (
          <p style={{ margin: '4px 0 0', fontSize: '14px', color: 'var(--color-neutral-600)' }}>{profile.headline}</p>
        )}
        {location && (
          <p style={{ margin: '2px 0 0', fontSize: '13px', color: 'var(--color-neutral-600)', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <MapPin size={12} /> {location}
          </p>
        )}
        <div style={{ display: 'flex', gap: '16px', marginTop: '8px', fontSize: '13px', color: 'var(--color-neutral-600)' }}>
          <span><strong>{profile.followerCount}</strong> followers</span>
          <span><strong>{profile.followingCount}</strong> following</span>
        </div>
      </div>

      {/* Tab bar */}
      <div style={{
        display: 'flex', borderBottom: '1px solid var(--color-neutral-200)',
        marginTop: '16px', padding: '0 16px',
      }}>
        {tabs.map(t => (
          <button
            key={t.key}
            onClick={() => setActiveTab(t.key)}
            style={{
              flex: 1, padding: '12px 0', background: 'none', border: 'none',
              borderBottom: activeTab === t.key ? '2px solid var(--color-neutral-900)' : '2px solid transparent',
              fontWeight: activeTab === t.key ? 600 : 400, fontSize: '15px',
              color: activeTab === t.key ? 'var(--color-neutral-900)' : 'var(--color-neutral-500)',
              cursor: 'pointer',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div style={{ padding: '16px', paddingBottom: '120px' }}>
        {activeTab === 'about' && <AboutTab profile={profile} />}
        {activeTab === 'posts' && <PostsTab />}
        {activeTab === 'insights' && <InsightsTab profileCompletion={profile.profileCompletion} />}
      </div>
    </div>
  );
}

/* ── About Tab ─────────────────────────────────────────────────── */
function AboutTab({ profile }: { profile: any }) {
  const sectionCard: React.CSSProperties = {
    backgroundColor: 'var(--color-white)', borderRadius: borderRadius.lg,
    padding: '16px', marginBottom: '12px',
  };
  const sectionHeader: React.CSSProperties = {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px',
  };
  const sectionTitle: React.CSSProperties = { fontSize: '16px', fontWeight: 600, margin: 0 };
  const chip: React.CSSProperties = {
    padding: '6px 14px', borderRadius: '9999px', fontSize: '13px',
    backgroundColor: 'var(--color-neutral-100)', color: 'var(--color-neutral-900)',
  };

  return (
    <>
      {/* Add section button */}
      <button style={{
        display: 'flex', alignItems: 'center', gap: '6px', width: '100%',
        padding: '12px 16px', marginBottom: '12px', background: 'none',
        border: '1px dashed var(--color-neutral-300)', borderRadius: borderRadius.lg,
        color: 'var(--color-primary)', fontSize: '14px', fontWeight: 500, cursor: 'pointer',
      }}>
        <Plus size={16} /> Add section
      </button>

      {/* Looking for */}
      {profile.preferences && (
        <div style={sectionCard}>
          <div style={sectionHeader}>
            <h3 style={sectionTitle}>Looking for</h3>
            <Pencil size={16} color="var(--color-neutral-500)" style={{ cursor: 'pointer' }} />
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {profile.preferences.roleInterests?.map((r: string) => (
              <span key={r} style={chip}>{r}</span>
            ))}
            {profile.preferences.preferredCities?.map((c: string) => (
              <span key={c} style={chip}>{c}</span>
            ))}
            {profile.preferences.goals?.map((g: string) => (
              <span key={g} style={chip}>{g}</span>
            ))}
          </div>
        </div>
      )}

      {/* Summary */}
      {profile.bio && (
        <div style={sectionCard}>
          <div style={sectionHeader}>
            <h3 style={sectionTitle}>Summary</h3>
            <Pencil size={16} color="var(--color-neutral-500)" style={{ cursor: 'pointer' }} />
          </div>
          <p style={{ margin: 0, fontSize: '14px', lineHeight: 1.5, color: 'var(--color-neutral-600)' }}>{profile.bio}</p>
        </div>
      )}

      {/* Experience */}
      <div style={sectionCard}>
        <div style={sectionHeader}>
          <h3 style={sectionTitle}>Experience</h3>
          <Plus size={16} color="var(--color-primary)" style={{ cursor: 'pointer' }} />
        </div>
        {profile.experiences?.length > 0 ? profile.experiences.map((exp: any) => (
          <div key={exp.id} style={{ display: 'flex', gap: '12px', marginBottom: '12px' }}>
            <Briefcase size={20} color="var(--color-neutral-400)" style={{ marginTop: '2px', flexShrink: 0 }} />
            <div>
              <p style={{ margin: 0, fontWeight: 600, fontSize: '14px' }}>{exp.title}</p>
              <p style={{ margin: '2px 0 0', fontSize: '13px', color: 'var(--color-neutral-600)' }}>
                {exp.company}{exp.locationCity ? ` · ${exp.locationCity}, ${exp.locationState}` : ''}
              </p>
              <p style={{ margin: '2px 0 0', fontSize: '12px', color: 'var(--color-neutral-500)' }}>
                {exp.isCurrent ? 'Present' : ''}
              </p>
            </div>
          </div>
        )) : (
          <p style={{ margin: 0, fontSize: '14px', color: 'var(--color-neutral-500)' }}>No experience added yet</p>
        )}
      </div>

      {/* Education */}
      <div style={sectionCard}>
        <div style={sectionHeader}>
          <h3 style={sectionTitle}>Education</h3>
          <Plus size={16} color="var(--color-primary)" style={{ cursor: 'pointer' }} />
        </div>
        {profile.education?.length > 0 ? profile.education.map((edu: any) => (
          <div key={edu.id} style={{ display: 'flex', gap: '12px', marginBottom: '12px' }}>
            <GraduationCap size={20} color="var(--color-neutral-400)" style={{ marginTop: '2px', flexShrink: 0 }} />
            <div>
              <p style={{ margin: 0, fontWeight: 600, fontSize: '14px' }}>{edu.institution}</p>
              <p style={{ margin: '2px 0 0', fontSize: '13px', color: 'var(--color-neutral-600)' }}>
                {edu.degree} · {edu.field}
              </p>
            </div>
          </div>
        )) : (
          <p style={{ margin: 0, fontSize: '14px', color: 'var(--color-neutral-500)' }}>No education added yet</p>
        )}
      </div>

      {/* Skills */}
      <div style={sectionCard}>
        <div style={sectionHeader}>
          <h3 style={sectionTitle}>Skills</h3>
          <Plus size={16} color="var(--color-primary)" style={{ cursor: 'pointer' }} />
        </div>
        {profile.skills?.length > 0 ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {profile.skills.map((s: any) => (
              <span key={s.id || s.name} style={{
                ...chip,
                backgroundColor: 'var(--color-success-light, #E6F4F4)',
                color: 'var(--color-primary)',
              }}>
                {s.name}
              </span>
            ))}
          </div>
        ) : (
          <p style={{ margin: 0, fontSize: '14px', color: 'var(--color-neutral-500)' }}>No skills added yet</p>
        )}
      </div>

      {/* Certifications */}
      <div style={sectionCard}>
        <div style={sectionHeader}>
          <h3 style={sectionTitle}>Certifications</h3>
          <Plus size={16} color="var(--color-primary)" style={{ cursor: 'pointer' }} />
        </div>
        {profile.certifications?.length > 0 ? profile.certifications.map((cert: any) => (
          <div key={cert.id} style={{ display: 'flex', gap: '12px', marginBottom: '12px' }}>
            <Award size={20} color="var(--color-neutral-400)" style={{ marginTop: '2px', flexShrink: 0 }} />
            <div>
              <p style={{ margin: 0, fontWeight: 600, fontSize: '14px' }}>{cert.name}</p>
              <p style={{ margin: '2px 0 0', fontSize: '13px', color: 'var(--color-neutral-600)' }}>{cert.issuer}</p>
            </div>
          </div>
        )) : (
          <p style={{ margin: 0, fontSize: '14px', color: 'var(--color-neutral-500)' }}>No certifications added yet</p>
        )}
      </div>
    </>
  );
}

/* ── Posts Tab ──────────────────────────────────────────────────── */
function PostsTab() {
  return (
    <div style={{ textAlign: 'center', padding: '40px 16px', color: 'var(--color-neutral-500)' }}>
      <p style={{ margin: '0 0 8px', fontSize: '16px', fontWeight: 600 }}>No posts yet</p>
      <p style={{ margin: 0, fontSize: '14px' }}>Share your thoughts, achievements, or career updates.</p>
    </div>
  );
}

/* ── Insights Tab ──────────────────────────────────────────────── */
function InsightsTab({ profileCompletion }: { profileCompletion: number }) {
  return (
    <div style={{ padding: '8px 0' }}>
      <div style={{
        backgroundColor: 'var(--color-white)', borderRadius: borderRadius.lg,
        padding: '16px', marginBottom: '12px',
      }}>
        <h3 style={{ margin: '0 0 8px', fontSize: '16px', fontWeight: 600 }}>Profile completion</h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ flex: 1, height: '8px', borderRadius: '4px', backgroundColor: 'var(--color-neutral-200)', overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${profileCompletion}%`, borderRadius: '4px', backgroundColor: 'var(--color-primary)' }} />
          </div>
          <span style={{ fontWeight: 700, color: 'var(--color-primary)', fontSize: '14px' }}>{profileCompletion}%</span>
        </div>
      </div>
      <div style={{
        backgroundColor: 'var(--color-white)', borderRadius: borderRadius.lg,
        padding: '16px',
      }}>
        <h3 style={{ margin: '0 0 4px', fontSize: '16px', fontWeight: 600 }}>Profile views</h3>
        <p style={{ margin: 0, fontSize: '14px', color: 'var(--color-neutral-500)' }}>
          Insights will appear here as people view your profile.
        </p>
      </div>
    </div>
  );
}
