'use client';

import React from 'react';
import { borderRadius, shadows } from '@/lib/design-tokens';

interface StatsCardProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  change?: string;
  color?: string;
}

const StatsCard: React.FC<StatsCardProps> = ({ icon, label, value, change, color = 'var(--color-primary)' }) => (
  <div style={{
    padding: '20px',
    borderRadius: borderRadius.xl,
    backgroundColor: 'var(--color-white)',
    boxShadow: shadows.raised,
    flex: '1 1 200px',
  }}>
    <div style={{
      width: '40px', height: '40px', borderRadius: borderRadius.lg,
      backgroundColor: `${color}15`, display: 'flex',
      alignItems: 'center', justifyContent: 'center',
      marginBottom: '12px', color,
    }}>
      {icon}
    </div>
    <p style={{ margin: 0, fontSize: '13px', color: 'var(--color-neutral-600)', marginBottom: '4px' }}>
      {label}
    </p>
    <p style={{ margin: 0, fontSize: '28px', fontWeight: 700, color: 'var(--color-neutral-900)' }}>
      {value}
    </p>
    {change && (
      <p style={{ margin: '4px 0 0', fontSize: '12px', color: 'var(--color-success)' }}>
        {change}
      </p>
    )}
  </div>
);

export default StatsCard;
