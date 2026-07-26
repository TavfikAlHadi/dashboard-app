import { useEffect, useState } from 'react';
import { AppShell } from '../components/AppShell';
import { Button } from '../components/Button';
import { useAuth } from '../lib/auth';
import { supabase } from '../lib/supabase';

export function Settings() {
  const { session } = useAuth();
  const [displayName, setDisplayName] = useState('');
  const [alertsEnabled, setAlertsEnabled] = useState(true);
  const [showToast, setShowToast] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      const { data: userData } = await supabase.auth.getUser();
      const uid = userData.user?.id;
      if (!uid) return;
      const [{ data: profile }, { data: prefs }] = await Promise.all([
        supabase.from('users').select('display_name').eq('id', uid).single(),
        supabase.from('user_notification_prefs').select('alert_email_enabled').eq('user_id', uid).single(),
      ]);
      if (profile) setDisplayName(profile.display_name ?? '');
      if (prefs) setAlertsEnabled(prefs.alert_email_enabled ?? true);
    })();
  }, []);

  const toggleAlerts = async () => {
    const next = !alertsEnabled;
    setAlertsEnabled(next);
    const { data: userData } = await supabase.auth.getUser();
    const uid = userData.user?.id;
    if (!uid) return;
    const { error: prefsError } = await supabase
      .from('user_notification_prefs')
      .update({ alert_email_enabled: next })
      .eq('user_id', uid);
    if (prefsError) setError(prefsError.message);
  };

  const save = async () => {
    setError('');
    const { data: userData } = await supabase.auth.getUser();
    const uid = userData.user?.id;
    if (!uid) return;
    const { error: saveError } = await supabase.from('users').update({ display_name: displayName }).eq('id', uid);
    if (saveError) {
      setError(saveError.message);
      return;
    }
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2000);
  };

  return (
    <AppShell pageTitle="Settings">
      <div style={{ flex: 1, background: '#F7F8FA', padding: '28px 32px', overflow: 'auto', position: 'relative' }}>
        {error && (
          <div
            style={{
              maxWidth: 560,
              background: 'rgba(228,0,43,0.08)',
              borderLeft: '3px solid var(--tab-red)',
              borderRadius: 'var(--radius-sm)',
              padding: '10px 12px',
              font: '500 13px var(--font-primary)',
              color: 'var(--tab-red)',
              marginBottom: 16,
            }}
          >
            {error}
          </div>
        )}
        <div style={{ maxWidth: 560, background: '#fff', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', padding: 28, marginBottom: 20 }}>
          <div style={{ font: '600 15px var(--font-primary)', color: 'var(--text-primary)', marginBottom: 20 }}>Profile</div>
          <label style={{ display: 'block', font: '600 12px var(--font-primary)', color: 'var(--text-primary)', marginBottom: 6 }}>Display name</label>
          <input
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            style={{
              width: '100%',
              height: 40,
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-sm)',
              padding: '0 12px',
              font: '400 14px var(--font-primary)',
              color: 'var(--text-primary)',
              boxSizing: 'border-box',
              marginBottom: 18,
            }}
          />
          <label style={{ display: 'block', font: '600 12px var(--font-primary)', color: 'var(--text-primary)', marginBottom: 6 }}>Email</label>
          <div
            style={{
              height: 40,
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-sm)',
              padding: '0 12px',
              display: 'flex',
              alignItems: 'center',
              font: '400 14px var(--font-primary)',
              color: 'var(--text-primary)',
            }}
          >
            {session?.email}
          </div>
          <div style={{ font: '400 12px var(--font-primary)', color: 'var(--text-secondary)', marginTop: 6 }}>
            Changing your email sends a confirmation link to the new address.
          </div>
        </div>
        <div style={{ maxWidth: 560, background: '#fff', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', padding: 28, marginBottom: 24 }}>
          <div style={{ font: '600 15px var(--font-primary)', color: 'var(--text-primary)', marginBottom: 16 }}>Notifications</div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ font: '600 13px var(--font-primary)', color: 'var(--text-primary)' }}>Email alerts for threshold breaches</div>
              <div style={{ font: '400 12px var(--font-primary)', color: 'var(--text-secondary)', marginTop: 2 }}>
                Get notified when a subscribed service breaches its latency threshold.
              </div>
            </div>
            <button
              onClick={toggleAlerts}
              aria-pressed={alertsEnabled}
              style={{
                width: 40,
                height: 22,
                borderRadius: 999,
                background: alertsEnabled ? 'var(--tab-navy)' : 'var(--border-subtle)',
                position: 'relative',
                flexShrink: 0,
                border: 'none',
                cursor: 'pointer',
                padding: 0,
              }}
            >
              <div
                style={{
                  width: 16,
                  height: 16,
                  borderRadius: '50%',
                  background: '#fff',
                  position: 'absolute',
                  top: 3,
                  left: alertsEnabled ? 21 : 3,
                  transition: 'left 0.15s',
                }}
              />
            </button>
          </div>
        </div>
        <Button variant="primary" size="md" onClick={save}>
          Save changes
        </Button>
        {showToast && (
          <div
            style={{
              position: 'absolute',
              bottom: 28,
              right: 32,
              background: 'var(--tab-black)',
              color: '#fff',
              font: '500 13px var(--font-primary)',
              padding: '12px 18px',
              borderRadius: 'var(--radius-sm)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            Saved
          </div>
        )}
      </div>
    </AppShell>
  );
}
