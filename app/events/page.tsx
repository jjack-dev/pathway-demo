'use client';

import React, { useState } from 'react';
import { MapPin, Users, ExternalLink, Navigation } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import SeekerLayout from '@/components/layout/SeekerLayout';
import { borderRadius, shadows } from '@/lib/design-tokens';
import { fetchEvents } from '@/lib/api';

export default function EventsPage() {
  const [events, setEvents] = useState<any[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<typeof events[0] | null>(null);

  React.useEffect(() => {
    fetchEvents().then(setEvents).catch(console.error);
  }, []);

  return (
    <SeekerLayout title="Events">
      <div style={{ padding: '16px', paddingBottom: '120px' }} className="animate-fade-in">

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {events.map((event) => (
            <div key={event.id} style={{
              backgroundColor: 'var(--color-white)',
              borderRadius: borderRadius.lg,
              padding: '16px',
              boxShadow: shadows.raised,
            }}>
              <div style={{ display: 'flex', gap: '16px' }}>
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '8px 16px',
                  borderRadius: borderRadius.lg,
                  backgroundColor: 'var(--color-primary)',
                  minWidth: '60px',
                }}>
                  <span style={{ color: 'rgba(255,255,255,0.8)', fontSize: '12px' }}>{event.date.split(' ')[0]}</span>
                  <span style={{ color: '#fff', fontSize: '24px', fontWeight: 700 }}>{event.date.split(' ')[1]}</span>
                </div>
                <div style={{ flex: 1 }}>
                  <h3 style={{ margin: '0 0 4px', fontSize: '16px', fontWeight: 600 }}>{event.title}</h3>
                  <p style={{ margin: '0 0 4px', fontSize: '14px', color: 'var(--color-neutral-600)' }}>
                    {event.location.split(',')[0]}
                  </p>
                  <p style={{ margin: '0 0 4px', fontSize: '12px', color: 'var(--color-neutral-400, #9CA3AF)' }}>
                    {event.time}
                  </p>
                  <p style={{ margin: 0, fontSize: '12px', color: 'var(--color-neutral-600)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Users size={12} /> {event.attending} attending
                  </p>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                <button
                  onClick={() => setSelectedEvent(event)}
                  style={{
                    flex: 1,
                    padding: '8px',
                    borderRadius: borderRadius.md,
                    border: '1px solid var(--color-neutral-200)',
                    backgroundColor: 'transparent',
                    color: 'var(--color-neutral-600)',
                    fontSize: '14px',
                    fontWeight: 500,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '4px',
                  }}
                >
                  <MapPin size={16} /> View Location
                </button>
                <button style={{
                  flex: 1,
                  padding: '8px',
                  borderRadius: borderRadius.md,
                  border: 'none',
                  backgroundColor: 'var(--color-primary)',
                  color: '#fff',
                  fontSize: '14px',
                  fontWeight: 500,
                  cursor: 'pointer',
                }}>
                  RSVP
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Location Modal */}
      <AnimatePresence>
        {selectedEvent && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedEvent(null)}
              style={{
                position: 'fixed',
                inset: 0,
                zIndex: 50,
                backgroundColor: 'rgba(0,0,0,0.5)',
              }}
            />
            <motion.div
              initial={{ opacity: 0, y: 100 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 100 }}
              style={{
                position: 'fixed',
                left: '16px',
                right: '16px',
                bottom: '16px',
                zIndex: 50,
                backgroundColor: '#fff',
                borderRadius: '16px',
                overflow: 'hidden',
                maxWidth: '430px',
                margin: '0 auto',
              }}
            >
              {/* Map placeholder */}
              <div style={{
                height: '192px',
                position: 'relative',
                background: `linear-gradient(135deg, rgba(13,115,119,0.12) 0%, rgba(13,115,119,0.25) 100%)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                <div style={{ textAlign: 'center' }}>
                  <Navigation size={48} color="var(--color-primary)" style={{ margin: '0 auto 8px' }} />
                  <p style={{ fontSize: '14px', fontWeight: 500, color: 'var(--color-primary)', margin: 0 }}>
                    {selectedEvent.lat.toFixed(4)}, {selectedEvent.lng.toFixed(4)}
                  </p>
                </div>
              </div>

              <div style={{ padding: '16px' }}>
                <h3 style={{ margin: '0 0 4px', fontSize: '18px', fontWeight: 700 }}>{selectedEvent.title}</h3>
                <p style={{ margin: '0 0 8px', fontSize: '14px', color: 'var(--color-neutral-600)' }}>
                  {selectedEvent.location}
                </p>
                <p style={{ margin: '0 0 12px', fontSize: '12px', color: 'var(--color-neutral-400, #9CA3AF)' }}>
                  {selectedEvent.address}
                </p>
                <p style={{ margin: '0 0 16px', fontSize: '14px', color: 'var(--color-neutral-600)' }}>
                  {selectedEvent.description}
                </p>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    onClick={() => setSelectedEvent(null)}
                    style={{
                      flex: 1,
                      padding: '12px',
                      borderRadius: borderRadius.lg,
                      border: '1px solid var(--color-neutral-200)',
                      backgroundColor: 'transparent',
                      color: 'var(--color-neutral-600)',
                      fontWeight: 500,
                      cursor: 'pointer',
                    }}
                  >
                    Close
                  </button>
                  <button style={{
                    flex: 1,
                    padding: '12px',
                    borderRadius: borderRadius.lg,
                    border: 'none',
                    backgroundColor: 'var(--color-primary)',
                    color: '#fff',
                    fontWeight: 500,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                  }}>
                    <ExternalLink size={16} /> Get Directions
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

    </SeekerLayout>
  );
}
