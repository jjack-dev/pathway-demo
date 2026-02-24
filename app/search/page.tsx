'use client';

import React, { useState } from 'react';
import { Search as SearchIcon, MapPin, DollarSign, Users, Calendar } from 'lucide-react';
import { useRouter } from 'next/navigation';
import SeekerLayout from '@/components/layout/SeekerLayout';
import { borderRadius, shadows } from '@/lib/design-tokens';
import { fetchSearchResults } from '@/lib/api';
import { navigateToJob } from '@/lib/navigation';

const emptyResults = { jobs: [] as any[], events: [] as any[], users: [] as any[] };

type FilterType = 'all' | 'jobs' | 'events' | 'users';

export default function SearchPage() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [allResults, setAllResults] = useState(emptyResults);

  React.useEffect(() => {
    fetchSearchResults().then(setAllResults).catch(console.error);
  }, []);

  const filters: { label: string; value: FilterType }[] = [
    { label: 'All', value: 'all' },
    { label: 'Jobs', value: 'jobs' },
    { label: 'Events', value: 'events' },
    { label: 'Users', value: 'users' },
  ];

  const getResults = () => {
    const lowerQuery = query.toLowerCase();
    const filterFn = (item: { title: string; subtitle: string }) =>
      !query || item.title.toLowerCase().includes(lowerQuery) || item.subtitle.toLowerCase().includes(lowerQuery);

    if (activeFilter === 'all') {
      return [
        ...allResults.jobs.filter(filterFn),
        ...allResults.events.filter(filterFn),
        ...allResults.users.filter(filterFn),
      ];
    }
    return allResults[activeFilter].filter(filterFn);
  };

  const results = getResults();

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'job': return { label: 'Job', color: 'var(--color-primary)' };
      case 'event': return { label: 'Event', color: 'var(--color-accent-gold, #D4A056)' };
      case 'user': return { label: 'User', color: 'var(--color-neutral-600)' };
      default: return { label: '', color: '' };
    }
  };

  return (
    <SeekerLayout title="Search">
      <div style={{ padding: '16px', paddingBottom: '120px' }} className="animate-fade-in">
        {/* Search Input */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '12px 16px',
          borderRadius: '20px',
          backgroundColor: 'var(--color-neutral-100, #F3F4F6)',
          marginBottom: '16px',
        }}>
          <SearchIcon size={20} color="#999" />
          <input
            type="text"
            placeholder="Jobs, events, users"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{
              flex: 1,
              border: 'none',
              backgroundColor: 'transparent',
              outline: 'none',
              fontSize: '16px',
              color: 'var(--color-neutral-900)',
              fontFamily: 'inherit',
            }}
          />
        </div>

        {/* Filter Tabs */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
          {filters.map((f) => (
            <button
              key={f.value}
              onClick={() => setActiveFilter(f.value)}
              style={{
                padding: '6px 16px',
                borderRadius: '9999px',
                border: 'none',
                backgroundColor: activeFilter === f.value ? 'var(--color-neutral-900)' : 'var(--color-neutral-100, #F3F4F6)',
                color: activeFilter === f.value ? '#fff' : 'var(--color-neutral-600)',
                fontWeight: 500,
                fontSize: '13px',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Results */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {results.length === 0 && (
            <p style={{ textAlign: 'center', color: 'var(--color-neutral-400, #9CA3AF)', padding: '40px 0' }}>
              No results found
            </p>
          )}
          {results.map((item) => {
            const typeInfo = getTypeLabel(item.type);
            return (
              <div
                key={item.id}
                onClick={() => {
                if (item.type === 'job') navigateToJob(item.id);
                  else if (item.type === 'event') router.push('/events');
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '12px',
                  borderRadius: borderRadius.lg,
                  backgroundColor: 'var(--color-white)',
                  cursor: 'pointer',
                }}
              >
                <div style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '12px',
                  backgroundColor: 'var(--color-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '14px',
                  fontWeight: 700,
                  color: '#fff',
                  flexShrink: 0,
                }}>
                  {item.title?.split(' ').map((w: string) => w[0]).join('').slice(0, 2).toUpperCase()}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ margin: 0, fontWeight: 600, fontSize: '14px' }}>{item.title}</p>
                  <p style={{ margin: '2px 0 0', fontSize: '13px', color: 'var(--color-neutral-600)' }}>{item.subtitle}</p>
                </div>
                <span style={{
                  fontSize: '11px',
                  fontWeight: 500,
                  color: typeInfo.color,
                  padding: '2px 8px',
                  borderRadius: '9999px',
                  backgroundColor: `${typeInfo.color}15`,
                }}>
                  {typeInfo.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </SeekerLayout>
  );
}
