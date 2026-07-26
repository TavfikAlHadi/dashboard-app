import { useNavigate } from 'react-router-dom';
import { AppShell } from '../components/AppShell';
import { Button } from '../components/Button';

export function AccessDenied() {
  const navigate = useNavigate();

  return (
    <AppShell pageTitle="">
      <div style={{ flex: 1, background: '#F7F8FA', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
        <div style={{ font: '600 72px/1 var(--font-display)', color: 'var(--tab-navy)' }}>403</div>
        <div style={{ font: '600 16px var(--font-primary)', color: 'var(--text-primary)' }}>You don't have access to this page.</div>
        <div style={{ font: '400 13px var(--font-primary)', color: 'var(--text-secondary)', marginBottom: 8 }}>
          This area is restricted to your account's role.
        </div>
        <Button variant="primary" size="md" onClick={() => navigate('/dashboard')}>
          Back to dashboard
        </Button>
      </div>
    </AppShell>
  );
}
