import type { ButtonHTMLAttributes } from 'react';

type Variant = 'primary' | 'cta' | 'secondary' | 'ghost';
type Size = 'sm' | 'md' | 'lg';

const sizes: Record<Size, React.CSSProperties> = {
  sm: { padding: '8px 14px', fontSize: 13 },
  md: { padding: '12px 20px', fontSize: 15 },
  lg: { padding: '16px 28px', fontSize: 17 },
};

const variants: Record<Variant, React.CSSProperties> = {
  primary: { background: 'var(--tab-navy)', color: '#fff', borderColor: 'var(--tab-navy)' },
  cta: { background: 'var(--tab-red)', color: '#fff', borderColor: 'var(--tab-red)' },
  secondary: { background: 'transparent', color: 'var(--tab-navy)', borderColor: 'var(--tab-navy)' },
  ghost: { background: 'transparent', color: 'var(--tab-navy)', borderColor: 'transparent' },
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

export function Button({ variant = 'primary', size = 'md', style, ...rest }: ButtonProps) {
  return (
    <button
      {...rest}
      style={{
        fontFamily: 'var(--font-primary)',
        fontWeight: 600,
        borderRadius: 'var(--radius-sm)',
        border: '1px solid transparent',
        cursor: 'pointer',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        letterSpacing: '0.01em',
        whiteSpace: 'nowrap',
        ...sizes[size],
        ...variants[variant],
        ...style,
      }}
    />
  );
}
