import type { ReactNode } from 'react';
import { useAuth } from '../lib/auth';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

export function AppShell({ pageTitle, children }: { pageTitle: string; children: ReactNode }) {
  const { session } = useAuth();
  if (!session) return null;

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#fff' }}>
      <Sidebar role={session.role} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <Topbar pageTitle={pageTitle} userName={session.name} role={session.role} />
        {children}
      </div>
    </div>
  );
}
