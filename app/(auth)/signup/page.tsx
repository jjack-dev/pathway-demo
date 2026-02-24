'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

/**
 * Signup is handled by the unified OTP flow on /login.
 * This page redirects there to avoid dead links.
 */
export default function SignupPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/login');
  }, [router]);

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(180deg, #14A3A8 0%, #B2DFDB 30%, #FFFFFF 60%)',
    }}>
      <p style={{ color: '#5C6370', fontSize: '14px' }}>Redirecting...</p>
    </div>
  );
}
