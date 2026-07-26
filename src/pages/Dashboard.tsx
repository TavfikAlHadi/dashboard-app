import { useEffect, useState } from 'react';
import { AppShell } from '../components/AppShell';
import { LatencyChart } from '../components/LatencyChart';
import { services } from '../lib/mockMetrics';
import { useMetrics } from '../lib/metrics';
import { useAuth } from '../lib/auth';

type ConnectionState = 'live' | 'stale' | 'reconnecting';

export function Dashboard() {
  const { session } = useAuth();
  const [service, setService] = useState(services[0]);
  const [connection, setConnection] = useState<ConnectionState>('live');
  const [secondsAgo, setSecondsAgo] = useState(4);
  const { points, stats } = useMetrics(service);

  useEffect(() => {
    const id = setInterval(() => setSecondsAgo((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const isViewer = session?.role === 'viewer';

  return (
    <AppShell pageTitle="Dashboard">
      {connection === 'stale' && (
        <div
          style={{
            background: 'rgba(199,163,73,0.14)',
            borderBottom: '1px solid rgba(199,163,73,0.4)',
            padding: '10px 32px',
            font: '600 13px var(--font-primary)',
            color: '#8a6c26',
          }}
        >
          ⚠ Data may be stale — last update 3m ago
        </div>
      )}
      <div style={{ flex: 1, background: '#F7F8FA', padding: '28px 32px', overflow: 'auto' }}>
        {isViewer && (
          <div
            style={{
              display: 'inline-block',
              background: 'rgba(90,100,114,0.1)',
              borderRadius: 999,
              padding: '5px 12px',
              font: '600 11px var(--font-primary)',
              color: 'var(--text-secondary)',
              marginBottom: 20,
            }}
          >
            Read-only access
          </div>
        )}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
          <select
            value={service}
            onChange={(e) => setService(e.target.value)}
            style={{
              background: '#fff',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-sm)',
              padding: '9px 14px',
              font: '600 14px var(--font-primary)',
              color: 'var(--text-primary)',
            }}
          >
            {services.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {connection === 'reconnecting' ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, font: '500 13px var(--font-primary)', color: 'var(--tab-red)' }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--tab-red)', display: 'inline-block' }} />
                Reconnecting…
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, font: '500 13px var(--font-primary)', color: 'var(--text-secondary)' }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent-innovation)', display: 'inline-block' }} />
                Live · updated {secondsAgo}s ago
              </div>
            )}
            {/* ponytail: dev-only connection toggle standing in for a real Realtime subscription — remove once Supabase Realtime is wired up */}
            <select
              value={connection}
              onChange={(e) => setConnection(e.target.value as ConnectionState)}
              style={{ font: '500 11px var(--font-primary)', color: 'var(--text-secondary)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)' }}
            >
              <option value="live">Simulate: live</option>
              <option value="stale">Simulate: stale</option>
              <option value="reconnecting">Simulate: reconnecting</option>
            </select>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16, marginBottom: 20 }}>
          {stats.map((stat) => (
            <div
              key={stat.label}
              style={{
                background: '#fff',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-md)',
                padding: 20,
                opacity: connection === 'reconnecting' ? 0.6 : 1,
              }}
            >
              <div style={{ font: '600 12px var(--font-primary)', color: 'var(--text-secondary)', marginBottom: 8 }}>{stat.label}</div>
              <div style={{ font: '600 34px/1.1 var(--font-display)', color: 'var(--text-primary)' }}>
                {stat.value}
                <span style={{ font: '500 14px var(--font-primary)', color: 'var(--text-secondary)' }}> ms</span>
              </div>
              {session?.role === 'admin' && (
                <div style={{ font: '500 12px var(--font-primary)', color: stat.deltaColor, marginTop: 6 }}>{stat.delta}</div>
              )}
            </div>
          ))}
        </div>
        <LatencyChart points={points} dim={connection === 'reconnecting'} />
      </div>
    </AppShell>
  );
}
