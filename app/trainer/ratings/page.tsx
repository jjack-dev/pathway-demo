'use client';

import React, { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import PageHeader from '@/components/shared/PageHeader';
import { borderRadius, shadows } from '@/lib/design-tokens';
import { useOrg } from '@/lib/org-context';
import { fetchOrgRatings } from '@/lib/api-org';

export default function TrainerRatingsPage() {
  const { activeOrg } = useOrg();
  const [ratings, setRatings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!activeOrg) return;
    setLoading(true);
    fetchOrgRatings(activeOrg.id)
      .then(setRatings)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [activeOrg]);

  const avgScore = ratings.length > 0
    ? (ratings.reduce((sum, r) => sum + r.score, 0) / ratings.length).toFixed(1)
    : null;

  return (
    <div className="animate-fade-in-up">
      <PageHeader
        title="Ratings"
        subtitle={avgScore ? `${ratings.length} review${ratings.length !== 1 ? 's' : ''} — ${avgScore} avg` : 'View ratings and reviews for your programs.'}
      />

      {loading ? (
        <p style={{ color: 'var(--color-neutral-400)', padding: '40px', textAlign: 'center' }}>Loading...</p>
      ) : ratings.length === 0 ? (
        <div style={{
          padding: '40px', textAlign: 'center', color: 'var(--color-neutral-400)',
          backgroundColor: 'var(--color-white)', borderRadius: borderRadius.xl,
        }}>
          <Star size={32} style={{ marginBottom: '12px', opacity: 0.4 }} />
          <p style={{ fontSize: '16px', marginBottom: '8px' }}>No ratings yet</p>
          <p style={{ fontSize: '14px' }}>Ratings will appear here once employers review your programs.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {ratings.map(r => (
            <div key={r.id} style={{
              padding: '16px 20px', borderRadius: borderRadius.xl,
              backgroundColor: 'var(--color-white)', boxShadow: shadows.raised,
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 600 }}>
                    {r.programTitle || r.training?.title || 'Program'}
                  </h3>
                  <p style={{ margin: '2px 0 0', fontSize: '13px', color: 'var(--color-neutral-600)' }}>
                    by {r.raterOrg || r.raterOrganization?.name || 'Employer'}
                  </p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={16} fill={i < r.score ? '#D97706' : 'none'}
                      color={i < r.score ? '#D97706' : 'var(--color-neutral-300)'} />
                  ))}
                </div>
              </div>
              {r.comment && (
                <p style={{ margin: 0, fontSize: '14px', color: 'var(--color-neutral-700)', lineHeight: 1.5 }}>
                  "{r.comment}"
                </p>
              )}
              <p style={{ margin: '8px 0 0', fontSize: '12px', color: 'var(--color-neutral-400)' }}>
                {new Date(r.createdAt).toLocaleDateString()}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
