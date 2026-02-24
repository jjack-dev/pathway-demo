import type { Metadata, Viewport } from 'next';
import { Suspense } from 'react';
import { Inter, Plus_Jakarta_Sans } from 'next/font/google';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import AuthWrapper from '@/components/providers/AuthWrapper';
import DebugConsole from '@/components/DebugConsole';
import { cssVariables, keyframes } from '@/lib/design-tokens';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'RGV Pathways - Your Career Starts Here',
  description: 'Discover jobs, training, and connections in the Rio Grande Valley. Build your career pathway with personalized recommendations.',
  keywords: ['jobs', 'careers', 'RGV', 'Rio Grande Valley', 'training', 'employment', 'skills'],
  authors: [{ name: 'RGV Pathways' }],
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'RGV Pathways',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FFFFFF' },
    { media: '(prefers-color-scheme: dark)', color: '#242830' },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${plusJakarta.variable}`} suppressHydrationWarning>
      <head>
        <style dangerouslySetInnerHTML={{ __html: cssVariables }} />
        <style dangerouslySetInnerHTML={{ __html: Object.values(keyframes).join('\n') }} />
      </head>
      <body>
        <ThemeProvider>
          <AuthWrapper>
            <Suspense>
              <main className="app-container">
                {children}
              </main>
            </Suspense>
            <DebugConsole />
          </AuthWrapper>
        </ThemeProvider>
      </body>
    </html>
  );
}
