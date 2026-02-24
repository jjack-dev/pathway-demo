'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import SeekerLayout from '@/components/layout/SeekerLayout';
import { fetchMessages } from '@/lib/api';
import { navigateToChat } from '@/lib/navigation';

export default function MessagesPage() {
  const router = useRouter();
  const [messages, setMessages] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    fetchMessages()
      .then(m => setMessages(m))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <SeekerLayout title="Inbox">
      <div style={{ padding: '16px', paddingBottom: '120px' }} className="animate-fade-in">
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}>
            <div style={{ width: 32, height: 32, border: '3px solid var(--color-neutral-200)', borderTopColor: 'var(--color-primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
          </div>
        ) : messages.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 16px', color: 'var(--color-neutral-400)' }}>
            <p style={{ fontSize: '16px', marginBottom: '8px' }}>No messages yet</p>
            <p style={{ fontSize: '14px' }}>When you message a recruiter from a job listing, your conversations will appear here.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {messages.map((message) => (
              <div
                key={message.id}
                onClick={() => navigateToChat(message.id)}
                style={{
                  display: 'flex', gap: '12px', padding: '16px',
                  borderRadius: '12px', cursor: 'pointer',
                  backgroundColor: 'var(--color-white)',
                }}
              >
                <div style={{
                  width: 48, height: 48, borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 14, fontWeight: 700, color: '#fff',
                  backgroundColor: 'var(--color-primary)',
                }}>
                  {message.sender?.split(' ').map((w: string) => w[0]).join('').slice(0, 2).toUpperCase()}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <p style={{ margin: 0, fontWeight: 600, fontSize: 14 }}>{message.sender}</p>
                    <p style={{ margin: 0, fontSize: 12, color: 'var(--color-neutral-400)' }}>{message.time}</p>
                  </div>
                  <p style={{
                    margin: '4px 0 0', fontSize: 14,
                    color: message.unread ? 'var(--color-neutral-900)' : 'var(--color-neutral-600)',
                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                  }}>
                    {message.lastMessage}
                  </p>
                </div>
                {message.unread && (
                  <div style={{
                    width: 8, height: 8, borderRadius: '50%',
                    backgroundColor: 'var(--color-primary)', flexShrink: 0, marginTop: 8,
                  }} />
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </SeekerLayout>
  );
}
