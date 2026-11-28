import type { Session } from '@supabase/supabase-js';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

import { isConfigured, supabase } from './supabase';
import type { Company, Role } from './types';

type AuthState = {
  ready: boolean;
  session: Session | null;
  company: Company | null;
  role: Role | null;
  fullName: string | null;
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(!isConfigured);
  const [session, setSession] = useState<Session | null>(null);
  const [company, setCompany] = useState<Company | null>(null);
  const [role, setRole] = useState<Role | null>(null);
  const [fullName, setFullName] = useState<string | null>(null);

  const loadMembership = useCallback(async (s: Session | null) => {
    if (!s) {
      setCompany(null); setRole(null); setFullName(null);
      return;
    }
    const { data } = await supabase
      .from('memberships')
      .select('role, companies(id, name, ipa_number, tin), profiles(full_name)')
      .eq('user_id', s.user.id)
      .limit(1)
      .maybeSingle();
    const row = data as unknown as { role: Role; companies: Company | null; profiles: { full_name: string | null } | null } | null;
    setCompany(row?.companies ?? null);
    setRole(row?.role ?? null);
    setFullName(row?.profiles?.full_name ?? (s.user.user_metadata?.full_name as string | undefined) ?? null);
  }, []);

  useEffect(() => {
    if (!isConfigured) return;
    supabase.auth.getSession().then(async ({ data }) => {
      setSession(data.session);
      await loadMembership(data.session);
      setReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
      loadMembership(s);
    });
    return () => sub.subscription.unsubscribe();
  }, [loadMembership]);

  const refresh = useCallback(async () => {
    const { data } = await supabase.auth.getSession();
    setSession(data.session);
    await loadMembership(data.session);
  }, [loadMembership]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
  }, []);

  return (
    <AuthContext.Provider value={{ ready, session, company, role, fullName, refresh, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
