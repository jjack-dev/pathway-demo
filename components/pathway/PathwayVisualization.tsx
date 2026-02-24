'use client';

import React from 'react';
import { Check, Sparkles } from 'lucide-react';
import { borderRadius, transitions } from '@/lib/design-tokens';
import type { PathwayStep } from '@/types';

interface PathwayVisualizationProps {
  goalRole: string;
  steps: PathwayStep[];
  onStepClick?: (step: PathwayStep) => void;
}

const PathwayVisualization: React.FC<PathwayVisualizationProps> = ({
  goalRole,
  steps,
  onStepClick,
}) => {
  return (
    <div style={{
      backgroundColor: 'var(--color-white)',
      borderRadius: borderRadius.lg,
      padding: '16px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
    }}>
      <h3 style={{
        margin: '0 0 16px',
        fontSize: '14px',
        fontWeight: 600,
        color: 'var(--color-neutral-600)',
        textTransform: 'uppercase',
        letterSpacing: '0.5px',
      }}>
        Your Pathway to: {goalRole}
      </h3>

      <div style={{ position: 'relative', paddingLeft: '24px' }}>
        {steps.map((step, index) => {
          const isCompleted = step.status === 'completed';
          const isCurrent = step.status === 'in_progress';
          const isGoal = step.type === 'goal';

          return (
            <div
              key={step.id}
              onClick={() => onStepClick?.(step)}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                marginBottom: index === steps.length - 1 ? 0 : '24px',
                position: 'relative',
                cursor: onStepClick ? 'pointer' : 'default',
              }}
            >
              {/* Connector Line */}
              {index < steps.length - 1 && (
                <div style={{
                  position: 'absolute',
                  left: '-12px',
                  top: '24px',
                  width: '2px',
                  height: 'calc(100% + 8px)',
                  backgroundColor: isCompleted ? 'var(--color-primary)' : 'var(--color-neutral-200)',
                  transition: `background-color ${transitions.normal}`,
                }} />
              )}

              {/* Node */}
              <div style={{
                position: 'absolute',
                left: '-20px',
                width: isGoal ? '20px' : '16px',
                height: isGoal ? '20px' : '16px',
                borderRadius: isGoal ? '4px' : '50%',
                backgroundColor: isCompleted
                  ? 'var(--color-primary)'
                  : isCurrent
                    ? 'var(--color-white)'
                    : isGoal
                      ? 'var(--color-accent-gold)'
                      : 'var(--color-white)',
                border: `2px solid ${
                  isCompleted
                    ? 'var(--color-primary)'
                    : isCurrent
                      ? 'var(--color-primary)'
                      : isGoal
                        ? 'var(--color-accent-gold)'
                        : 'var(--color-neutral-200)'
                }`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transform: isGoal ? 'rotate(45deg)' : 'none',
                boxShadow: isCurrent ? '0 0 0 4px rgba(13, 115, 119, 0.2)' : 'none',
                animation: isCurrent ? 'pulse 2s ease-in-out infinite' : 'none',
                transition: `all ${transitions.fast}`,
              }}>
                {isCompleted && (
                  <Check size={10} color="#fff" style={{ transform: isGoal ? 'rotate(-45deg)' : 'none' }} />
                )}
              </div>

              {/* Content */}
              <div style={{ marginLeft: '16px' }}>
                <p style={{
                  margin: '0 0 2px',
                  fontSize: '14px',
                  fontWeight: isCurrent || isGoal ? 600 : 400,
                  color: isCompleted ? 'var(--color-neutral-600)' : 'var(--color-neutral-900)',
                }}>
                  {step.title}
                </p>
                <p style={{
                  margin: 0,
                  fontSize: '13px',
                  color: 'var(--color-neutral-600)',
                }}>
                  {step.subtitle}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Next Step Callout */}
      <div style={{
        marginTop: '24px',
        padding: '12px',
        backgroundColor: 'rgba(13, 115, 119, 0.1)',
        borderRadius: borderRadius.md,
      }}>
        <p style={{
          margin: 0,
          fontSize: '13px',
          color: 'var(--color-primary)',
          fontWeight: 500,
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
        }}>
          <Sparkles size={14} />
          Next Step: {steps.find(s => s.status === 'in_progress')?.title || 'Set your next goal'}
        </p>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% {
            box-shadow: 0 0 0 0 rgba(13, 115, 119, 0.4);
          }
          50% {
            box-shadow: 0 0 0 8px rgba(13, 115, 119, 0);
          }
        }
      `}</style>
    </div>
  );
};

export default PathwayVisualization;
