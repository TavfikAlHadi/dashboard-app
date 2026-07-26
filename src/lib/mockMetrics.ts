function series(base: number, amp: number, seed: number) {
  const w = 600;
  const h = 200;
  const pts: string[] = [];
  for (let i = 0; i < 24; i++) {
    const x = (i / 23) * w;
    const y = h - Math.max(4, Math.min(h - 4, base + amp * Math.sin(i / 3 + seed) + amp * 0.35 * Math.sin(i * 1.3 + seed)));
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return pts.join(' ');
}

export const p50Points = series(35, 12, 0.4);
export const p95Points = series(85, 22, 1.6);
export const p99Points = series(140, 30, 2.7);

export const stats = [
  { label: 'P50 latency', value: '38', delta: '▾ 4% vs last hour', deltaColor: 'var(--accent-innovation)' },
  { label: 'P95 latency', value: '112', delta: '▴ 2% vs last hour', deltaColor: 'var(--text-secondary)' },
  { label: 'P99 latency', value: '204', delta: '▴ 9% vs last hour', deltaColor: 'var(--tab-red)' },
];

export const legend = [
  { label: 'P50', color: 'var(--tab-navy)' },
  { label: 'P95', color: 'var(--accent-data)' },
  { label: 'P99', color: 'var(--accent-innovation)' },
];

export const services = ['checkout-api', 'payments-service', 'auth-service'];
