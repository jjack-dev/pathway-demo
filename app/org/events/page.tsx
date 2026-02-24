'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, Calendar, MapPin, Users } from 'lucide-react';
import PageHeader from '@/components/shared/PageHeader';
import { borderRadius, shadows } from '@/lib/design-tokens';
import { useOrg } from '@/lib/org-context';
import { fetchOrgEvents } from '@/lib/api-org';

export default function OrgEventsPage() {
  const { activeOrg } = useOrg();
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!activeOrg) return;
    setLoading(true);
    fetchOrgEvents(activeOrg.id)
      .then(setEvents)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [activeOrg]);

  return (
    <div className="animate-fade-in-up">
      <PageHeader
        title="Events"
        subtitle={`${events.length} event${events.length !== 1 ? 's' : ''}`}
        actions={
          <Link href="/org/events/new" style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            padding: '10px 20px', borderRadius: borderRadius.md,
            backgroundColor: 'var(--color-primary)', color: '#fff',
            fontSize: '14px', fontWeight: 600, textDecoration: 'none',
          }}>
            <Plus size={16} /> Create Event
          </Link>
        }
      />

      {loading ? (
        <p style={{ color: 'var(--color-neutral-400)', padding: '40px', textAlign: 'center' }}>Loading...</p>
      ) : events.length === 0 ? (
        <div style={{
          padding: '40px', textAlign: 'center', color: 'var(--color-neutral-400)',
          backgroundColor: 'var(--color-white)', borderRadius: borderRadius.xl,
        }}>
          <Calendar size={32} style={{ marginBottom: '12px', opacity: 0.4 }} />
          <p style={{ fontSize: '16px', marginBottom: '8px' }}>No events yet</p>
          <p style={{ fontSize: '14px' }}>Create events to connect with job seekers in the RGV.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {events.map(evt => {
            const start = new Date(evt.startAt);
            const isPast = start < new Date();
            return (
              <div key={evt.id} style={{
                padding: '16px 20px', borderRadius: borderRadius.xl,
                backgroundColor: 'var(--color-white)', boxShadow: shadows.raised,
                opacity: isPast ? 0.6 : 1,
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 600 }}>{evt.title}</h3>
                    {evt.description && (
                      <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--color-neutral-600)' }}>
                        {evt.description.slice(0, 120)}{evt.description.length > 120 ? '...' : ''}
                      </p>
                    )}
                  </div>
                  {isPast && (
                    <span style={{
                      padding: '2px 10px', borderRadius: borderRadius.full, fontSize: '11px', fontWeight: 600,
                      backgroundColor: '#F3F4F6', color: '#5C6370',
                    }}>Past</span>
                  )}
                </div>
                <div style={{ display: 'flex', gap: '16px', fontSize: '13px', color: 'var(--color-neutral-600)' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Calendar size={13} /> {start.toLocaleDateString()} {start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  {evt.locationCity && (
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <MapPin size={13} /> {evt.locationName || evt.locationCity}
                    </span>
                  )}
                  {evt.rsvpCount != null && (
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Users size={13} /> {evt.rsvpCount} RSVPs
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
