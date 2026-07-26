import { Link, useLocation } from 'react-router-dom';
import { NAV_ITEMS, type Role } from '../lib/auth';

export function Sidebar({ role }: { role: Role }) {
  const { pathname } = useLocation();
  const items = NAV_ITEMS.filter((i) => i.roles.includes(role));

  return (
    <div
      style={{
        width: 240,
        height: '100%',
        background: 'var(--tab-navy)',
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0,
      }}
    >
      <div
        style={{
          padding: '28px 24px 24px',
          font: '600 15px var(--font-primary)',
          color: 'var(--tab-white)',
          letterSpacing: '.2px',
          borderBottom: '1px solid rgba(255,255,255,0.14)',
        }}
      >
        Perf Dashboard
      </div>
      <div style={{ padding: '20px 0', display: 'flex', flexDirection: 'column', flex: 1 }}>
        {items.map((item) => {
          const isActive = pathname.startsWith(item.path);
          return (
            <Link
              key={item.path}
              to={item.path}
              style={{
                padding: '12px 24px',
                marginBottom: 2,
                font: `${isActive ? 600 : 400} 14px var(--font-primary)`,
                color: isActive ? '#FFFFFF' : 'rgba(255,255,255,0.72)',
                background: isActive ? 'rgba(255,255,255,0.12)' : 'transparent',
                borderLeft: `3px solid ${isActive ? 'var(--tab-gold)' : 'transparent'}`,
                textDecoration: 'none',
              }}
            >
              {item.label}
            </Link>
          );
        })}
      </div>
      <div
        style={{
          padding: '16px 24px',
          font: '500 11px var(--font-primary)',
          color: 'rgba(255,255,255,0.5)',
          borderTop: '1px solid rgba(255,255,255,0.14)',
        }}
      >
        {role.charAt(0).toUpperCase() + role.slice(1)} role
      </div>
    </div>
  );
}
