'use client';

import React from 'react';
import Link from 'next/link';
import { Target, Briefcase, Users, BarChart3, Calendar, ArrowRight, Shield, Zap, Globe } from 'lucide-react';

const NAV_LINKS = [
  { label: 'Features', href: '#features' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Pricing', href: '#pricing' },
];

function Header() {
  return (
    <header style={{
      position: 'sticky', top: 0, zIndex: 50,
      backgroundColor: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(12px)',
      borderBottom: '1px solid #E8EAED',
    }}>
      <div style={{
        maxWidth: '1200px', margin: '0 auto', padding: '0 24px',
        height: '64px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Target size={24} color="#0D7377" />
          <span style={{ fontSize: '18px', fontWeight: 700, color: '#1A1D21', fontFamily: 'var(--font-plus-jakarta), serif' }}>
            RGV Pathways
          </span>
          <span style={{
            fontSize: '11px', fontWeight: 600, padding: '2px 8px', borderRadius: '20px',
            backgroundColor: '#E6F4F4', color: '#0D7377',
          }}>for Employers</span>
        </div>
        <nav style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
          {NAV_LINKS.map(link => (
            <a key={link.href} href={link.href} style={{
              fontSize: '14px', fontWeight: 500, color: '#5C6370', textDecoration: 'none',
            }}>{link.label}</a>
          ))}
          <Link href="/login?portal=employer" style={{
            fontSize: '14px', fontWeight: 500, color: '#0D7377', textDecoration: 'none',
          }}>Sign In</Link>
          <Link href="/login?portal=employer" style={{
            padding: '8px 20px', borderRadius: '8px',
            backgroundColor: '#0D7377', color: '#fff',
            fontSize: '14px', fontWeight: 600, textDecoration: 'none',
          }}>Get Started</Link>
        </nav>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section style={{
      padding: '80px 24px 60px', textAlign: 'center',
      background: 'linear-gradient(180deg, #F0FDFA 0%, #FFFFFF 100%)',
    }}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <h1 style={{
          fontSize: '48px', fontWeight: 800, color: '#1A1D21', lineHeight: 1.15,
          marginBottom: '20px', fontFamily: 'var(--font-plus-jakarta), serif',
        }}>
          Hire top talent in the <span style={{ color: '#0D7377' }}>Rio Grande Valley</span>
        </h1>
        <p style={{
          fontSize: '18px', color: '#5C6370', lineHeight: 1.6, marginBottom: '36px',
          maxWidth: '600px', margin: '0 auto 36px',
        }}>
          Post jobs, manage applicants, host events, and connect with skilled candidates — all from one platform built for RGV employers.
        </p>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
          <Link href="/login?portal=employer" style={{
            padding: '14px 32px', borderRadius: '10px',
            backgroundColor: '#0D7377', color: '#fff',
            fontSize: '16px', fontWeight: 600, textDecoration: 'none',
            display: 'flex', alignItems: 'center', gap: '8px',
          }}>
            Start Hiring <ArrowRight size={18} />
          </Link>
          <a href="#features" style={{
            padding: '14px 32px', borderRadius: '10px',
            border: '1.5px solid #E8EAED', backgroundColor: '#fff', color: '#1A1D21',
            fontSize: '16px', fontWeight: 600, textDecoration: 'none',
          }}>
            Learn More
          </a>
        </div>
      </div>
    </section>
  );
}

const FEATURES = [
  {
    icon: Briefcase, title: 'Job Posting Management',
    desc: 'Create, edit, and manage job postings with status tracking. Publish instantly or save as drafts.',
  },
  {
    icon: Users, title: 'Applicant Tracking',
    desc: 'Review applications, update statuses, and move candidates through your hiring pipeline.',
  },
  {
    icon: Calendar, title: 'Event Management',
    desc: 'Host career fairs, workshops, and networking events. Track RSVPs and engagement.',
  },
  {
    icon: BarChart3, title: 'Analytics Dashboard',
    desc: 'Track posting performance, applicant metrics, and hiring trends at a glance.',
  },
  {
    icon: Shield, title: 'Team Management',
    desc: 'Invite team members with role-based access. Owners, admins, recruiters, and more.',
  },
  {
    icon: Globe, title: 'RGV-Focused Network',
    desc: 'Reach job seekers across the Rio Grande Valley who are actively building their careers.',
  },
];

function Features() {
  return (
    <section id="features" style={{ padding: '80px 24px', backgroundColor: '#fff' }}>
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
        <h2 style={{
          fontSize: '32px', fontWeight: 700, color: '#1A1D21', textAlign: 'center',
          marginBottom: '12px', fontFamily: 'var(--font-plus-jakarta), serif',
        }}>Everything you need to hire</h2>
        <p style={{
          fontSize: '16px', color: '#5C6370', textAlign: 'center', marginBottom: '48px',
        }}>Tools designed for RGV employers to find and connect with the right candidates.</p>
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '24px',
        }}>
          {FEATURES.map(f => (
            <div key={f.title} style={{
              padding: '28px', borderRadius: '16px',
              border: '1px solid #F0F2F5', backgroundColor: '#FAFBFC',
            }}>
              <div style={{
                width: '44px', height: '44px', borderRadius: '12px',
                backgroundColor: '#E6F4F4', display: 'flex', alignItems: 'center', justifyContent: 'center',
                marginBottom: '16px',
              }}>
                <f.icon size={22} color="#0D7377" />
              </div>
              <h3 style={{ fontSize: '17px', fontWeight: 600, color: '#1A1D21', marginBottom: '8px' }}>{f.title}</h3>
              <p style={{ fontSize: '14px', color: '#5C6370', lineHeight: 1.6 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const STEPS = [
  { num: '1', title: 'Create your account', desc: 'Sign up with your work email. Set up your organization profile in minutes.' },
  { num: '2', title: 'Post your first job', desc: 'Use our guided form to create compelling job postings that attract RGV talent.' },
  { num: '3', title: 'Review & hire', desc: 'Manage applicants, schedule interviews, and make offers — all in one place.' },
];

function HowItWorks() {
  return (
    <section id="how-it-works" style={{ padding: '80px 24px', backgroundColor: '#F8FAFB' }}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <h2 style={{
          fontSize: '32px', fontWeight: 700, color: '#1A1D21', textAlign: 'center',
          marginBottom: '48px', fontFamily: 'var(--font-plus-jakarta), serif',
        }}>How it works</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          {STEPS.map(s => (
            <div key={s.num} style={{ display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
              <div style={{
                width: '44px', height: '44px', borderRadius: '50%', flexShrink: 0,
                backgroundColor: '#0D7377', color: '#fff',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '18px', fontWeight: 700,
              }}>{s.num}</div>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: 600, color: '#1A1D21', marginBottom: '6px' }}>{s.title}</h3>
                <p style={{ fontSize: '15px', color: '#5C6370', lineHeight: 1.6 }}>{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Pricing() {
  return (
    <section id="pricing" style={{ padding: '80px 24px', backgroundColor: '#fff' }}>
      <div style={{ maxWidth: '500px', margin: '0 auto', textAlign: 'center' }}>
        <h2 style={{
          fontSize: '32px', fontWeight: 700, color: '#1A1D21',
          marginBottom: '12px', fontFamily: 'var(--font-plus-jakarta), serif',
        }}>Free for RGV employers</h2>
        <p style={{ fontSize: '16px', color: '#5C6370', lineHeight: 1.6, marginBottom: '32px' }}>
          RGV Pathways is a community-driven platform. Post jobs, manage applicants, and host events at no cost.
        </p>
        <div style={{
          padding: '32px', borderRadius: '16px', border: '2px solid #0D7377',
          backgroundColor: '#F0FDFA',
        }}>
          <div style={{ fontSize: '40px', fontWeight: 800, color: '#0D7377', marginBottom: '8px' }}>$0</div>
          <p style={{ fontSize: '14px', color: '#5C6370', marginBottom: '20px' }}>per month, forever</p>
          <div style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '24px' }}>
            {['Unlimited job postings', 'Applicant tracking', 'Event management', 'Team collaboration', 'Analytics dashboard'].map(f => (
              <div key={f} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#1A1D21' }}>
                <Zap size={14} color="#0D7377" /> {f}
              </div>
            ))}
          </div>
          <Link href="/login?portal=employer" style={{
            display: 'block', padding: '14px 24px', borderRadius: '10px',
            backgroundColor: '#0D7377', color: '#fff',
            fontSize: '16px', fontWeight: 600, textDecoration: 'none',
          }}>Get Started Free</Link>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer style={{
      padding: '40px 24px', backgroundColor: '#1A1D21', color: '#98A0AD',
    }}>
      <div style={{
        maxWidth: '1200px', margin: '0 auto',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        flexWrap: 'wrap', gap: '16px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Target size={20} color="#14A3A8" />
          <span style={{ fontSize: '15px', fontWeight: 600, color: '#fff' }}>RGV Pathways</span>
        </div>
        <p style={{ fontSize: '13px' }}>© 2026 RGV Pathways. Built for the Rio Grande Valley.</p>
      </div>
    </footer>
  );
}

export default function OrgLandingPage() {
  return (
    <div data-portal="employer" style={{ minHeight: '100vh', backgroundColor: '#fff' }}>
      <Header />
      <Hero />
      <Features />
      <HowItWorks />
      <Pricing />
      <Footer />
    </div>
  );
}
