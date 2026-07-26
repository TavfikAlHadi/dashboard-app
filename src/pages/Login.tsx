import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { AuthLayout, Field } from '../components/AuthLayout';
import { Button } from '../components/Button';

export function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const { error: loginError } = await login(email, password);
    setSubmitting(false);
    if (loginError) {
      setError(true);
    } else {
      navigate('/dashboard');
    }
  };

  return (
    <AuthLayout>
      <div style={{ font: '700 20px var(--font-primary)', color: 'var(--text-primary)', marginBottom: 6 }}>
        Perf Dashboard
      </div>
      <div style={{ font: '400 14px var(--font-primary)', color: 'var(--text-secondary)', marginBottom: error ? 20 : 28 }}>
        Sign in to your account
      </div>
      {error && (
        <div
          style={{
            background: 'rgba(228,0,43,0.08)',
            borderLeft: '3px solid var(--tab-red)',
            borderRadius: 'var(--radius-sm)',
            padding: '10px 12px',
            font: '500 13px var(--font-primary)',
            color: 'var(--tab-red)',
            marginBottom: 20,
          }}
        >
          Invalid email or password.
        </div>
      )}
      <form onSubmit={submit}>
        <Field label="Email" type="email" value={email} onChange={setEmail} error={error} />
        <Field label="Password" type="password" value={password} onChange={setPassword} error={error} />
        <Button type="submit" variant="primary" size="lg" disabled={submitting} style={{ width: '100%', display: 'flex' }}>
          {submitting ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>
      <div style={{ textAlign: 'center', marginTop: 16 }}>
        <Link to="/forgot-password" style={{ font: '500 13px var(--font-primary)', textDecoration: 'none' }}>
          Forgot password?
        </Link>
      </div>
      <div
        style={{
          marginTop: 24,
          paddingTop: 16,
          borderTop: '1px solid var(--border-subtle)',
          font: '400 12px var(--font-primary)',
          color: 'var(--text-secondary)',
          textAlign: 'center',
        }}
      >
        Accounts are provisioned by your administrator.
      </div>
    </AuthLayout>
  );
}
