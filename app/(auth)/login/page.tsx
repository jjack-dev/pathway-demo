'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { borderRadius } from '@/lib/design-tokens';
import { Target, Copy, Check, Phone, Mail, Briefcase, GraduationCap, ArrowLeft } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { PORTAL_ROUTES } from '@/components/providers/AuthGuard';
import { isNativeApp } from '@/lib/platform';

type AuthMethod = 'email' | 'phone';
type Step = 'choose' | 'contact' | 'otp';
type PortalContext = 'seeker' | 'employer' | 'trainer' | null;

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { sendOtp, verifyOtp, user } = useAuth();

  const portalParam = searchParams.get('portal') as PortalContext;
  const native = isNativeApp();
  const [portalCtx, setPortalCtx] = useState<PortalContext>(native ? 'seeker' : portalParam);
  const [isDesktop, setIsDesktop] = useState(false);

  const [step, setStep] = useState<Step>('choose');
  const [method, setMethod] = useState<AuthMethod>('email');
  const [contact, setContact] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [devCode, setDevCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [showNameFields, setShowNameFields] = useState(false);

  useEffect(() => {
    setIsDesktop(window.innerWidth >= 768);
    const handler = () => setIsDesktop(window.innerWidth >= 768);
    window.addEventListener('resize', handler);
    return () => window.removeEventListener('resize', handler);
  }, []);

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      router.replace(PORTAL_ROUTES[user.role] || '/dashboard');
    }
  }, [user, router]);

  const roleForSignup = portalCtx === 'employer' ? 'employer' : portalCtx === 'trainer' ? 'training_provider' : undefined;

  const handleSendOtp = async () => {
    if (!contact.trim()) return;
    setLoading(true);
    setError('');
    const payload = method === 'email'
      ? { email: contact.trim(), firstName: firstName || undefined, lastName: lastName || undefined, role: roleForSignup }
      : { phone: contact.trim(), firstName: firstName || undefined, lastName: lastName || undefined, role: roleForSignup };
    const result = await sendOtp(payload);
    setLoading(false);
    if (result.error) { setError(result.error); return; }
    setDevCode(result.devCode || '');
    setStep('otp');
  };

  const handleVerifyOtp = async () => {
    if (!otpCode.trim()) return;
    setLoading(true);
    setError('');
    const payload = method === 'email'
      ? { email: contact.trim(), code: otpCode.trim() }
      : { phone: contact.trim(), code: otpCode.trim() };
    const result = await verifyOtp(payload);
    setLoading(false);
    if (result.error) { setError(result.error); return; }
    // AuthGuard handles redirect
  };

  const handleResend = async () => { setOtpCode(''); setError(''); await handleSendOtp(); };

  const copyCode = () => {
    navigator.clipboard?.writeText(devCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const resetFlow = () => {
    setStep('choose'); setContact(''); setOtpCode(''); setDevCode('');
    setError(''); setFirstName(''); setLastName(''); setShowNameFields(false);
  };

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '14px 16px', borderRadius: borderRadius.md,
    border: '2px solid #E8EAED', fontSize: '16px', outline: 'none',
    backgroundColor: '#FFFFFF', boxSizing: 'border-box',
  };

  const primaryBtn = (enabled: boolean): React.CSSProperties => ({
    width: '100%', padding: '16px 24px', borderRadius: borderRadius.full,
    border: 'none', backgroundColor: enabled ? '#1A1D21' : '#B6BBC4',
    color: '#FFFFFF', fontSize: '16px', fontWeight: 600,
    cursor: enabled ? 'pointer' : 'not-allowed', marginBottom: '12px',
  });

  const showDesktopLayout = isDesktop && (portalCtx === 'employer' || portalCtx === 'trainer');
  const showDesktopSeekerLayout = isDesktop && portalCtx === 'seeker';

  // ── Portal selector (shown when no portal context, hidden on native app) ──
  const portalSelector = !native && !portalCtx && step === 'choose' && (
    <div className="animate-fade-in-up" style={{ marginBottom: '24px' }}>
      <p style={{ fontSize: '14px', color: '#5C6370', textAlign: 'center', marginBottom: '16px' }}>
        I am a...
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {[
          { ctx: 'seeker' as PortalContext, icon: Target, label: 'User', desc: 'Find jobs and training' },
          { ctx: 'employer' as PortalContext, icon: Briefcase, label: 'Employer', desc: 'Post jobs and hire talent' },
          { ctx: 'trainer' as PortalContext, icon: GraduationCap, label: 'Training Provider', desc: 'Manage training programs' },
        ].map(({ ctx, icon: Icon, label, desc }) => (
          <button key={ctx} onClick={() => setPortalCtx(ctx)} style={{
            display: 'flex', alignItems: 'center', gap: '14px',
            padding: '16px 20px', borderRadius: borderRadius.lg,
            border: '1.5px solid #E8EAED', backgroundColor: '#fff',
            cursor: 'pointer', textAlign: 'left', width: '100%',
          }} className="touch-feedback">
            <div style={{
              width: '40px', height: '40px', borderRadius: '10px',
              backgroundColor: '#E6F4F4', display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0,
            }}>
              <Icon size={20} color="#0D7377" />
            </div>
            <div>
              <div style={{ fontSize: '15px', fontWeight: 600, color: '#1A1D21' }}>{label}</div>
              <div style={{ fontSize: '13px', color: '#5C6370' }}>{desc}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );

  // ── Login form content ──
  const formContent = (
    <>
      {error && (
        <div style={{
          padding: '12px 16px', borderRadius: borderRadius.md,
          backgroundColor: 'rgba(220, 38, 38, 0.1)', color: '#DC2626',
          fontSize: '14px', marginBottom: '16px', textAlign: 'center',
        }}>{error}</div>
      )}

      {/* OTP step */}
      {step === 'otp' && (
        <div className="animate-fade-in-up">
          {devCode && (
            <div style={{
              padding: '16px', borderRadius: borderRadius.lg, marginBottom: '20px',
              backgroundColor: 'rgba(13, 115, 119, 0.08)', border: '2px dashed var(--color-primary)',
              textAlign: 'center',
            }}>
              <p style={{ fontSize: '11px', color: 'var(--color-primary)', fontWeight: 600, marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Dev Mode — Your verification code
              </p>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px' }}>
                <span style={{ fontSize: '36px', fontWeight: 800, letterSpacing: '8px', color: 'var(--color-primary)', fontFamily: 'monospace' }}>
                  {devCode}
                </span>
                <button onClick={copyCode} style={{
                  background: 'none', border: '1px solid var(--color-primary)',
                  borderRadius: borderRadius.md, padding: '6px 10px', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: '4px',
                  color: 'var(--color-primary)', fontSize: '12px', fontWeight: 500,
                }}>
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>
          )}
          <input type="text" inputMode="numeric" maxLength={6} value={otpCode}
            onChange={e => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            onKeyDown={e => e.key === 'Enter' && otpCode.length === 6 && handleVerifyOtp()}
            placeholder="000000" autoFocus
            style={{ ...inputStyle, textAlign: 'center', fontSize: '28px', fontWeight: 700, letterSpacing: '12px', marginBottom: '16px', fontFamily: 'monospace' }}
          />
          <button onClick={handleVerifyOtp} disabled={otpCode.length !== 6 || loading} style={primaryBtn(otpCode.length === 6 && !loading)}>
            {loading ? 'Verifying...' : 'Verify & Continue'}
          </button>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <button onClick={handleResend} style={{ background: 'none', border: 'none', color: 'var(--color-primary)', fontSize: '14px', fontWeight: 500, cursor: 'pointer' }}>Resend code</button>
            <button onClick={resetFlow} style={{ background: 'none', border: 'none', color: '#5C6370', fontSize: '14px', fontWeight: 500, cursor: 'pointer' }}>Start over</button>
          </div>
        </div>
      )}

      {/* Contact step */}
      {step === 'contact' && (
        <div className="animate-fade-in-up">
          {showNameFields && (
            <div style={{ display: 'flex', gap: '12px', marginBottom: '12px' }}>
              <input type="text" value={firstName} onChange={e => setFirstName(e.target.value)} placeholder="First name" style={{ ...inputStyle, width: 'auto', flex: 1 }} />
              <input type="text" value={lastName} onChange={e => setLastName(e.target.value)} placeholder="Last name" style={{ ...inputStyle, width: 'auto', flex: 1 }} />
            </div>
          )}
          <input type={method === 'email' ? 'email' : 'tel'} value={contact}
            onChange={e => setContact(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && contact.trim() && handleSendOtp()}
            placeholder={method === 'email' ? 'you@example.com' : '(956) 555-0123'}
            autoFocus style={{ ...inputStyle, marginBottom: '12px' }}
          />
          {!showNameFields && (
            <button onClick={() => setShowNameFields(true)} style={{
              background: 'none', border: 'none', color: 'var(--color-primary)',
              fontSize: '13px', fontWeight: 500, cursor: 'pointer', marginBottom: '16px', padding: 0,
            }}>+ Add your name (optional for new accounts)</button>
          )}
          <button onClick={handleSendOtp} disabled={!contact.trim() || loading} style={primaryBtn(!!contact.trim() && !loading)}>
            {loading ? 'Sending code...' : 'Send verification code'}
          </button>
          <button onClick={resetFlow} style={{
            width: '100%', background: 'none', border: 'none',
            color: 'var(--color-primary)', fontSize: '14px', fontWeight: 500, cursor: 'pointer',
          }}>← Back</button>
        </div>
      )}

      {/* Choose method step */}
      {step === 'choose' && portalCtx && (
        <div className="animate-fade-in-up">
          <button onClick={() => { setMethod('email'); setStep('contact'); }} style={{
            width: '100%', padding: '16px 24px', borderRadius: borderRadius.full,
            border: 'none', backgroundColor: '#1A1D21', color: '#FFFFFF',
            fontSize: '16px', fontWeight: 600, cursor: 'pointer', marginBottom: '12px',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
          }} className="touch-feedback">
            <Mail size={20} /> Continue with email
          </button>
          <button onClick={() => { setMethod('phone'); setStep('contact'); }} style={{
            width: '100%', padding: '16px 24px', borderRadius: borderRadius.full,
            border: '1.5px solid #E8EAED', backgroundColor: '#FFFFFF', color: '#1A1D21',
            fontSize: '16px', fontWeight: 600, cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
          }} className="touch-feedback">
            <Phone size={20} /> Continue with phone
          </button>
        </div>
      )}

      {/* Dev hint */}
      {step === 'choose' && portalCtx && (
        <div style={{
          marginTop: '24px', padding: '12px 16px', borderRadius: borderRadius.md,
          backgroundColor: 'rgba(13, 115, 119, 0.08)', border: '1px dashed var(--color-primary)',
        }}>
          <p style={{ fontSize: '11px', color: 'var(--color-primary)', fontWeight: 600, marginBottom: '4px' }}>
            Dev mode — OTP codes shown on screen
          </p>
          <p style={{ fontSize: '11px', color: '#5C6370', lineHeight: 1.6 }}>
            Test accounts: seeker@gmail.com, employer@rgvpathways.org, trainer@stc.edu
          </p>
        </div>
      )}
    </>
  );

  const title = step === 'otp' ? 'Enter verification code'
    : portalCtx ? 'Sign in to continue'
    : 'Sign up or log in';

  const subtitle = step === 'otp' ? `We sent a 6-digit code to ${contact}`
    : step === 'contact' ? `Enter your ${method === 'email' ? 'email address' : 'phone number'}`
    : portalCtx === 'employer' ? 'Access your employer dashboard'
    : portalCtx === 'trainer' ? 'Access your training provider dashboard'
    : 'Choose how you want to continue';

  // ── Desktop split layout for employer/trainer ──
  if (showDesktopLayout) {
    const accentColor = portalCtx === 'trainer' ? '#059669' : '#0D7377';
    const portalLabel = portalCtx === 'trainer' ? 'Training Providers' : 'Employers';
    const PortalIcon = portalCtx === 'trainer' ? GraduationCap : Briefcase;

    return (
      <div data-portal={portalCtx === 'trainer' ? 'trainer' : 'employer'} style={{
        minHeight: '100vh', display: 'flex',
      }} className="animate-fade-in">
        {/* Left branding panel */}
        <div style={{
          flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center',
          padding: '60px', backgroundColor: accentColor,
          background: `linear-gradient(135deg, ${accentColor} 0%, ${portalCtx === 'trainer' ? '#047857' : '#0A5C5F'} 100%)`,
        }}>
          <div style={{ maxWidth: '480px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '40px' }}>
              <Target size={28} color="#fff" />
              <span style={{ fontSize: '20px', fontWeight: 700, color: '#fff', fontFamily: 'var(--font-plus-jakarta), serif' }}>
                RGV Pathways
              </span>
            </div>
            <h1 style={{
              fontSize: '40px', fontWeight: 800, color: '#fff', lineHeight: 1.2,
              marginBottom: '20px', fontFamily: 'var(--font-plus-jakarta), serif',
            }}>
              Built for {portalLabel} in the Rio Grande Valley
            </h1>
            <p style={{ fontSize: '17px', color: 'rgba(255,255,255,0.85)', lineHeight: 1.6, marginBottom: '40px' }}>
              {portalCtx === 'trainer'
                ? 'Manage training programs, track enrollments, and connect with employers who need skilled workers.'
                : 'Post jobs, manage applicants, host events, and find the talent your organization needs.'}
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {(portalCtx === 'trainer'
                ? ['Manage training programs', 'Track enrollment & completion', 'View employer ratings']
                : ['Post unlimited job listings', 'Track applicants in real-time', 'Host career events']
              ).map(item => (
                <div key={item} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{
                    width: '24px', height: '24px', borderRadius: '50%',
                    backgroundColor: 'rgba(255,255,255,0.2)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Check size={14} color="#fff" />
                  </div>
                  <span style={{ fontSize: '15px', color: '#fff' }}>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right login panel */}
        <div style={{
          width: '480px', display: 'flex', flexDirection: 'column', justifyContent: 'center',
          padding: '60px', backgroundColor: '#fff',
        }}>
          <button onClick={() => { setPortalCtx(null); resetFlow(); }} style={{
            display: 'flex', alignItems: 'center', gap: '6px', background: 'none', border: 'none',
            color: '#5C6370', fontSize: '13px', cursor: 'pointer', marginBottom: '32px', padding: 0,
          }}>
            <ArrowLeft size={14} /> Back to role selection
          </button>

          <div style={{
            width: '48px', height: '48px', borderRadius: '12px',
            backgroundColor: portalCtx === 'trainer' ? '#D1FAE5' : '#E6F4F4',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            marginBottom: '24px',
          }}>
            <PortalIcon size={24} color={accentColor} />
          </div>

          <h2 style={{
            fontSize: '28px', fontWeight: 700, color: '#1A1D21', marginBottom: '8px',
            fontFamily: 'var(--font-plus-jakarta), serif',
          }}>{title}</h2>
          <p style={{ fontSize: '14px', color: '#5C6370', marginBottom: '32px' }}>{subtitle}</p>

          {formContent}
        </div>
      </div>
    );
  }

  // ── Desktop seeker layout (web browser, not native) ──
  if (showDesktopSeekerLayout) {
    return (
      <div data-portal="seeker" style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'linear-gradient(135deg, #F0FDFA 0%, #E0F2F1 50%, #FFFFFF 100%)',
      }} className="animate-fade-in">
        <div style={{
          width: '100%', maxWidth: '440px', padding: '48px 40px',
          backgroundColor: '#fff', borderRadius: '20px',
          boxShadow: '0 8px 40px rgba(0,0,0,0.08)',
        }}>
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <div style={{
              width: '48px', height: '48px', borderRadius: '12px',
              backgroundColor: '#E6F4F4', display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 16px',
            }}>
              <Target size={24} color="#0D7377" />
            </div>
            <h2 style={{
              fontSize: '24px', fontWeight: 700, color: '#1A1D21', marginBottom: '8px',
              fontFamily: 'var(--font-plus-jakarta), serif',
            }}>{title}</h2>
            <p style={{ fontSize: '14px', color: '#5C6370' }}>{subtitle}</p>
          </div>

          {formContent}

          {!native && portalCtx && step === 'choose' && (
            <button onClick={() => { setPortalCtx(null); resetFlow(); }} style={{
              width: '100%', background: 'none', border: 'none', marginTop: '12px',
              color: '#5C6370', fontSize: '14px', fontWeight: 500, cursor: 'pointer',
            }}>← Choose a different role</button>
          )}
        </div>
      </div>
    );
  }

  // ── Desktop role chooser (no portal selected yet, not native) ──
  if (isDesktop && !portalCtx && !native) {
    return (
      <div data-portal="seeker" style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'linear-gradient(135deg, #F0FDFA 0%, #E0F2F1 50%, #FFFFFF 100%)',
      }} className="animate-fade-in">
        <div style={{
          width: '100%', maxWidth: '440px', padding: '48px 40px',
          backgroundColor: '#fff', borderRadius: '20px',
          boxShadow: '0 8px 40px rgba(0,0,0,0.08)',
        }}>
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <div style={{
              width: '48px', height: '48px', borderRadius: '12px',
              backgroundColor: '#E6F4F4', display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 16px',
            }}>
              <Target size={24} color="#0D7377" />
            </div>
            <h2 style={{
              fontSize: '24px', fontWeight: 700, color: '#1A1D21', marginBottom: '8px',
              fontFamily: 'var(--font-plus-jakarta), serif',
            }}>{title}</h2>
            <p style={{ fontSize: '14px', color: '#5C6370' }}>{subtitle}</p>
          </div>
          {portalSelector}
          {formContent}
        </div>
      </div>
    );
  }

  // ── Mobile / seeker layout (original) ──
  return (
    <div style={{
      minHeight: '100vh', display: 'flex', flexDirection: 'column',
      background: 'linear-gradient(180deg, #0D7377 0%, #14A3A8 30%, #B2DFDB 60%, #FFFFFF 100%)',
    }} className="animate-fade-in">
      <div style={{
        flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end',
        padding: '24px', paddingBottom: 'max(40px, env(safe-area-inset-bottom, 0px))',
      }}>
        <div style={{
          width: '56px', height: '56px', borderRadius: borderRadius.lg,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          marginBottom: '24px', alignSelf: 'center',
        }}>
          <Target size={28} color="var(--color-primary)" />
        </div>

        <h1 style={{
          fontSize: '32px', fontWeight: 800, color: '#1A1D21',
          textAlign: 'center', marginBottom: '12px',
          fontFamily: 'var(--font-plus-jakarta), serif',
        }}>{title}</h1>

        <p style={{
          fontSize: '14px', color: '#5C6370', textAlign: 'center',
          marginBottom: '32px', lineHeight: 1.5,
        }}>{subtitle}</p>

        {portalSelector}
        {formContent}

        {/* Back to role selection (hidden on native — no role selection available) */}
        {!native && portalCtx && step === 'choose' && (
          <button onClick={() => { setPortalCtx(null); resetFlow(); }} style={{
            width: '100%', background: 'none', border: 'none', marginTop: '12px',
            color: '#5C6370', fontSize: '14px', fontWeight: 500, cursor: 'pointer',
          }}>← Choose a different role</button>
        )}
      </div>
    </div>
  );
}
