import { useAuth, type Role } from '../lib/auth';

export function Topbar({ pageTitle, userName, role }: { pageTitle: string; userName: string; role: Role }) {
  const { logout } = useAuth();
  const initials = userName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div
      style={{
        height: 64,
        background: 'var(--tab-white)',
        borderBottom: '1px solid var(--border-subtle)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 32px',
        flexShrink: 0,
      }}
    >
      <span style={{ font: '600 15px var(--font-primary)', color: 'var(--text-primary)' }}>{pageTitle}</span>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: '50%',
            background: 'var(--tab-navy)',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            font: '600 12px var(--font-primary)',
            flexShrink: 0,
          }}
        >
          {initials}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.25 }}>
          <span style={{ font: '600 13px var(--font-primary)', color: 'var(--text-primary)' }}>{userName}</span>
          <span style={{ font: '500 11px var(--font-primary)', color: 'var(--text-secondary)' }}>
            {role.charAt(0).toUpperCase() + role.slice(1)}
          </span>
        </div>
        <button
          onClick={logout}
          style={{
            marginLeft: 4,
            border: 'none',
            background: 'transparent',
            font: '400 11px var(--font-primary)',
            color: 'var(--text-secondary)',
            cursor: 'pointer',
          }}
        >
          Sign out ▾
        </button>
      </div>
    </div>
  );
}
