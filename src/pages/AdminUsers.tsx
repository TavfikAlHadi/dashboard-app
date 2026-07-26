import { useState } from 'react';
import { AppShell } from '../components/AppShell';
import { Button } from '../components/Button';
import { Tag } from '../components/Tag';
import { useAuth, type Role } from '../lib/auth';

type Status = 'Active' | 'Pending' | 'Deactivated';

interface UserRow {
  email: string;
  role: Role;
  status: Status;
}

const STATUS_TONE: Record<Status, 'teal' | 'gold' | 'grey'> = {
  Active: 'teal',
  Pending: 'gold',
  Deactivated: 'grey',
};

const INITIAL_USERS: UserRow[] = [
  { email: 'jordan.reyes@company.io', role: 'admin', status: 'Active' },
  { email: 'm.oliveira@company.io', role: 'user', status: 'Active' },
  { email: 'k.nakamura@company.io', role: 'viewer', status: 'Active' },
  { email: 'r.singh@company.io', role: 'user', status: 'Pending' },
  { email: 's.chen@company.io', role: 'viewer', status: 'Deactivated' },
];

export function AdminUsers() {
  const { session } = useAuth();
  const [users, setUsers] = useState<UserRow[]>(INITIAL_USERS);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState<Role>('user');
  const [deactivateTarget, setDeactivateTarget] = useState<string | null>(null);

  const addUser = () => {
    if (!newEmail.trim()) return;
    setUsers((prev) => [...prev, { email: newEmail.trim(), role: newRole, status: 'Pending' }]);
    setNewEmail('');
    setNewRole('user');
    setShowAddModal(false);
  };

  const confirmDeactivate = () => {
    setUsers((prev) => prev.map((u) => (u.email === deactivateTarget ? { ...u, status: 'Deactivated' } : u)));
    setDeactivateTarget(null);
  };

  const target = users.find((u) => u.email === deactivateTarget);

  return (
    <AppShell pageTitle="Admin — Users">
      <div style={{ flex: 1, background: '#F7F8FA', padding: '28px 32px', overflow: 'auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <div style={{ font: '600 18px var(--font-primary)', color: 'var(--text-primary)' }}>Users</div>
          <Button variant="primary" size="md" onClick={() => setShowAddModal(true)}>
            Add user
          </Button>
        </div>
        <div style={{ background: '#fff', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '2.2fr 1fr 1fr 1.4fr',
              padding: '14px 20px',
              background: '#F7F8FA',
              borderBottom: '1px solid var(--border-subtle)',
              font: '600 12px var(--font-primary)',
              color: 'var(--text-secondary)',
            }}
          >
            <div>Email</div>
            <div>Role</div>
            <div>Status</div>
            <div>Actions</div>
          </div>
          {users.map((u) => {
            const isSelf = u.email === session?.email;
            return (
              <div
                key={u.email}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '2.2fr 1fr 1fr 1.4fr',
                  padding: '14px 20px',
                  borderBottom: '1px solid var(--border-subtle)',
                  alignItems: 'center',
                  font: '400 13px var(--font-primary)',
                  color: 'var(--text-primary)',
                  ...(isSelf ? { border: '1px solid var(--tab-red)' } : {}),
                }}
              >
                <div>
                  {u.email}
                  {isSelf && <span style={{ marginLeft: 6, color: 'var(--text-secondary)' }}>(you)</span>}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  {u.role} <span style={{ color: 'var(--text-secondary)' }}>▾</span>
                </div>
                <div>
                  <Tag tone={STATUS_TONE[u.status]}>{u.status}</Tag>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <div style={{ display: 'flex', gap: 14 }}>
                    <a href="#" style={{ font: '500 12px var(--font-primary)', textDecoration: 'none' }}>
                      Edit role
                    </a>
                    {isSelf ? (
                      <span style={{ font: '500 12px var(--font-primary)', color: 'var(--text-secondary)', opacity: 0.5 }}>Deactivate</span>
                    ) : (
                      <a
                        href="#"
                        onClick={(e) => {
                          e.preventDefault();
                          setDeactivateTarget(u.email);
                        }}
                        style={{ font: '500 12px var(--font-primary)', textDecoration: 'none', color: 'var(--tab-red)' }}
                      >
                        Deactivate
                      </a>
                    )}
                  </div>
                  {isSelf && (
                    <div style={{ font: '500 12px var(--font-primary)', color: 'var(--tab-red)' }}>
                      You can't deactivate your own account.
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {showAddModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(26,26,26,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: 420, background: '#fff', borderRadius: 'var(--radius-md)', padding: 32, boxShadow: 'var(--shadow-card)' }}>
            <div style={{ font: '600 17px var(--font-primary)', color: 'var(--text-primary)', marginBottom: 20 }}>Add user</div>
            <label style={{ display: 'block', font: '600 12px var(--font-primary)', color: 'var(--text-primary)', marginBottom: 6 }}>Email</label>
            <input
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="name@company.io"
              style={{
                width: '100%',
                height: 40,
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-sm)',
                padding: '0 12px',
                font: '400 14px var(--font-primary)',
                marginBottom: 18,
                boxSizing: 'border-box',
              }}
            />
            <label style={{ display: 'block', font: '600 12px var(--font-primary)', color: 'var(--text-primary)', marginBottom: 8 }}>Role</label>
            <div style={{ display: 'flex', gap: 8, marginBottom: 26 }}>
              {(['admin', 'user', 'viewer'] as Role[]).map((r) => (
                <div
                  key={r}
                  onClick={() => setNewRole(r)}
                  style={{
                    flex: 1,
                    textAlign: 'center',
                    padding: '9px 0',
                    borderRadius: 'var(--radius-sm)',
                    cursor: 'pointer',
                    border: `1px solid ${newRole === r ? 'var(--tab-navy)' : 'var(--border-subtle)'}`,
                    background: newRole === r ? 'rgba(0,78,168,0.06)' : 'transparent',
                    font: `${newRole === r ? 600 : 500} 13px var(--font-primary)`,
                    color: newRole === r ? 'var(--tab-navy)' : 'var(--text-secondary)',
                    textTransform: 'capitalize',
                  }}
                >
                  {r}
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <Button variant="secondary" size="md" onClick={() => setShowAddModal(false)}>
                Cancel
              </Button>
              <Button variant="primary" size="md" onClick={addUser}>
                Create
              </Button>
            </div>
          </div>
        </div>
      )}

      {target && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(26,26,26,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: 400, background: '#fff', borderRadius: 'var(--radius-md)', padding: 28, boxShadow: 'var(--shadow-card)' }}>
            <div style={{ font: '600 16px var(--font-primary)', color: 'var(--text-primary)', marginBottom: 12 }}>Deactivate this user?</div>
            <div style={{ font: '400 13px var(--font-primary)', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 24 }}>
              {target.email} will be signed out and blocked from logging in. This can be reversed later.
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <Button variant="secondary" size="md" onClick={() => setDeactivateTarget(null)}>
                Cancel
              </Button>
              <Button variant="cta" size="md" onClick={confirmDeactivate}>
                Deactivate
              </Button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
