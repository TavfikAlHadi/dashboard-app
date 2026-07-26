import type { ReactNode } from 'react';

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--tab-navy)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          width: 420,
          background: '#fff',
          borderRadius: 'var(--radius-md)',
          padding: 40,
          boxShadow: 'var(--shadow-card)',
        }}
      >
        {children}
      </div>
    </div>
  );
}

export function Field({
  label,
  type = 'text',
  value,
  onChange,
  error,
  hint,
}: {
  label: string;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  error?: boolean;
  hint?: string;
}) {
  return (
    <div style={{ marginBottom: 18 }}>
      <label
        style={{
          display: 'block',
          font: '600 12px var(--font-primary)',
          color: 'var(--text-primary)',
          marginBottom: 6,
        }}
      >
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{
          width: '100%',
          height: 40,
          border: `1px solid ${error ? 'var(--tab-red)' : 'var(--border-subtle)'}`,
          borderRadius: 'var(--radius-sm)',
          padding: '0 12px',
          font: '400 14px var(--font-primary)',
          color: 'var(--text-primary)',
          boxSizing: 'border-box',
        }}
      />
      {hint && <div style={{ font: '400 12px var(--font-primary)', color: 'var(--text-secondary)', marginTop: 6 }}>{hint}</div>}
    </div>
  );
}
