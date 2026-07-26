import { useEffect, useState } from 'react';
import { supabase } from './supabase';

interface MetricRow {
  recorded_at: string;
  p50: number;
  p95: number;
  p99: number;
}

const STAT_META = [
  { key: 'p50' as const, label: 'P50 latency', deltaColor: 'var(--accent-innovation)' },
  { key: 'p95' as const, label: 'P95 latency', deltaColor: 'var(--text-secondary)' },
  { key: 'p99' as const, label: 'P99 latency', deltaColor: 'var(--tab-red)' },
];

// ponytail: fixed 24-point window plotted evenly across the SVG width, most-recent last.
// Fine for a "last 24 uploaded points" view; add real time-bucketing if uploads get sparse/irregular.
function toPoints(values: number[]) {
  if (values.length === 0) return '';
  const w = 600;
  const h = 200;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  return values
    .map((v, i) => {
      const x = values.length === 1 ? 0 : (i / (values.length - 1)) * w;
      const y = h - 4 - ((v - min) / span) * (h - 8);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

function pctDelta(latest: number, previous: number) {
  if (previous === 0) return null;
  return ((latest - previous) / previous) * 100;
}

export function useMetrics(service: string) {
  const [rows, setRows] = useState<MetricRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    supabase
      .from('metrics')
      .select('recorded_at, p50, p95, p99')
      .eq('service', service)
      .order('recorded_at', { ascending: true })
      .limit(24)
      .then(({ data }) => {
        if (!cancelled) {
          setRows(data ?? []);
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [service]);

  const points = {
    p50: toPoints(rows.map((r) => r.p50)),
    p95: toPoints(rows.map((r) => r.p95)),
    p99: toPoints(rows.map((r) => r.p99)),
  };

  const latest = rows.at(-1);
  const previous = rows.at(-2);

  const stats = STAT_META.map(({ key, label, deltaColor }) => {
    if (!latest) return { label, value: '—', delta: 'No data', deltaColor };
    const delta = previous ? pctDelta(latest[key], previous[key]) : null;
    const deltaText = delta === null ? 'No prior data' : `${delta >= 0 ? '▴' : '▾'} ${Math.abs(delta).toFixed(0)}% vs previous`;
    return { label, value: latest[key].toFixed(0), delta: deltaText, deltaColor };
  });

  return { points, stats, loading };
}
