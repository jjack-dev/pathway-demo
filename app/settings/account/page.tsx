'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/layout/Header';
import { useAuth } from '@/lib/auth';
import { fetchFullProfile, updateProfile, deleteProfile } from '@/lib/api';
import { borderRadius } from '@/lib/design-tokens';

export default function AccountSettingsPage() {
  const router = useRouter();
  const { user, logout, refreshUser } = useAuth();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!user?.id) return;
    fetchFullProfile(user.id).then(p => {
      setFirstName(p.firstName || '');
      setLastName(p.lastName || '');
      setPhone(p.phone || '');
      setEmail(p.email || '');
    }).catch(() => {});
  }, [user?.id]);

  const handleSave = async () => {
    if (!user?.id) return;
    setSaving(true);
    setError('');
    try {
      await updateProfile(user.id, { firstName, lastName, phone });
      await refreshUser();
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (e: any) {
      setError(e?.message || 'Failed to save. Please try again.');
    }
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!user?.id) return;
    setDeleting(true);
    try {
      await deleteProfile(user.id);
      await logout();
      router.replace('/login');
    } catch {
      setDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '14px 16px', fontSize: '16px',
    border: '1px solid var(--color-neutral-200)', borderRadius: borderRadius.lg,
    backgroundColor: 'var(--color-white)', outline: 'none', boxSizing: 'border-box',
    WebkitAppearance: 'none', appearance: 'none',
  };
  const labelStyle: React.CSSProperties = {
    display: 'block', fontSize: '13px', fontWeight: 600,
    color: 'var(--color-neutral-600)', marginBottom: '6px',
  };

  return (
    <>
      <Header title="Account Settings" showBack />
      <div style={{ padding: '16px', paddingBottom: '120px' }} className="animate-fade-in">
        <div style={{ marginBottom: '16px' }}>
          <label style={labelStyle}>First name</label>
          <input style={inputStyle} value={firstName} onChange={e => setFirstName(e.target.value)} autoComplete="given-name" />
        </div>
        <div style={{ marginBottom: '16px' }}>
          <label style={labelStyle}>Last name</label>
          <input style={inputStyle} value={lastName} onChange={e => setLastName(e.target.value)} autoComplete="family-name" />
        </div>
        <div style={{ marginBottom: '16px' }}>
          <label style={labelStyle}>Email</label>
          <input style={{ ...inputStyle, backgroundColor: 'var(--color-neutral-100)', color: 'var(--color-neutral-500)' }} value={email} disabled />
        </div>
        <div style={{ marginBottom: '24px' }}>
          <label style={labelStyle}>Phone</label>
          <input style={inputStyle} value={phone} onChange={e => setPhone(e.target.value)} type="tel" autoComplete="tel" inputMode="tel" />
        </div>

        {error && (
          <p style={{ color: 'var(--color-error, #DC3545)', fontSize: '14px', marginBottom: '12px' }}>{error}</p>
        )}

        <button
          onClick={handleSave}
          disabled={saving}
          style={{
            width: '100%', padding: '16px', fontSize: '16px', fontWeight: 600,
            backgroundColor: saved ? '#22C55E' : 'var(--color-primary)', color: '#fff', border: 'none',
            borderRadius: borderRadius.lg, cursor: saving ? 'not-allowed' : 'pointer',
            opacity: saving ? 0.7 : 1, marginBottom: '32px',
            transition: 'background-color 0.2s',
          }}
        >
          {saving ? 'Saving...' : saved ? '✓ Saved' : 'Save changes'}
        </button>

        {/* Danger zone */}
        <div style={{ borderTop: '1px solid var(--color-neutral-200)', paddingTop: '24px' }}>
          <h3 style={{ margin: '0 0 8px', fontSize: '15px', fontWeight: 600, color: 'var(--color-error, #DC3545)' }}>
            Danger zone
          </h3>
          <p style={{ margin: '0 0 12px', fontSize: '13px', color: 'var(--color-neutral-600)' }}>
            Deleting your account will permanently remove all your data including profile, applications, messages, and saved items.
          </p>
          {!showDeleteConfirm ? (
            <button
              onClick={() => setShowDeleteConfirm(true)}
              style={{
                width: '100%', padding: '14px', fontSize: '15px', fontWeight: 600,
                backgroundColor: 'transparent', color: 'var(--color-error, #DC3545)',
                border: '1px solid var(--color-error, #DC3545)',
                borderRadius: borderRadius.md, cursor: 'pointer',
              }}
            >
              Delete account
            </button>
          ) : (
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={() => setShowDeleteConfirm(false)}
                style={{
                  flex: 1, padding: '14px', fontSize: '15px', fontWeight: 600,
                  backgroundColor: 'var(--color-neutral-100)', color: 'var(--color-neutral-900)',
                  border: 'none', borderRadius: borderRadius.md, cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                style={{
                  flex: 1, padding: '14px', fontSize: '15px', fontWeight: 600,
                  backgroundColor: 'var(--color-error, #DC3545)', color: '#fff',
                  border: 'none', borderRadius: borderRadius.md,
                  cursor: deleting ? 'not-allowed' : 'pointer',
                  opacity: deleting ? 0.7 : 1,
                }}
              >
                {deleting ? 'Deleting...' : 'Confirm delete'}
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
