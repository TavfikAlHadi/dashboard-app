type Tone = 'navy' | 'gold' | 'grey' | 'research' | 'teal' | 'outline';

const palette: Record<Tone, { bg: string; fg: string }> = {
  navy: { bg: 'var(--tab-navy)', fg: '#fff' },
  gold: { bg: 'var(--tab-gold)', fg: '#1A1A1A' },
  grey: { bg: 'var(--tab-grey)', fg: '#fff' },
  research: { bg: 'var(--tab-research-blue)', fg: '#fff' },
  teal: { bg: 'var(--tab-innovation-teal)', fg: '#fff' },
  outline: { bg: 'transparent', fg: 'var(--tab-navy)' },
};

export function Tag({ tone = 'navy', children }: { tone?: Tone; children: React.ReactNode }) {
  const p = palette[tone] ?? palette.navy;
  return (
    <span
      style={{
        display: 'inline-block',
        fontFamily: 'var(--font-primary)',
        fontWeight: 600,
        fontSize: 12,
        letterSpacing: '0.04em',
        textTransform: 'uppercase',
        padding: '5px 12px',
        borderRadius: 'var(--radius-pill)',
        background: p.bg,
        color: p.fg,
        border: tone === 'outline' ? '1px solid var(--tab-navy)' : 'none',
      }}
    >
      {children}
    </span>
  );
}
