'use client';

import React, { useState } from 'react';
import { Check, ChevronUp, ChevronDown, CircleDot, Star, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import SeekerLayout from '@/components/layout/SeekerLayout';
import { borderRadius, shadows } from '@/lib/design-tokens';
import { fetchProfile, fetchPathway } from '@/lib/api';

type PathwayStep = {
  id: number;
  title: string;
  status: string;
  substeps: { title: string; subtitle: string; completed: boolean }[];
};

const emptyPathway = { title: '', targetSalary: '', steps: [] as PathwayStep[] };

const statusConfig = {
  completed: { bg: 'var(--color-primary)', text: '#fff', icon: Check, border: undefined as string | undefined },
  current: { bg: 'var(--color-white)', text: 'var(--color-primary)', icon: CircleDot, border: 'var(--color-primary)' },
  upcoming: { bg: 'var(--color-white)', text: 'var(--color-neutral-400, #9CA3AF)', icon: null, border: 'var(--color-neutral-200)' },
  goal: { bg: 'var(--color-accent-gold, #D4A056)', text: '#fff', icon: Star, border: undefined as string | undefined },
};

export default function PathwayPage() {
  const [template, setTemplate] = useState(emptyPathway);
  const [expandedSteps, setExpandedSteps] = useState<Set<number>>(new Set([3]));

  React.useEffect(() => {
    fetchProfile().then(p => {
      fetchPathway(p.id).then(setTemplate).catch(console.error);
    }).catch(console.error);
  }, []);

  const toggleStep = (stepId: number) => {
    setExpandedSteps(prev => {
      const next = new Set(prev);
      if (next.has(stepId)) next.delete(stepId);
      else next.add(stepId);
      return next;
    });
  };

  return (
    <SeekerLayout title="Pathway">
      <div style={{ padding: '16px', paddingBottom: '120px' }} className="animate-fade-in">

        <div style={{
          backgroundColor: 'var(--color-white)',
          borderRadius: borderRadius.lg,
          padding: '16px',
          boxShadow: shadows.raised,
        }}>
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <p style={{
              margin: 0,
              fontSize: '12px',
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              color: 'var(--color-neutral-600)',
            }}>
              {template.title}
            </p>
            <span style={{
              padding: '4px 12px',
              borderRadius: '9999px',
              fontSize: '12px',
              fontWeight: 500,
              backgroundColor: 'rgba(212, 160, 86, 0.12)',
              color: 'var(--color-accent-gold, #D4A056)',
            }}>
              Goal: {template.targetSalary}
            </span>
          </div>

          {/* Steps */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {template.steps.map((step) => {
              const isExpanded = expandedSteps.has(step.id);
              const config = statusConfig[step.status as keyof typeof statusConfig];
              const StepIcon = config.icon;

              return (
                <div key={step.id}>
                  <button
                    onClick={() => toggleStep(step.id)}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '12px',
                      borderRadius: borderRadius.lg,
                      border: 'none',
                      cursor: 'pointer',
                      backgroundColor: isExpanded ? 'var(--color-neutral-100, #F3F4F6)' : 'transparent',
                      transition: 'background-color 0.15s ease',
                    }}
                  >
                    {/* Status circle */}
                    <div style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      backgroundColor: config.bg,
                      borderWidth: config.border ? '2px' : 0,
                      borderStyle: 'solid',
                      borderColor: config.border || 'transparent',
                    }}>
                      {StepIcon ? (
                        <StepIcon size={16} color={config.text} />
                      ) : (
                        <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--color-neutral-300, #B6BBC4)' }} />
                      )}
                    </div>
                    <div style={{ flex: 1, textAlign: 'left' }}>
                      <p style={{ margin: 0, fontWeight: 600, fontSize: '14px', color: 'var(--color-neutral-900)' }}>{step.title}</p>
                      <p style={{ margin: 0, fontSize: '12px', color: 'var(--color-neutral-600)' }}>{step.substeps.length} steps</p>
                    </div>
                    {isExpanded ? (
                      <ChevronUp size={20} color="var(--color-neutral-400, #9CA3AF)" />
                    ) : (
                      <ChevronDown size={20} color="var(--color-neutral-400, #9CA3AF)" />
                    )}
                  </button>

                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        style={{ overflow: 'hidden' }}
                      >
                        <div style={{
                          marginLeft: '44px',
                          paddingLeft: '12px',
                          borderLeft: '2px solid var(--color-neutral-200)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '8px',
                          padding: '8px 0 8px 12px',
                        }}>
                          {step.substeps.map((sub, i) => (
                            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <div style={{
                                width: '20px',
                                height: '20px',
                                borderRadius: '50%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                backgroundColor: sub.completed ? 'var(--color-success-light, #E6F4F4)' : 'var(--color-neutral-100, #F3F4F6)',
                              }}>
                                {sub.completed ? (
                                  <Check size={12} color="var(--color-primary)" />
                                ) : (
                                  <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--color-neutral-300, #B6BBC4)' }} />
                                )}
                              </div>
                              <div>
                                <p style={{
                                  margin: 0,
                                  fontSize: '14px',
                                  color: sub.completed ? 'var(--color-neutral-900)' : 'var(--color-neutral-600)',
                                }}>
                                  {sub.title}
                                </p>
                                <p style={{ margin: 0, fontSize: '12px', color: 'var(--color-neutral-400, #9CA3AF)' }}>
                                  {sub.subtitle}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          {/* Tip */}
          <div style={{
            marginTop: '16px',
            padding: '12px',
            borderRadius: borderRadius.lg,
            backgroundColor: 'var(--color-success-light, #E6F4F4)',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '8px',
          }}>
            <Sparkles size={16} color="var(--color-primary)" style={{ marginTop: '2px' }} />
            <p style={{ margin: 0, fontSize: '14px', color: 'var(--color-primary)' }}>
              Complete your current step to unlock the next milestone!
            </p>
          </div>
        </div>
      </div>
    </SeekerLayout>
  );
}
