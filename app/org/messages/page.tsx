'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Send } from 'lucide-react';
import PageHeader from '@/components/shared/PageHeader';
import { borderRadius } from '@/lib/design-tokens';
import { fetchConversations, fetchConversation, fetchConversationMessages, sendMessage } from '@/lib/api';
import { useAuth } from '@/lib/auth';

export default function OrgMessagesPage() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [activeMessages, setActiveMessages] = useState<any[]>([]);
  const [otherName, setOtherName] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const activeConvRef = useRef<string | null>(null);

  useEffect(() => {
    console.log('[OrgMessages] Mount, fetching conversations');
    fetchConversations()
      .then(data => {
        console.log('[OrgMessages] Loaded conversations:', data.length);
        setConversations(data);
      })
      .catch(e => console.error('[OrgMessages] Failed to load conversations:', e))
      .finally(() => setLoading(false));
    return () => {
      console.log('[OrgMessages] Unmount');
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, []);

  const openConversation = useCallback(async (convId: string) => {
    console.log('[OrgMessages] Opening conversation:', convId);
    if (pollRef.current) { clearInterval(pollRef.current); pollRef.current = null; }
    activeConvRef.current = convId;
    setActiveConvId(convId);
    setChatLoading(true);
    setChatError(null);
    setActiveMessages([]);

    try {
      const conv = await fetchConversation(convId);
      // Check if user navigated away while loading
      if (activeConvRef.current !== convId) {
        console.log('[OrgMessages] Conversation changed during load, aborting');
        return;
      }
      const other = conv.participantAId === user?.id ? conv.participantB : conv.participantA;
      const name = `${other?.firstName || ''} ${other?.lastName || ''}`.trim() || 'User';
      console.log('[OrgMessages] Conversation loaded, other:', name);
      setOtherName(name);

      const msgs = await fetchConversationMessages(convId);
      if (activeConvRef.current !== convId) return;
      console.log('[OrgMessages] Messages loaded:', msgs.length);
      setActiveMessages(msgs);
      setChatLoading(false);

      pollRef.current = setInterval(async () => {
        if (activeConvRef.current !== convId) return;
        try {
          const fresh = await fetchConversationMessages(convId);
          if (activeConvRef.current === convId) setActiveMessages(fresh);
        } catch { /* silent poll failure */ }
      }, 5000);
    } catch (e: any) {
      console.error('[OrgMessages] Failed to load conversation:', e?.message || e);
      if (activeConvRef.current === convId) {
        setChatLoading(false);
        setChatError(e?.message || 'Failed to load conversation');
      }
    }
  }, [user?.id]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeMessages]);

  const handleSend = async () => {
    if (!input.trim() || sending || !activeConvId) return;
    setSending(true);
    try {
      const msg = await sendMessage(activeConvId, input.trim());
      setActiveMessages(prev => [...prev, msg]);
      setInput('');
      fetchConversations().then(setConversations).catch(() => {});
    } catch (e) {
      console.error('[OrgMessages] Failed to send:', e);
    } finally {
      setSending(false);
    }
  };

  return (
    <div>
      <PageHeader title="Messages" subtitle="Communicate with applicants and team members." />

      <div style={{ display: 'flex', gap: '16px', height: 'calc(100vh - 200px)', minHeight: '400px' }}>
        {/* Conversation List */}
        <div style={{
          width: '320px', flexShrink: 0, backgroundColor: 'var(--color-white)',
          borderRadius: borderRadius.xl, overflow: 'hidden', display: 'flex', flexDirection: 'column',
        }}>
          <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--color-neutral-100)', fontSize: '13px', fontWeight: 600, color: 'var(--color-neutral-600)' }}>
            Conversations ({conversations.length})
          </div>
          <div style={{ flex: 1, overflowY: 'auto' }}>
            {loading ? (
              <div style={{ padding: '40px', textAlign: 'center' }}>
                <div style={{ width: 24, height: 24, border: '2px solid var(--color-neutral-200)', borderTopColor: 'var(--color-primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto' }} />
              </div>
            ) : conversations.length === 0 ? (
              <div style={{ padding: '40px 16px', textAlign: 'center', color: 'var(--color-neutral-400)', fontSize: '14px' }}>
                No conversations yet
              </div>
            ) : conversations.map(conv => {
              const name = `${conv.otherParticipant?.firstName || ''} ${conv.otherParticipant?.lastName || ''}`.trim() || 'Unknown';
              const initials = name.split(' ').map((w: string) => w[0]).join('').slice(0, 2).toUpperCase();
              const isActive = activeConvId === conv.id;
              return (
                <div key={conv.id} onClick={() => openConversation(conv.id)} style={{
                  display: 'flex', gap: '10px', padding: '12px 16px', cursor: 'pointer',
                  backgroundColor: isActive ? 'rgba(20,163,168,0.08)' : 'transparent',
                  borderLeft: isActive ? '3px solid var(--color-primary)' : '3px solid transparent',
                }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 12, fontWeight: 700, color: '#fff', backgroundColor: 'var(--color-primary)',
                  }}>{initials}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ margin: 0, fontSize: '13px', fontWeight: conv.unread ? 700 : 500 }}>{name}</p>
                    <p style={{ margin: '2px 0 0', fontSize: '12px', color: 'var(--color-neutral-400)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {conv.lastMessageIsOwn ? 'You: ' : ''}{conv.lastMessage || 'No messages'}
                    </p>
                  </div>
                  {conv.unread && <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: 'var(--color-primary)', flexShrink: 0, marginTop: 6 }} />}
                </div>
              );
            })}
          </div>
        </div>

        {/* Chat Panel */}
        <div style={{
          flex: 1, backgroundColor: 'var(--color-white)', borderRadius: borderRadius.xl,
          display: 'flex', flexDirection: 'column', overflow: 'hidden',
        }}>
          {!activeConvId ? (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-neutral-400)', fontSize: '14px' }}>
              Select a conversation to start messaging
            </div>
          ) : chatLoading ? (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ width: 28, height: 28, border: '2px solid var(--color-neutral-200)', borderTopColor: 'var(--color-primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
            </div>
          ) : chatError ? (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-error, #ef4444)', fontSize: '14px', padding: '24px', textAlign: 'center' }}>
              {chatError}
            </div>
          ) : (
            <>
              <div style={{ padding: '12px 20px', borderBottom: '1px solid var(--color-neutral-100)', fontWeight: 600, fontSize: '15px' }}>
                {otherName}
              </div>
              <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {activeMessages.length === 0 && (
                  <p style={{ textAlign: 'center', color: 'var(--color-neutral-400)', marginTop: '40px', fontSize: '14px' }}>No messages yet. Say hello!</p>
                )}
                {activeMessages.map(msg => {
                  const isOwn = msg.senderId === user?.id;
                  const time = msg.createdAt ? new Date(msg.createdAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : '';
                  return (
                    <div key={msg.id} style={{ display: 'flex', justifyContent: isOwn ? 'flex-end' : 'flex-start' }}>
                      <div style={{
                        maxWidth: '70%', padding: '10px 14px', borderRadius: '14px',
                        backgroundColor: isOwn ? 'var(--color-primary)' : 'var(--color-neutral-50)',
                        color: isOwn ? '#fff' : 'var(--color-neutral-900)',
                        borderBottomRightRadius: isOwn ? '4px' : '14px',
                        borderBottomLeftRadius: isOwn ? '14px' : '4px',
                      }}>
                        <p style={{ margin: 0, fontSize: '14px', whiteSpace: 'pre-line' }}>{msg.text}</p>
                        <p style={{ margin: '3px 0 0', fontSize: '11px', opacity: 0.6 }}>{time}</p>
                      </div>
                    </div>
                  );
                })}
                <div ref={endRef} />
              </div>
              <div style={{ padding: '12px 16px', borderTop: '1px solid var(--color-neutral-100)', display: 'flex', gap: '8px' }}>
                <input type="text" value={input} onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSend()}
                  placeholder="Type a message..."
                  style={{ flex: 1, padding: '10px 14px', borderRadius: '10px', border: '1px solid var(--color-neutral-200)', backgroundColor: 'transparent', outline: 'none', fontSize: '14px', fontFamily: 'inherit' }}
                />
                <button onClick={handleSend} disabled={sending} aria-label="Send message"
                  style={{ padding: '10px', borderRadius: '10px', border: 'none', backgroundColor: 'var(--color-primary)', cursor: sending ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: sending ? 0.6 : 1 }}>
                  <Send size={18} color="#fff" />
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
