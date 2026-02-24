'use client';

import React, { useState, useEffect } from 'react';
import Header from './Header';
import BottomNavigation from './BottomNavigation';
import SeekerWebShell from './SeekerWebShell';

interface SeekerLayoutProps {
  title?: string;
  showBack?: boolean;
  showAvatar?: boolean;
  children: React.ReactNode;
}

/**
 * Responsive layout wrapper for seeker pages.
 * - Desktop (>=768px): SeekerWebShell with top nav bar
 * - Mobile (<768px): Header + BottomNavigation (original mobile layout)
 */
export default function SeekerLayout({ title, showBack, showAvatar, children }: SeekerLayoutProps) {
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const check = () => setIsDesktop(window.innerWidth >= 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  if (isDesktop) {
    return <SeekerWebShell>{children}</SeekerWebShell>;
  }

  return (
    <>
      <Header title={title} showBack={showBack} showAvatar={showAvatar} />
      {children}
      <BottomNavigation />
    </>
  );
}
