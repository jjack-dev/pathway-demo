'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Search as SearchIcon, MessageCircle, MapPin } from 'lucide-react';
import PageHeader from '@/components/shared/PageHeader';
import { borderRadius, shadows } from '@/lib/design-tokens';
import { searchJobSeekers, getOrCreateConversation } from '@/lib/api';
import { navigateToChat } from '@/lib/navigation';

export default function OrgCandidatesPage() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [candidates, setCandidates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [messagingId, setMessagingId] = useState<string | null>(null);

  const loadCandidates = (q?: string) => {
    setLoading(true);
    searchJobSeekers(q || undefined)
      .then(setCandidates)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadCandidates(); }, []);

  const handleSearch = () => { loadCandidates(query); };

  const handleMessage = async (profileId: string) => {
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

  return (
    <div className="animate-fade-in-up">
      <PageHeader title="Candidates" subtitle="Search and connect with job seekers." />

      <div style={{
        display: 'flex', gap: '8px', marginBottom: '20px',
      }}>
        <div style={{
          flex: 1, display: 'flex', alignItems: 'center', gap: '10px',
          padding: '10px 16px', borderRadius: borderRadius.lg,
          backgroundColor: 'var(--color-white)', border: '1px solid var(--color-neutral-200)',
        }}>
          <SearchIcon size={18} color="#999" />
          <input
            type="text" placeholder="Search by name, headline, or skills..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            style={{
              flex: 1, border: 'none', backgroundColor: 'transparent',
              outline: 'none', fontSize: '14px', fontFamily: 'inherit',
            }}
          />
        </div>
        <button onClick={handleSearch} style={{
          padding: '10px 20px', borderRadius: borderRadius.lg, border: 'none',
          backgroundColor: 'var(--color-primary)', color: '#fff',
          fontWeight: 500, fontSize: '14px', cursor: 'pointer',
        }}>
          Search
        </button>
      </div>

      {loading ? (
        <div style={{ padding: '40px', textAlign: 'center' }}>
          <div style={{ width: 32, height: 32, border: '3px solid var(--color-neutral-200)', borderTopColor: 'var(--color-primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto' }} />
        </div>
      ) : candidates.length === 0 ? (
        <div style={{
          padding: '40px', textAlign: 'center', color: 'var(--color-neutral-400)',
          backgroundColor: 'var(--color-white)', borderRadius: borderRadius.xl,
        }}>
          <p style={{ fontSize: '16px' }}>No candidates found</p>
          <p style={{ fontSize: '14px' }}>Try a different search term.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {candidates.map((c) => {
            const name = `${c.firstName || ''} ${c.lastName || ''}`.trim() || 'Unknown';
            const initials = name.split(' ').map((w: string) => w[0]).join('').slice(0, 2).toUpperCase();
            const headline = c.jobSeekerProfile?.headline || '';
            const location = [c.jobSeekerProfile?.locationCity, c.jobSeekerProfile?.locationState].filter(Boolean).join(', ');
            const skills = (c.skills || []).map((s: any) => s.skill?.name).filter(Boolean);
            return (
              <div key={c.id} style={{
                padding: '16px 20px', borderRadius: borderRadius.xl,
                backgroundColor: 'var(--color-white)', boxShadow: shadows.raised,
                display: 'flex', gap: '14px', alignItems: 'center',
              }}>
                <div style={{
                  width: 48, height: 48, borderRadius: '50%', flexShrink: 0,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 14, fontWeight: 700, color: '#fff',
                  backgroundColor: 'var(--color-primary)',
                }}>
                  {initials}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 600 }}>{name}</h3>
                  {headline && <p style={{ margin: '2px 0 0', fontSize: '13px', color: 'var(--color-neutral-600)' }}>{headline}</p>}
                  <div style={{ display: 'flex', gap: '12px', fontSize: '12px', color: 'var(--color-neutral-400)', marginTop: '4px', flexWrap: 'wrap' }}>
                    {location && (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                        <MapPin size={11} /> {location}
                      </span>
                    )}
                    {skills.length > 0 && <span>{skills.slice(0, 3).join(' · ')}</span>}
                  </div>
                </div>
                <button
                  onClick={() => handleMessage(c.id)}
                  disabled={messagingId === c.id}
                  style={{
                    padding: '6px 14px', borderRadius: borderRadius.full, fontSize: '13px', fontWeight: 500,
                    border: '1px solid var(--color-primary)', backgroundColor: 'rgba(20,163,168,0.08)',
                    color: 'var(--color-primary)', cursor: messagingId === c.id ? 'not-allowed' : 'pointer',
                    display: 'flex', alignItems: 'center', gap: '5px', flexShrink: 0,
                    opacity: messagingId === c.id ? 0.6 : 1,
                  }}
                >
                  <MessageCircle size={14} /> {messagingId === c.id ? '...' : 'Message'}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
