'use client';

import React, { useState, useEffect } from 'react';
import { Bookmark } from 'lucide-react';
import SeekerLayout from '@/components/layout/SeekerLayout';
import { useAuth } from '@/lib/auth';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export default function SavedPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    if (!user?.id) return;
    fetch(`${API_BASE}/api/saved/${user.id}`, { credentials: 'include' })
      .then(r => r.ok ? r.json() : [])
      .then(setItems)
      .catch(() => {});
  }, [user?.id]);

  return (
    <SeekerLayout title="Saved" showBack>
      <div style={{ padding: '16px', paddingBottom: '120px' }} className="animate-fade-in">
        {items.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 16px', color: 'var(--color-neutral-500)' }}>
            <Bookmark size={48} style={{ marginBottom: '12px', opacity: 0.4 }} />
            <p style={{ margin: '0 0 4px', fontSize: '16px', fontWeight: 600 }}>No saved items</p>
            <p style={{ margin: 0, fontSize: '14px' }}>Jobs, events, and training you save will appear here.</p>
          </div>
        ) : (
          items.map(item => (
            <div key={item.id} style={{
              padding: '14px 16px', backgroundColor: 'var(--color-white)',
              borderRadius: '12px', marginBottom: '8px',
              border: '1px solid var(--color-neutral-200)',
            }}>
              <p style={{ margin: 0, fontWeight: 600, fontSize: '14px' }}>{item.itemType}</p>
              <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--color-neutral-600)' }}>
                Saved {new Date(item.createdAt).toLocaleDateString()}
              </p>
            </div>
          ))
        )}
      </div>
    </SeekerLayout>
  );
}
