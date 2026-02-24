'use client';

import React, { useEffect, useState } from 'react';
import { Users, Mail, Shield } from 'lucide-react';
import PageHeader from '@/components/shared/PageHeader';
import { borderRadius, shadows } from '@/lib/design-tokens';
import { useOrg } from '@/lib/org-context';
import { fetchOrgMembers, updateMemberRole, removeMember } from '@/lib/api-org';

const roleColors: Record<string, { bg: string; text: string }> = {
  owner: { bg: '#FEF3E0', text: '#D97706' },
  admin: { bg: '#EDE9FE', text: '#7C3AED' },
  recruiter: { bg: '#E6F4F4', text: '#0D7377' },
  manager: { bg: '#DBEAFE', text: '#2563EB' },
  poster: { bg: '#D1FAE5', text: '#059669' },
  member: { bg: '#F3F4F6', text: '#5C6370' },
};

const roleOptions = ['owner', 'admin', 'recruiter', 'manager', 'poster', 'member'];

export default function OrgMembersPage() {
  const { activeOrg } = useOrg();
  const [members, setMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!activeOrg) return;
    setLoading(true);
    fetchOrgMembers(activeOrg.id)
      .then(setMembers)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [activeOrg]);

  const handleRoleChange = async (profileId: string, newRole: string) => {
    if (!activeOrg) return;
    try {
      await updateMemberRole(activeOrg.id, profileId, { role: newRole });
      setMembers(prev => prev.map(m => m.profileId === profileId ? { ...m, role: newRole } : m));
    } catch (e) { console.error(e); }
  };

  const handleRemove = async (profileId: string) => {
    if (!confirm('Remove this member?')) return;
    if (!activeOrg) return;
    try {
      await removeMember(activeOrg.id, profileId);
      setMembers(prev => prev.filter(m => m.profileId !== profileId));
    } catch (e) { console.error(e); }
  };

  return (
    <div className="animate-fade-in-up">
      <PageHeader title="Team Members" subtitle={`${members.length} member${members.length !== 1 ? 's' : ''}`} />

      {loading ? (
        <p style={{ color: 'var(--color-neutral-400)', padding: '40px', textAlign: 'center' }}>Loading...</p>
      ) : members.length === 0 ? (
        <div style={{
          padding: '40px', textAlign: 'center', color: 'var(--color-neutral-400)',
          backgroundColor: 'var(--color-white)', borderRadius: borderRadius.xl,
        }}>
          <Users size={32} style={{ marginBottom: '12px', opacity: 0.4 }} />
          <p style={{ fontSize: '16px' }}>No team members</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {members.map(member => {
            const name = member.profile
              ? `${member.profile.firstName || ''} ${member.profile.lastName || ''}`.trim()
              : 'Unknown';
            const rc = roleColors[member.role] || roleColors.member;
            return (
              <div key={member.profileId} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '16px 20px', borderRadius: borderRadius.xl,
                backgroundColor: 'var(--color-white)', boxShadow: shadows.raised,
              }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                    <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 600 }}>{name}</h3>
                    <span style={{
                      padding: '2px 10px', borderRadius: borderRadius.full, fontSize: '11px', fontWeight: 600,
                      backgroundColor: rc.bg, color: rc.text, textTransform: 'capitalize',
                    }}>{member.role}</span>
                  </div>
                  {member.profile?.email && (
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', color: 'var(--color-neutral-600)' }}>
                      <Mail size={13} /> {member.profile.email}
                    </span>
                  )}
                </div>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <select
                    value={member.role}
                    onChange={e => handleRoleChange(member.profileId, e.target.value)}
                    style={{
                      padding: '6px 10px', borderRadius: borderRadius.md, fontSize: '12px',
                      border: '1px solid var(--color-neutral-200)', backgroundColor: 'var(--color-white)',
                    }}
                  >
                    {roleOptions.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                  {member.role !== 'owner' && (
                    <button onClick={() => handleRemove(member.profileId)} style={{
                      padding: '6px 12px', borderRadius: borderRadius.md, fontSize: '12px',
                      border: '1px solid #FECACA', backgroundColor: '#FEF2F2', color: '#DC3545',
                      cursor: 'pointer',
                    }}>Remove</button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
