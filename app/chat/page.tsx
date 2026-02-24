'use client';

import React, { useState, useRef, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Send } from 'lucide-react';
import Header from '@/components/layout/Header';
import { useAuth } from '@/lib/auth';
import { fetchConversation, fetchConversationMessages, sendMessage } from '@/lib/api';

export default function ChatPage() {
  return (
    <Suspense fallback={
      <>
        <Header title="Chat" showBack showAvatar={false} />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
          <div style={{ width: 32, height: 32, border: '3px solid var(--color-neutral-200)', borderTopColor: 'var(--color-primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        </div>
      </>
    }>
      <ChatInner />
    </Suspense>
  );
}

function ChatInner() {
  const searchParams = useSearchParams();
  let conversationId = searchParams.get('id') || '';
  if (!conversationId && typeof window !== 'undefined') {
    const match = window.location.search.match(/[?&]id=([^&]+)/);
    if (match) conversationId = match[1];
  }

  const { user } = useAuth();
  const [messages, setMessages] = useState<any[]>([]);
  const [otherName, setOtherName] = useState('Chat');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const loadMessages = async () => {
    if (!conversationId) return;
    try {
      const msgs = await fetchConversationMessages(conversationId);
      setMessages(msgs);
    } catch (e) {
      console.error('Failed to load messages:', e);
    }
  };

  useEffect(() => {
    if (!conversationId || !user) { setLoading(false); return; }
    (async () => {
      try {
        const conv = await fetchConversation(conversationId);
        const other = conv.participantAId === user.id ? conv.participantB : conv.participantA;
        setOtherName(`${other?.firstName || ''} ${other?.lastName || ''}`.trim() || 'Chat');
        await loadMessages();
      } catch (e) {
        console.error('Failed to load conversation:', e);
      } finally {
        setLoading(false);
      }
    })();
    pollRef.current = setInterval(loadMessages, 5000);
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, [conversationId, user?.id]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || sending || !conversationId) return;
    setSending(true);
    try {
      const msg = await sendMessage(conversationId, input.trim());
      setMessages(prev => [...prev, msg]);
      setInput('');
    } catch (e) {
      console.error('Failed to send:', e);
    } finally {
      setSending(false);
    }
  };

  if (!conversationId) {
    return (
      <>
        <Header title="Chat" showBack showAvatar={false} />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', padding: 24 }}>
          <p style={{ color: 'var(--color-neutral-600)' }}>No conversation selected.</p>
        </div>
      </>
    );
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
        <Header title="Chat" showBack showAvatar={false} />
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: 32, height: 32, border: '3px solid var(--color-neutral-200)', borderTopColor: 'var(--color-primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      <Header title={otherName} showBack showAvatar={false} />
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {messages.length === 0 && (
          <p style={{ textAlign: 'center', color: 'var(--color-neutral-400)', marginTop: '40px', fontSize: '14px' }}>
            No messages yet. Say hello!
          </p>
        )}
        {messages.map((msg) => {
          const isOwn = msg.senderId === user?.id;
          const time = msg.createdAt ? new Date(msg.createdAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : '';
          return (
            <div key={msg.id} style={{ display: 'flex', justifyContent: isOwn ? 'flex-end' : 'flex-start' }}>
              <div style={{
                maxWidth: '80%', padding: '12px', borderRadius: '16px',
                backgroundColor: isOwn ? 'var(--color-primary)' : 'var(--color-white)',
                color: isOwn ? '#fff' : 'var(--color-neutral-900)',
                borderBottomRightRadius: isOwn ? '4px' : '16px',
                borderBottomLeftRadius: isOwn ? '16px' : '4px',
              }}>
                <p style={{ margin: 0, fontSize: '14px', whiteSpace: 'pre-line' }}>{msg.text}</p>
                <p style={{ margin: '4px 0 0', fontSize: '12px', opacity: 0.7 }}>{time}</p>
              </div>
            </div>
          );
        })}
        <div ref={endRef} />
      </div>
      <div style={{
        padding: '16px', paddingBottom: 'max(16px, env(safe-area-inset-bottom, 0px))',
        borderTop: '1px solid var(--color-neutral-200)', backgroundColor: 'var(--color-white)',
        display: 'flex', gap: '8px',
      }}>
        <input type="text" value={input} onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Type a message..."
          style={{ flex: 1, padding: '12px 16px', borderRadius: '12px', border: '1px solid var(--color-neutral-200)', backgroundColor: 'transparent', outline: 'none', fontSize: '14px', fontFamily: 'inherit' }}
        />
        <button onClick={handleSend} disabled={sending} aria-label="Send message"
          style={{ padding: '12px', borderRadius: '12px', border: 'none', backgroundColor: 'var(--color-primary)', cursor: sending ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: sending ? 0.6 : 1 }}>
          <Send size={20} color="#fff" />
        </button>
      </div>
    </div>
  );
}
