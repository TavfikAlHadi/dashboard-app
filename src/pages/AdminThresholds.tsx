import { useState } from 'react';
import { AppShell } from '../components/AppShell';
import { Button } from '../components/Button';
import { services } from '../lib/mockMetrics';

interface ThresholdRow {
  service: string;
  metric: string;
  value: string;
  updated: string;
}

const INITIAL: ThresholdRow[] = [
  { service: 'checkout-api', metric: 'P95', value: '250 ms', updated: '2 days ago' },
  { service: 'checkout-api', metric: 'P99', value: '500 ms', updated: '2 days ago' },
  { service: 'payments-service', metric: 'P95', value: '180 ms', updated: '5 days ago' },
  { service: 'auth-service', metric: 'P95', value: '120 ms', updated: '1 week ago' },
];

const METRICS = ['P50', 'P95', 'P99'];

export function AdminThresholds() {
  const [thresholds, setThresholds] = useState(INITIAL);
  const [service, setService] = useState(services[0]);
  const [metric, setMetric] = useState(METRICS[1]);
  const [value, setValue] = useState('');

  const save = () => {
    if (!value.trim()) return;
    setThresholds((prev) => [{ service, metric, value: `${value.trim()} ms`, updated: 'just now' }, ...prev]);
    setValue('');
  };

  return (
    <AppShell pageTitle="Admin — Thresholds">
      <div style={{ flex: 1, background: '#F7F8FA', padding: '28px 32px', overflow: 'auto' }}>
        <div style={{ background: '#fff', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', padding: 24, marginBottom: 24 }}>
          <div style={{ font: '600 15px var(--font-primary)', color: 'var(--text-primary)', marginBottom: 18 }}>Set threshold</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr 1fr auto', gap: 14, alignItems: 'end' }}>
            <div>
              <label style={{ display: 'block', font: '600 12px var(--font-primary)', color: 'var(--text-primary)', marginBottom: 6 }}>Service</label>
              <select value={service} onChange={(e) => setService(e.target.value)} style={selectStyle}>
                {services.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', font: '600 12px var(--font-primary)', color: 'var(--text-primary)', marginBottom: 6 }}>Metric</label>
              <select value={metric} onChange={(e) => setMetric(e.target.value)} style={selectStyle}>
                {METRICS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', font: '600 12px var(--font-primary)', color: 'var(--text-primary)', marginBottom: 6 }}>Threshold (ms)</label>
              <input value={value} onChange={(e) => setValue(e.target.value)} placeholder="250" style={selectStyle} />
            </div>
            <Button variant="primary" size="md" onClick={save}>
              Save
            </Button>
          </div>
        </div>
        <div style={{ font: '600 14px var(--font-primary)', color: 'var(--text-primary)', marginBottom: 12 }}>Configured thresholds</div>
        <div style={{ background: '#fff', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1.6fr 1fr 1fr 1.4fr',
              padding: '14px 20px',
              background: '#F7F8FA',
              borderBottom: '1px solid var(--border-subtle)',
              font: '600 12px var(--font-primary)',
              color: 'var(--text-secondary)',
            }}
          >
            <div>Service</div>
            <div>Metric</div>
            <div>Threshold</div>
            <div>Last updated</div>
          </div>
          {thresholds.map((t, i) => (
            <div
              key={`${t.service}-${t.metric}-${i}`}
              style={{
                display: 'grid',
                gridTemplateColumns: '1.6fr 1fr 1fr 1.4fr',
                padding: '14px 20px',
                borderBottom: '1px solid var(--border-subtle)',
                font: '400 13px var(--font-primary)',
                color: 'var(--text-primary)',
              }}
            >
              <div>{t.service}</div>
              <div>{t.metric}</div>
              <div>{t.value}</div>
              <div style={{ color: 'var(--text-secondary)' }}>{t.updated}</div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}

const selectStyle: React.CSSProperties = {
  height: 40,
  border: '1px solid var(--border-subtle)',
  borderRadius: 'var(--radius-sm)',
  padding: '0 12px',
  font: '400 14px var(--font-primary)',
  color: 'var(--text-primary)',
  boxSizing: 'border-box',
  width: '100%',
};
