'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth';

export interface OrgMembership {
  orgId: string;
  role: string;
  organization: {
    id: string;
    name: string;
    slug: string;
    logo?: string;
    orgTypes: string[];
  };
}

interface OrgContextType {
  activeOrg: OrgMembership['organization'] | null;
  activeMemberRole: string | null;
  memberships: OrgMembership[];
  setActiveOrg: (org: OrgMembership['organization']) => void;
  loading: boolean;
}

const OrgContext = createContext<OrgContextType | null>(null);

export function useOrg() {
  const ctx = useContext(OrgContext);
  if (!ctx) throw new Error('useOrg must be used within OrgProvider');
  return ctx;
}

export function OrgProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [activeOrg, setActiveOrg] = useState<OrgMembership['organization'] | null>(null);

  const memberships: OrgMembership[] = user?.memberships || [];
  const activeMemberRole = memberships.find(m => m.orgId === activeOrg?.id)?.role || null;

  useEffect(() => {
    if (memberships.length > 0 && !activeOrg) {
      setActiveOrg(memberships[0].organization);
    }
    if (memberships.length === 0) {
      setActiveOrg(null);
    }
  }, [memberships, activeOrg]);

  const loading = !user;

  return (
    <OrgContext.Provider value={{ activeOrg, activeMemberRole, memberships, setActiveOrg, loading }}>
      {children}
    </OrgContext.Provider>
  );
}
