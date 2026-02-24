'use client';

import React, { useState, useEffect } from 'react';
import { FileText } from 'lucide-react';
import SeekerLayout from '@/components/layout/SeekerLayout';
import { useAuth } from '@/lib/auth';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

const statusColors: Record<string, string> = {
  submitted: 'var(--color-primary)',
  reviewed: '#E6A23C',
  interview: '#8B5CF6',
  offered: '#22C55E',
  rejected: '#DC3545',
  withdrawn: 'var(--color-neutral-500)',
};

export default function ApplicationsPage() {
  const { user } = useAuth();
  const [apps, setApps] = useState<any[]>([]);

  useEffect(() => {
    if (!user?.id) return;
    fetch(`${API_BASE}/api/applications/profile/${user.id}`, { credentials: 'include' })
      .then(r => r.ok ? r.json() : [])
      .then(setApps)
      .catch(() => {});
  }, [user?.id]);

  return (
    <SeekerLayout title="Applications" showBack>
      <div style={{ padding: '16px', paddingBottom: '120px' }} className="animate-fade-in">
        {apps.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 16px', color: 'var(--color-neutral-500)' }}>
            <FileText size={48} style={{ marginBottom: '12px', opacity: 0.4 }} />
            <p style={{ margin: '0 0 4px', fontSize: '16px', fontWeight: 600 }}>No applications yet</p>
            <p style={{ margin: 0, fontSize: '14px' }}>Your job applications will appear here.</p>
          </div>
        ) : (
          apps.map(app => (
            <div key={app.id} style={{
              padding: '14px 16px', backgroundColor: 'var(--color-white)',
              borderRadius: '12px', marginBottom: '8px',
              border: '1px solid var(--color-neutral-200)',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <p style={{ margin: 0, fontWeight: 600, fontSize: '15px' }}>{app.job?.title || 'Job'}</p>
                  <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--color-neutral-600)' }}>
                    {app.job?.organization?.name || ''}
                  </p>
                </div>
                <span style={{
                  padding: '4px 10px', borderRadius: '9999px', fontSize: '12px', fontWeight: 600,
                  color: '#fff', backgroundColor: statusColors[app.status] || 'var(--color-neutral-500)',
                  textTransform: 'capitalize',
                }}>
                  {app.status}
                </span>
              </div>
              <p style={{ margin: '6px 0 0', fontSize: '12px', color: 'var(--color-neutral-500)' }}>
                Applied {new Date(app.appliedAt).toLocaleDateString()}
              </p>
            </div>
          ))
        )}
      </div>
    </SeekerLayout>
  );
}
