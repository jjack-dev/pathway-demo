'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, MapPin, Check } from 'lucide-react';
import { borderRadius, transitions } from '@/lib/design-tokens';
import { useAuth } from '@/lib/auth';
import { isNativeApp } from '@/lib/platform';

interface OnboardingStep {
  title: string;
  subtitle: string;
}

const steps: OnboardingStep[] = [
  { title: 'Your Career Starts Here', subtitle: 'Discover jobs, training, and connections in the Rio Grande Valley' },
  { title: 'I am a...', subtitle: 'Select your role to personalize your experience' },
  { title: 'Where are you located?', subtitle: "We'll find opportunities near you" },
  { title: 'What are your goals?', subtitle: 'Select all that apply' },
];

const allRoles = [
  { icon: 'US', label: 'User', desc: 'Find jobs, training, and opportunities' },
  { icon: 'EM', label: 'Employer', desc: 'Looking to hire talent' },
  { icon: 'TP', label: 'Training Provider', desc: 'Offering programs' },
];

const roles = isNativeApp()
  ? allRoles.filter(r => r.label === 'User')
  : allRoles;

const cities = ['McAllen', 'Brownsville', 'Harlingen', 'Edinburg', 'Mission', 'Pharr'];

const goals = ['Higher Pay', 'Flexible Hours', 'Career Growth', 'Skill Building', 'Networking'];

const industries = ['Healthcare', 'Technology', 'Logistics', 'Education', 'Trade Skills', 'Finance'];

export default function OnboardingPage() {
  const router = useRouter();
  const { user, refreshUser } = useAuth();
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [selectedCities, setSelectedCities] = useState<Set<string>>(new Set(['McAllen']));
  const [travelDistance, setTravelDistance] = useState(25);
  const [selectedGoals, setSelectedGoals] = useState<Set<string>>(new Set());
  const [selectedIndustries, setSelectedIndustries] = useState<Set<string>>(new Set());
  const [saving, setSaving] = useState(false);

  const toggleCity = (city: string) => {
    setSelectedCities(prev => {
      const newSet = new Set(prev);
      if (newSet.has(city)) {
        newSet.delete(city);
      } else {
        newSet.add(city);
      }
      return newSet;
    });
  };

  const toggleGoal = (goal: string) => {
    setSelectedGoals(prev => {
      const newSet = new Set(prev);
      if (newSet.has(goal)) {
        newSet.delete(goal);
      } else {
        newSet.add(goal);
      }
      return newSet;
    });
  };

  const toggleIndustry = (industry: string) => {
    setSelectedIndustries(prev => {
      const newSet = new Set(prev);
      if (newSet.has(industry)) {
        newSet.delete(industry);
      } else {
        newSet.add(industry);
      }
      return newSet;
    });
  };

  const handleNext = async () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      // Final step — persist onboarding data
      if (!user) {
        router.push('/dashboard');
        return;
      }
      setSaving(true);
      const roleMap: Record<string, string> = {
        'User': 'job_seeker',
        'Employer': 'employer',
        'Training Provider': 'training_provider',
      };
      const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      try {
        await fetch(`${API_BASE}/api/profiles/${user.id}/onboarding`, {
          method: 'PATCH',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            role: roleMap[selectedRole || ''] || 'job_seeker',
            locationCity: Array.from(selectedCities)[0] || 'McAllen',
            locationState: 'TX',
            preferredCities: Array.from(selectedCities),
            industries: Array.from(selectedIndustries),
            goals: Array.from(selectedGoals),
          }),
        });
        await refreshUser();
      } catch (e) {
        console.error('Onboarding save failed:', e);
      }
      setSaving(false);
      router.push('/dashboard');
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const canProceed = () => {
    if (currentStep === 1 && !selectedRole) return false;
    if (currentStep === 2 && selectedCities.size === 0) return false;
    return true;
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      backgroundColor: 'var(--color-neutral-50)',
    }} className="animate-fade-in">
      {/* Progress Dots */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', padding: '24px', paddingTop: 'calc(env(safe-area-inset-top, 0px) + 24px)' }}>
        {steps.map((_, i) => (
          <div
            key={i}
            style={{
              width: i === currentStep ? '24px' : '8px',
              height: '8px',
              borderRadius: '4px',
              backgroundColor: i <= currentStep ? 'var(--color-primary)' : 'var(--color-neutral-200)',
              transition: `all ${transitions.normal}`,
            }}
          />
        ))}
      </div>

      {/* Content */}
      <div style={{ flex: 1, padding: '24px', display: 'flex', flexDirection: 'column' }}>
        {/* Step 0: Welcome */}
        {currentStep === 0 && (
          <div style={{ textAlign: 'center', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }} className="animate-fade-in-up">
            <div style={{ fontSize: '120px', marginBottom: '32px' }}>🌅</div>
            <h1 style={{ fontSize: '28px', fontWeight: 700, marginBottom: '16px', color: 'var(--color-neutral-900)' }}>
              {steps[0].title}
            </h1>
            <p style={{ fontSize: '16px', color: 'var(--color-neutral-600)', marginBottom: '48px' }}>
              {steps[0].subtitle}
            </p>
          </div>
        )}

        {/* Step 1: Role Selection */}
        {currentStep === 1 && (
          <div className="animate-fade-in-up">
            <h2 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '8px', textAlign: 'center' }}>
              {steps[1].title}
            </h2>
            <p style={{ fontSize: '14px', color: 'var(--color-neutral-600)', marginBottom: '32px', textAlign: 'center' }}>
              {steps[1].subtitle}
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              {roles.map((role) => (
                <button
                  key={role.label}
                  onClick={() => setSelectedRole(role.label)}
                  style={{
                    backgroundColor: 'var(--color-white)',
                    border: `2px solid ${selectedRole === role.label ? 'var(--color-primary)' : 'var(--color-neutral-200)'}`,
                    borderRadius: borderRadius.lg,
                    cursor: 'pointer',
                    textAlign: 'center',
                    padding: '24px 16px',
                    transition: `all ${transitions.fast}`,
                    position: 'relative',
                  }}
                >
                  {selectedRole === role.label && (
                    <div style={{
                      position: 'absolute',
                      top: '8px',
                      right: '8px',
                      width: '20px',
                      height: '20px',
                      borderRadius: '50%',
                      backgroundColor: 'var(--color-primary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                      <Check size={12} color="#fff" />
                    </div>
                  )}
                  <div style={{ fontSize: '40px', marginBottom: '12px' }}>{role.icon}</div>
                  <div style={{ fontWeight: 600, marginBottom: '4px', color: 'var(--color-neutral-900)' }}>{role.label}</div>
                  <div style={{ fontSize: '12px', color: 'var(--color-neutral-600)' }}>{role.desc}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 2: Location */}
        {currentStep === 2 && (
          <div className="animate-fade-in-up">
            <h2 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '8px', textAlign: 'center' }}>
              {steps[2].title}
            </h2>
            <p style={{ fontSize: '14px', color: 'var(--color-neutral-600)', marginBottom: '32px', textAlign: 'center' }}>
              {steps[2].subtitle}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'center' }}>
              {cities.map((city) => (
                <button
                  key={city}
                  onClick={() => toggleCity(city)}
                  style={{
                    padding: '12px 20px',
                    borderRadius: borderRadius.full,
                    border: `2px solid ${selectedCities.has(city) ? 'var(--color-primary)' : 'var(--color-neutral-200)'}`,
                    backgroundColor: selectedCities.has(city) ? 'rgba(13, 115, 119, 0.1)' : 'var(--color-white)',
                    color: selectedCities.has(city) ? 'var(--color-primary)' : 'var(--color-neutral-900)',
                    fontWeight: 500,
                    cursor: 'pointer',
                    transition: `all ${transitions.fast}`,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                  }}
                >
                  <MapPin size={14} />
                  {city}
                </button>
              ))}
            </div>
            <div style={{ marginTop: '32px' }}>
              <label style={{ fontSize: '14px', color: 'var(--color-neutral-600)', display: 'block', marginBottom: '12px' }}>
                How far are you willing to travel? <strong>{travelDistance} miles</strong>
              </label>
              <input
                type="range"
                min="5"
                max="50"
                value={travelDistance}
                onChange={(e) => setTravelDistance(parseInt(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--color-primary)' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--color-neutral-600)' }}>
                <span>5 mi</span>
                <span>50 mi</span>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Goals & Industries */}
        {currentStep === 3 && (
          <div className="animate-fade-in-up">
            <h2 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '8px', textAlign: 'center' }}>
              {steps[3].title}
            </h2>
            <p style={{ fontSize: '14px', color: 'var(--color-neutral-600)', marginBottom: '24px', textAlign: 'center' }}>
              {steps[3].subtitle}
            </p>

            <h3 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '12px', color: 'var(--color-neutral-600)' }}>Goals</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '24px' }}>
              {goals.map((goal) => (
                <button
                  key={goal}
                  onClick={() => toggleGoal(goal)}
                  style={{
                    padding: '10px 16px',
                    borderRadius: borderRadius.full,
                    border: `2px solid ${selectedGoals.has(goal) ? 'var(--color-primary)' : 'var(--color-neutral-200)'}`,
                    backgroundColor: selectedGoals.has(goal) ? 'rgba(13, 115, 119, 0.1)' : 'var(--color-white)',
                    color: selectedGoals.has(goal) ? 'var(--color-primary)' : 'var(--color-neutral-900)',
                    fontWeight: 500,
                    fontSize: '14px',
                    cursor: 'pointer',
                    transition: `all ${transitions.fast}`,
                  }}
                >
                  {goal}
                </button>
              ))}
            </div>

            <h3 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '12px', color: 'var(--color-neutral-600)' }}>Industries</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {industries.map((industry) => (
                <button
                  key={industry}
                  onClick={() => toggleIndustry(industry)}
                  style={{
                    padding: '10px 16px',
                    borderRadius: borderRadius.full,
                    border: `2px solid ${selectedIndustries.has(industry) ? 'var(--color-primary)' : 'var(--color-neutral-200)'}`,
                    backgroundColor: selectedIndustries.has(industry) ? 'rgba(13, 115, 119, 0.1)' : 'var(--color-white)',
                    color: selectedIndustries.has(industry) ? 'var(--color-primary)' : 'var(--color-neutral-900)',
                    fontWeight: 500,
                    fontSize: '14px',
                    cursor: 'pointer',
                    transition: `all ${transitions.fast}`,
                  }}
                >
                  {industry}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Navigation Buttons */}
      <div style={{ padding: '24px', paddingBottom: 'max(24px, env(safe-area-inset-bottom, 0px))' }}>
        <button
          onClick={handleNext}
          disabled={!canProceed()}
          style={{
            width: '100%',
            backgroundColor: canProceed() ? 'var(--color-primary)' : 'var(--color-neutral-300)',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: borderRadius.md,
            padding: '14px 24px',
            fontSize: '14px',
            fontWeight: 600,
            cursor: canProceed() ? 'pointer' : 'not-allowed',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            transition: `all ${transitions.fast}`,
          }}
        >
          {currentStep === 0 ? 'Get Started' : currentStep === 3 ? (saving ? 'Saving...' : 'Start Exploring') : 'Continue'}
          <ArrowRight size={18} />
        </button>
        {currentStep > 0 && (
          <button
            onClick={handleBack}
            style={{
              width: '100%',
              marginTop: '12px',
              backgroundColor: 'transparent',
              color: 'var(--color-primary)',
              border: 'none',
              borderRadius: borderRadius.md,
              padding: '12px 24px',
              fontSize: '14px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: `all ${transitions.fast}`,
            }}
          >
            Back
          </button>
        )}
      </div>
    </div>
  );
}
