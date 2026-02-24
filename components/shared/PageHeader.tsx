'use client';

import React from 'react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

const PageHeader: React.FC<PageHeaderProps> = ({ title, subtitle, actions }) => (
  <div style={{
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '24px',
  }}>
    <div>
      <h1 style={{ margin: 0, fontSize: '24px', fontWeight: 700, color: 'var(--color-neutral-900)' }}>
        {title}
      </h1>
      {subtitle && (
        <p style={{ margin: '4px 0 0', fontSize: '14px', color: 'var(--color-neutral-600)' }}>
          {subtitle}
        </p>
      )}
    </div>
    {actions && <div style={{ display: 'flex', gap: '8px' }}>{actions}</div>}
  </div>
);

export default PageHeader;
