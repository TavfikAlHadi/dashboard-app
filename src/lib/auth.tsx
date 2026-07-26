import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Session as SupabaseSession } from '@supabase/supabase-js';
import { supabase } from './supabase';

export type Role = 'admin' | 'user' | 'viewer';

export interface Session {
  email: string;
  name: string;
  role: Role;
}

function toSession(s: SupabaseSession | null): Session | null {
  if (!s?.user) return null;
  const role = (s.user.app_metadata?.role as Role | undefined) ?? 'viewer';
  const name = (s.user.user_metadata?.name as string | undefined) ?? s.user.email ?? '';
  return { email: s.user.email ?? '', name, role };
}

interface AuthContextValue {
  session: Session | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ error: string | null }>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(toSession(data.session));
      setLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(toSession(s));
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const login = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error ? 'Invalid email or password.' : null };
  };

  const logout = async () => {
    await supabase.auth.signOut();
  };

  return <AuthContext.Provider value={{ session, loading, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

export const NAV_ITEMS: { label: string; path: string; roles: Role[] }[] = [
  { label: 'Dashboard', path: '/dashboard', roles: ['admin', 'user', 'viewer'] },
  { label: 'Settings', path: '/settings', roles: ['admin', 'user'] },
  { label: 'Upload Metrics', path: '/metrics-upload', roles: ['admin', 'user'] },
  { label: 'Admin — Users', path: '/admin/users', roles: ['admin'] },
  { label: 'Admin — Thresholds', path: '/admin/thresholds', roles: ['admin'] },
];
