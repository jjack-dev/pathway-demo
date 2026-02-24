'use client';

import React, { useState, useEffect } from 'react';
import { Target, ChevronRight, Plus, X, MapPin, Briefcase, TrendingUp, Building2, Compass, Check, CircleDot, Star, ChevronUp, ChevronDown, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import SeekerLayout from '@/components/layout/SeekerLayout';
import { borderRadius } from '@/lib/design-tokens';
import { useAuth } from '@/lib/auth';
import { fetchFullProfile, fetchPathway, updatePreferences, updateJobSeekerProfile } from '@/lib/api';

interface Preferences {
  preferredCities: string[];
  industries: string[];
  goals: string[];
  roleInterests: string[];
}

interface PathwayData {
  title: string;
  targetSalary: string;
  steps: { id: number; title: string; status: string; substeps: { title: string; subtitle: string; completed: boolean }[] }[];
}

const SUGGESTED_ROLES = ['Data Analyst', 'Business Analyst', 'Web Developer', 'Nurse', 'Medical Assistant', 'Customer Service', 'Retail Manager', 'Accountant', 'Teacher', 'IT Support'];
const SUGGESTED_CITIES = ['McAllen', 'Edinburg', 'Mission', 'Brownsville', 'Harlingen', 'Pharr', 'Weslaco', 'San Juan'];
const SUGGESTED_INDUSTRIES = ['Technology', 'Healthcare', 'Finance', 'Education', 'Retail', 'Manufacturing', 'Government', 'Hospitality'];
const SUGGESTED_GOALS = ['Higher Pay', 'Career Growth', 'Flexible Hours', 'Remote Work', 'Job Security', 'New Skills', 'Leadership Role', 'Work-Life Balance'];

export default function CareerInterestsPage() {
  const { user } = useAuth();
  const [preferences, setPreferences] = useState<Preferences | null>(null);
  const [currentGoal, setCurrentGoal] = useState('');
  const [goalSalary, setGoalSalary] = useState('');
  const [pathway, setPathway] = useState<PathwayData | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>(null);

  // Editable copies
  const [editGoal, setEditGoal] = useState('');
  const [editSalary, setEditSalary] = useState('');
  const [editRoles, setEditRoles] = useState<string[]>([]);
  const [editCities, setEditCities] = useState<string[]>([]);
  const [editIndustries, setEditIndustries] = useState<string[]>([]);
  const [editGoals, setEditGoals] = useState<string[]>([]);
  const [customInput, setCustomInput] = useState('');
  const [showPathwayDrawer, setShowPathwayDrawer] = useState(false);
  const [expandedSteps, setExpandedSteps] = useState<Set<number>>(new Set());

  useEffect(() => {
    if (!user?.id) return;
    fetchFullProfile(user.id).then(p => {
      setPreferences(p.preferences);
      setCurrentGoal(p.currentGoal);
      setGoalSalary(p.goalSalary);
    }).catch(() => {});
    fetchPathway(user.id).then(setPathway).catch(() => {});
  }, [user?.id]);

  useEffect(() => {
    if (showPathwayDrawer) {
      document.body.style.overflow = 'hidden';
      // Auto-expand the current step
      const cur = pathway?.steps?.find(s => s.status === 'current');
      if (cur) setExpandedSteps(new Set([cur.id]));
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [showPathwayDrawer, pathway]);

  const toggleStep = (stepId: number) => {
    setExpandedSteps(prev => {
      const next = new Set(prev);
      if (next.has(stepId)) next.delete(stepId);
      else next.add(stepId);
      return next;
    });
  };

  const openSection = (section: string) => {
    setActiveSection(section);
    setCustomInput('');
    if (section === 'goal') {
      setEditGoal(currentGoal);
      setEditSalary(goalSalary);
    } else if (section === 'roles') {
      setEditRoles([...(preferences?.roleInterests || [])]);
    } else if (section === 'cities') {
      setEditCities([...(preferences?.preferredCities || [])]);
    } else if (section === 'industries') {
      setEditIndustries([...(preferences?.industries || [])]);
    } else if (section === 'goals') {
      setEditGoals([...(preferences?.goals || [])]);
    }
  };

  const saveSection = async () => {
    if (!user?.id) return;
    setSaving(true);
    try {
      if (activeSection === 'goal') {
        await updateJobSeekerProfile(user.id, { currentGoal: editGoal, goalSalary: editSalary });
        setCurrentGoal(editGoal);
        setGoalSalary(editSalary);
      } else {
        const updated: Preferences = {
          preferredCities: activeSection === 'cities' ? editCities : (preferences?.preferredCities || []),
          industries: activeSection === 'industries' ? editIndustries : (preferences?.industries || []),
          goals: activeSection === 'goals' ? editGoals : (preferences?.goals || []),
          roleInterests: activeSection === 'roles' ? editRoles : (preferences?.roleInterests || []),
        };
        await updatePreferences(user.id, updated);
        setPreferences(updated);
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 1500);
      setActiveSection(null);
    } catch {}
    setSaving(false);
  };

  const toggleChip = (list: string[], setList: (v: string[]) => void, value: string) => {
    if (list.includes(value)) setList(list.filter(v => v !== value));
    else setList([...list, value]);
  };

  const addCustom = (list: string[], setList: (v: string[]) => void) => {
    const val = customInput.trim();
    if (val && !list.includes(val)) {
      setList([...list, val]);
      setCustomInput('');
    }
  };

  // Pathway progress
  const totalSteps = pathway?.steps?.length || 0;
  const completedSteps = pathway?.steps?.filter(s => s.status === 'completed').length || 0;
  const currentStep = pathway?.steps?.find(s => s.status === 'current');
  const progressPct = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;
  const nextStepLabel = currentStep?.substeps?.[0]
    ? `${currentStep.substeps[0].title}${currentStep.substeps[0].subtitle ? ': ' + currentStep.substeps[0].subtitle : ''}`
    : currentStep?.title || '';

  const hasPathway = pathway && pathway.title;

  const sectionCard: React.CSSProperties = {
    backgroundColor: 'var(--color-white)', borderRadius: borderRadius.lg,
    padding: '16px', marginBottom: '12px',
    border: '1px solid var(--color-neutral-200)',
  };

  const chipStyle = (active: boolean): React.CSSProperties => ({
    padding: '10px 16px', borderRadius: '9999px', fontSize: '14px',
    backgroundColor: active ? 'var(--color-primary)' : 'var(--color-neutral-100)',
    color: active ? '#fff' : 'var(--color-neutral-900)',
    border: 'none', cursor: 'pointer',
    display: 'inline-flex', alignItems: 'center', gap: '6px',
    transition: 'all 0.15s ease',
  });

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '14px 16px', fontSize: '16px',
    border: '1px solid var(--color-neutral-200)', borderRadius: borderRadius.lg,
    backgroundColor: 'var(--color-white)', outline: 'none', boxSizing: 'border-box',
    WebkitAppearance: 'none', appearance: 'none',
  };

  return (
    <SeekerLayout title="Career Interests" showBack>
      <div style={{ padding: '16px', paddingBottom: '120px' }} className="animate-fade-in">

        {/* Pathway Card or Build Pathway CTA */}
        {hasPathway ? (
          <div style={{
            backgroundColor: 'var(--color-primary)',
            borderRadius: borderRadius.xl,
            padding: '16px', marginBottom: '20px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <div style={{
                width: '24px', height: '24px', borderRadius: '50%',
                backgroundColor: 'rgba(255,255,255,0.2)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Target size={14} color="#fff" />
              </div>
              <span style={{ color: 'rgba(255,255,255,0.9)', fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Your Pathway
              </span>
            </div>
            <p style={{ color: '#fff', fontWeight: 500, margin: '0 0 12px' }}>
              {nextStepLabel ? `Next Step: ${nextStepLabel}` : pathway!.title}
            </p>
            <div style={{
              height: '8px', backgroundColor: 'rgba(255,255,255,0.3)',
              borderRadius: '4px', overflow: 'hidden', marginBottom: '8px',
            }}>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progressPct}%` }}
                transition={{ duration: 1, delay: 0.3 }}
                style={{ height: '100%', borderRadius: '4px', backgroundColor: '#B8E6E8' }}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'rgba(255,255,255,0.8)', fontSize: '14px' }}>{progressPct}% complete</span>
              <button
                onClick={() => setShowPathwayDrawer(true)}
                style={{
                  backgroundColor: '#fff', color: 'var(--color-primary)',
                  borderRadius: '8px', padding: '8px 16px', fontWeight: 500,
                  fontSize: '14px', border: 'none', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: '4px',
                }}
              >
                Continue <ChevronRight size={16} />
              </button>
            </div>
          </div>
        ) : (
          <div style={{
            background: 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-primary-light) 100%)',
            borderRadius: borderRadius.xl,
            padding: '20px', marginBottom: '20px', textAlign: 'center',
          }}>
            <Compass size={32} color="#fff" style={{ marginBottom: '8px' }} />
            <h2 style={{ color: '#fff', margin: '0 0 6px', fontSize: '18px', fontWeight: 700 }}>Build Your Pathway</h2>
            <p style={{ color: 'rgba(255,255,255,0.85)', margin: '0 0 16px', fontSize: '14px' }}>
              Set your career goals below and we'll create a personalized pathway to get you there.
            </p>
            <button
              onClick={() => setShowPathwayDrawer(true)}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: '6px',
                backgroundColor: '#fff', color: 'var(--color-primary)',
                borderRadius: '10px', padding: '12px 20px', fontWeight: 600,
                fontSize: '15px', border: 'none', cursor: 'pointer',
              }}
            >
              <Target size={18} /> Explore Pathways <ChevronRight size={16} />
            </button>
          </div>
        )}

        {saved && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            style={{
              padding: '12px 16px', borderRadius: borderRadius.lg,
              backgroundColor: '#22C55E', color: '#fff', fontSize: '14px',
              fontWeight: 600, textAlign: 'center', marginBottom: '12px',
            }}
          >
            ✓ Saved
          </motion.div>
        )}

        {/* Current Goal Section */}
        <div style={sectionCard} onClick={() => activeSection !== 'goal' ? openSection('goal') : undefined}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Target size={20} color="var(--color-primary)" />
              <span style={{ fontWeight: 600, fontSize: '15px', color: 'var(--color-neutral-900)' }}>Current Goal</span>
            </div>
            {activeSection !== 'goal' && <ChevronRight size={18} color="var(--color-neutral-400)" />}
          </div>
          {activeSection !== 'goal' && (currentGoal || goalSalary) && (
            <p style={{ margin: '8px 0 0 30px', fontSize: '14px', color: 'var(--color-neutral-600)' }}>
              {currentGoal}{goalSalary ? ` • ${goalSalary}` : ''}
            </p>
          )}
          {activeSection !== 'goal' && !currentGoal && !goalSalary && (
            <p style={{ margin: '8px 0 0 30px', fontSize: '14px', color: 'var(--color-neutral-400)' }}>Tap to set your career goal</p>
          )}
        </div>

        <AnimatePresence>
          {activeSection === 'goal' && (
            <motion.div
              initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
              style={{ overflow: 'hidden', marginBottom: '12px' }}
            >
              <div style={{ ...sectionCard, border: '2px solid var(--color-primary)' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--color-neutral-600)', marginBottom: '6px' }}>Target Role</label>
                <input
                  style={inputStyle} value={editGoal} onChange={e => setEditGoal(e.target.value)}
                  placeholder="e.g. Data Analyst" autoComplete="off"
                />
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--color-neutral-600)', marginBottom: '6px', marginTop: '12px' }}>Target Salary</label>
                <input
                  style={inputStyle} value={editSalary} onChange={e => setEditSalary(e.target.value)}
                  placeholder="e.g. $45k - $60k" inputMode="text" autoComplete="off"
                />
                <div style={{ display: 'flex', gap: '8px', marginTop: '14px' }}>
                  <button onClick={() => setActiveSection(null)} style={{ flex: 1, padding: '12px', fontSize: '15px', fontWeight: 600, backgroundColor: 'var(--color-neutral-100)', color: 'var(--color-neutral-900)', border: 'none', borderRadius: borderRadius.md, cursor: 'pointer' }}>Cancel</button>
                  <button onClick={saveSection} disabled={saving} style={{ flex: 1, padding: '12px', fontSize: '15px', fontWeight: 600, backgroundColor: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: borderRadius.md, cursor: 'pointer', opacity: saving ? 0.7 : 1 }}>{saving ? 'Saving...' : 'Save'}</button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Roles Section */}
        {renderChipSection('roles', 'Roles I\'m Interested In', Briefcase, preferences?.roleInterests || [], editRoles, setEditRoles, SUGGESTED_ROLES)}

        {/* Locations Section */}
        {renderChipSection('cities', 'Preferred Locations', MapPin, preferences?.preferredCities || [], editCities, setEditCities, SUGGESTED_CITIES)}

        {/* Industries Section */}
        {renderChipSection('industries', 'Industries', Building2, preferences?.industries || [], editIndustries, setEditIndustries, SUGGESTED_INDUSTRIES)}

        {/* Goals Section */}
        {renderChipSection('goals', 'What Matters to Me', TrendingUp, preferences?.goals || [], editGoals, setEditGoals, SUGGESTED_GOALS)}

      </div>

      {/* Pathway Bottom Sheet Drawer */}
      <AnimatePresence>
        {showPathwayDrawer && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setShowPathwayDrawer(false)}
              style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 999 }}
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              style={{
                position: 'fixed', bottom: 0, left: 0, right: 0,
                backgroundColor: 'var(--color-white)', zIndex: 1000,
                borderTopLeftRadius: '20px', borderTopRightRadius: '20px',
                maxHeight: '85vh', display: 'flex', flexDirection: 'column',
                paddingBottom: 'env(safe-area-inset-bottom, 0px)',
                boxShadow: '0 -4px 24px rgba(0,0,0,0.15)',
              }}
            >
              {/* Drag handle */}
              <div style={{ display: 'flex', justifyContent: 'center', padding: '10px 0 4px' }}>
                <div style={{ width: '36px', height: '4px', borderRadius: '2px', backgroundColor: 'var(--color-neutral-300)' }} />
              </div>

              {/* Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 20px 12px' }}>
                <div>
                  <p style={{ margin: 0, fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--color-neutral-600)' }}>
                    {pathway?.title || 'Your Pathway'}
                  </p>
                  {pathway?.targetSalary && (
                    <span style={{ fontSize: '12px', fontWeight: 500, color: 'var(--color-accent-gold, #D4A056)' }}>
                      Goal: {pathway.targetSalary}
                    </span>
                  )}
                </div>
                <button
                  onClick={() => setShowPathwayDrawer(false)}
                  aria-label="Close pathway"
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-neutral-400)', padding: '4px', display: 'flex' }}
                >
                  <X size={22} />
                </button>
              </div>

              {/* Scrollable steps */}
              <div style={{ flex: 1, overflowY: 'auto', padding: '0 16px 20px' }}>
                {(!pathway?.steps || pathway.steps.length === 0) ? (
                  <div style={{ textAlign: 'center', padding: '32px 16px' }}>
                    <Compass size={40} color="var(--color-neutral-300)" style={{ marginBottom: '12px' }} />
                    <p style={{ margin: '0 0 4px', fontWeight: 600, color: 'var(--color-neutral-900)' }}>No pathway yet</p>
                    <p style={{ margin: 0, fontSize: '14px', color: 'var(--color-neutral-600)' }}>
                      Set your career goals above and we'll build a personalized pathway for you.
                    </p>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    {pathway!.steps.map((step) => {
                      const isExpanded = expandedSteps.has(step.id);
                      const isCompleted = step.status === 'completed';
                      const isCurrent = step.status === 'current';
                      const isGoal = step.status === 'goal';
                      const StepIcon = isCompleted ? Check : isCurrent ? CircleDot : isGoal ? Star : null;
                      const circleBg = isCompleted ? 'var(--color-primary)' : isGoal ? 'var(--color-accent-gold, #D4A056)' : 'var(--color-white)';
                      const circleColor = isCompleted || isGoal ? '#fff' : isCurrent ? 'var(--color-primary)' : 'var(--color-neutral-400)';
                      const circleBorder = isCurrent ? 'var(--color-primary)' : !isCompleted && !isGoal ? 'var(--color-neutral-200)' : 'transparent';

                      return (
                        <div key={step.id}>
                          <button
                            onClick={() => toggleStep(step.id)}
                            style={{
                              width: '100%', display: 'flex', alignItems: 'center', gap: '12px',
                              padding: '12px', borderRadius: borderRadius.lg, border: 'none', cursor: 'pointer',
                              backgroundColor: isExpanded ? 'var(--color-neutral-100)' : 'transparent',
                              transition: 'background-color 0.15s ease',
                            }}
                          >
                            <div style={{
                              width: '32px', height: '32px', borderRadius: '50%', flexShrink: 0,
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              backgroundColor: circleBg,
                              border: `2px solid ${circleBorder}`,
                            }}>
                              {StepIcon ? <StepIcon size={16} color={circleColor} /> : (
                                <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--color-neutral-300)' }} />
                              )}
                            </div>
                            <div style={{ flex: 1, textAlign: 'left' }}>
                              <p style={{ margin: 0, fontWeight: 600, fontSize: '14px', color: 'var(--color-neutral-900)' }}>{step.title}</p>
                              <p style={{ margin: 0, fontSize: '12px', color: 'var(--color-neutral-600)' }}>{step.substeps.length} steps</p>
                            </div>
                            {isExpanded ? <ChevronUp size={20} color="var(--color-neutral-400)" /> : <ChevronDown size={20} color="var(--color-neutral-400)" />}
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
                                  marginLeft: '44px', paddingLeft: '12px',
                                  borderLeft: '2px solid var(--color-neutral-200)',
                                  display: 'flex', flexDirection: 'column', gap: '8px',
                                  padding: '8px 0 8px 12px',
                                }}>
                                  {step.substeps.map((sub, i) => (
                                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                      <div style={{
                                        width: '20px', height: '20px', borderRadius: '50%',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        backgroundColor: sub.completed ? 'var(--color-success-light)' : 'var(--color-neutral-100)',
                                      }}>
                                        {sub.completed ? <Check size={12} color="var(--color-primary)" /> : (
                                          <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--color-neutral-300)' }} />
                                        )}
                                      </div>
                                      <div>
                                        <p style={{ margin: 0, fontSize: '14px', color: sub.completed ? 'var(--color-neutral-900)' : 'var(--color-neutral-600)' }}>{sub.title}</p>
                                        <p style={{ margin: 0, fontSize: '12px', color: 'var(--color-neutral-400)' }}>{sub.subtitle}</p>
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

                    {/* Tip */}
                    <div style={{
                      marginTop: '12px', padding: '12px', borderRadius: borderRadius.lg,
                      backgroundColor: 'var(--color-success-light, #E6F4F4)',
                      display: 'flex', alignItems: 'flex-start', gap: '8px',
                    }}>
                      <Sparkles size={16} color="var(--color-primary)" style={{ marginTop: '2px', flexShrink: 0 }} />
                      <p style={{ margin: 0, fontSize: '14px', color: 'var(--color-primary)' }}>
                        Complete your current step to unlock the next milestone!
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

    </SeekerLayout>
  );

  function renderChipSection(
    key: string, label: string, Icon: React.ElementType,
    current: string[], editList: string[], setEditList: (v: string[]) => void, suggestions: string[]
  ) {
    const isOpen = activeSection === key;
    return (
      <>
        <div style={sectionCard} onClick={() => !isOpen ? openSection(key) : undefined}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Icon size={20} color="var(--color-primary)" />
              <span style={{ fontWeight: 600, fontSize: '15px', color: 'var(--color-neutral-900)' }}>{label}</span>
            </div>
            {!isOpen && <ChevronRight size={18} color="var(--color-neutral-400)" />}
          </div>
          {!isOpen && current.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '10px', marginLeft: '30px' }}>
              {current.map(c => (
                <span key={c} style={{ ...chipStyle(true), padding: '6px 12px', fontSize: '13px', cursor: 'default' }}>{c}</span>
              ))}
            </div>
          )}
          {!isOpen && current.length === 0 && (
            <p style={{ margin: '8px 0 0 30px', fontSize: '14px', color: 'var(--color-neutral-400)' }}>Tap to add</p>
          )}
        </div>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
              style={{ overflow: 'hidden', marginBottom: '12px' }}
            >
              <div style={{ ...sectionCard, border: '2px solid var(--color-primary)' }}>
                <p style={{ margin: '0 0 10px', fontSize: '13px', color: 'var(--color-neutral-600)' }}>Tap to select or deselect:</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
                  {suggestions.map(s => (
                    <button key={s} onClick={() => toggleChip(editList, setEditList, s)} style={chipStyle(editList.includes(s))}>{s}</button>
                  ))}
                  {editList.filter(v => !suggestions.includes(v)).map(v => (
                    <button key={v} onClick={() => toggleChip(editList, setEditList, v)} style={chipStyle(true)}>
                      {v} <X size={14} />
                    </button>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
                  <input
                    style={{ ...inputStyle, flex: 1 }} value={customInput} onChange={e => setCustomInput(e.target.value)}
                    placeholder="Add custom..." autoComplete="off"
                    onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addCustom(editList, setEditList); } }}
                  />
                  <button
                    onClick={() => addCustom(editList, setEditList)}
                    style={{ minWidth: '44px', minHeight: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: borderRadius.md, cursor: 'pointer' }}
                  >
                    <Plus size={20} />
                  </button>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button onClick={() => setActiveSection(null)} style={{ flex: 1, padding: '12px', fontSize: '15px', fontWeight: 600, backgroundColor: 'var(--color-neutral-100)', color: 'var(--color-neutral-900)', border: 'none', borderRadius: borderRadius.md, cursor: 'pointer' }}>Cancel</button>
                  <button onClick={saveSection} disabled={saving} style={{ flex: 1, padding: '12px', fontSize: '15px', fontWeight: 600, backgroundColor: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: borderRadius.md, cursor: 'pointer', opacity: saving ? 0.7 : 1 }}>{saving ? 'Saving...' : 'Save'}</button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </>
    );
  }
}
