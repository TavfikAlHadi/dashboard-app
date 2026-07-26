import { legend } from '../lib/mockMetrics';
import { useAuth } from '../lib/auth';

interface LatencyChartProps {
  points: { p50: string; p95: string; p99: string };
  dim?: boolean;
}

export function LatencyChart({ points, dim = false }: LatencyChartProps) {
  const { session } = useAuth();
  const showLegend = session?.role !== 'viewer';

  return (
    <div
      style={{
        background: '#fff',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-md)',
        padding: 24,
        opacity: dim ? 0.6 : 1,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div style={{ font: '600 14px var(--font-primary)', color: 'var(--text-primary)' }}>Latency (P50 / P95 / P99)</div>
        {showLegend && (
          <div style={{ display: 'flex', gap: 16 }}>
            {legend.map((l) => (
              <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: 6, font: '500 12px var(--font-primary)', color: 'var(--text-secondary)' }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: l.color, display: 'inline-block' }} />
                {l.label}
              </div>
            ))}
          </div>
        )}
      </div>
      {points.p50 ? (
        <svg viewBox="0 0 600 200" style={{ width: '100%', height: 260, display: 'block' }}>
          <polyline points={points.p50} fill="none" stroke="var(--tab-navy)" strokeWidth={2} />
          <polyline points={points.p95} fill="none" stroke="var(--accent-data)" strokeWidth={2} />
          <polyline points={points.p99} fill="none" stroke="var(--accent-innovation)" strokeWidth={2} />
        </svg>
      ) : (
        <div style={{ height: 260, display: 'flex', alignItems: 'center', justifyContent: 'center', font: '500 13px var(--font-primary)', color: 'var(--text-secondary)' }}>
          No metrics uploaded yet for this service.
        </div>
      )}
    </div>
  );
}
