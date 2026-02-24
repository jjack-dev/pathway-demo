'use client';

import React from 'react';
import { HelpCircle, Mail, MessageCircle } from 'lucide-react';
import Header from '@/components/layout/Header';

export default function HelpPage() {
  return (
    <>
      <Header title="Help Center" showBack />
      <div style={{ padding: '16px' }} className="animate-fade-in">
        <div style={{ textAlign: 'center', padding: '32px 16px 24px' }}>
          <HelpCircle size={48} color="var(--color-primary)" style={{ marginBottom: '12px' }} />
          <h2 style={{ margin: '0 0 8px', fontSize: '20px', fontWeight: 700 }}>How can we help?</h2>
          <p style={{ margin: 0, fontSize: '14px', color: 'var(--color-neutral-600)' }}>
            Find answers to common questions or reach out to our team.
          </p>
        </div>
        {[
          { icon: <MessageCircle size={20} />, title: 'FAQ', desc: 'Browse frequently asked questions' },
          { icon: <Mail size={20} />, title: 'Contact Support', desc: 'Get help from our team' },
        ].map((item, i) => (
          <button key={i} style={{
            display: 'flex', alignItems: 'center', gap: '14px', width: '100%',
            padding: '16px', backgroundColor: 'var(--color-white)', borderRadius: '12px',
            border: '1px solid var(--color-neutral-200)', marginBottom: '8px',
            cursor: 'pointer', textAlign: 'left',
          }}>
            <span style={{ color: 'var(--color-primary)', display: 'flex' }}>{item.icon}</span>
            <div>
              <p style={{ margin: 0, fontWeight: 600, fontSize: '15px' }}>{item.title}</p>
              <p style={{ margin: '2px 0 0', fontSize: '13px', color: 'var(--color-neutral-600)' }}>{item.desc}</p>
            </div>
          </button>
        ))}
      </div>
    </>
  );
}
