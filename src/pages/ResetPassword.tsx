import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthLayout, Field } from '../components/AuthLayout';
import { Button } from '../components/Button';
import { supabase } from '../lib/supabase';

export function ResetPassword() {
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [tokenValid, setTokenValid] = useState<boolean | null>(null);

  useEffect(() => {
    // The recovery link's token is consumed by the Supabase client on load, establishing a session.
    supabase.auth.getSession().then(({ data }) => setTokenValid(!!data.session));
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8 || !/\d/.test(password)) {
      setError('Password must be at least 8 characters and include a number.');
      return;
    }
    if (password !== confirm) {
      setError("Passwords don't match.");
      return;
    }
    setSubmitting(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setSubmitting(false);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    await supabase.auth.signOut();
    navigate('/login');
  };

  if (tokenValid === false) {
    return (
      <AuthLayout>
        <div style={{ font: '700 20px var(--font-primary)', color: 'var(--text-primary)', marginBottom: 6 }}>
          Link expired
        </div>
        <div style={{ font: '400 14px var(--font-primary)', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: 16 }}>
          This password reset link is expired or has already been used.
        </div>
        <Link to="/forgot-password" style={{ font: '500 13px var(--font-primary)', textDecoration: 'none' }}>
          Request a new reset link
        </Link>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <div style={{ font: '700 20px var(--font-primary)', color: 'var(--text-primary)', marginBottom: 6 }}>
        Reset your password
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
            marginBottom: 18,
          }}
        >
          {error}
        </div>
      )}
      <form onSubmit={submit}>
        <Field
          label="New password"
          type="password"
          value={password}
          onChange={setPassword}
          hint="Minimum 8 characters, 1 number."
        />
        <Field label="Confirm password" type="password" value={confirm} onChange={setConfirm} />
        <Button type="submit" variant="primary" size="lg" disabled={submitting} style={{ width: '100%', display: 'flex' }}>
          {submitting ? 'Resetting…' : 'Reset password'}
        </Button>
      </form>
    </AuthLayout>
  );
}
