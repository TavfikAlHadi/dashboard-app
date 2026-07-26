import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthLayout, Field } from '../components/AuthLayout';
import { Button } from '../components/Button';
import { supabase } from '../lib/supabase';

export function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    // Supabase returns success even for unknown emails — no account-enumeration leak, per auth.md.
    await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
    setSubmitting(false);
    setSent(true);
  };

  if (sent) {
    return (
      <AuthLayout>
        <div style={{ font: '700 20px var(--font-primary)', color: 'var(--text-primary)', marginBottom: 6 }}>
          Check your email
        </div>
        <div style={{ font: '400 14px var(--font-primary)', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: 8 }}>
          If an account exists for {email || 'that address'}, a reset link is on its way.
        </div>
        <div style={{ textAlign: 'center', marginTop: 16 }}>
          <Link to="/login" style={{ font: '500 13px var(--font-primary)', textDecoration: 'none' }}>
            Back to sign in
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <div style={{ font: '700 20px var(--font-primary)', color: 'var(--text-primary)', marginBottom: 6 }}>
        Forgot password
      </div>
      <div style={{ font: '400 14px var(--font-primary)', color: 'var(--text-secondary)', marginBottom: 24, lineHeight: 1.5 }}>
        Enter your email and we'll send a link to reset your password.
      </div>
      <form onSubmit={submit}>
        <Field label="Email" type="email" value={email} onChange={setEmail} />
        <Button type="submit" variant="primary" size="lg" disabled={submitting} style={{ width: '100%', display: 'flex' }}>
          {submitting ? 'Sending…' : 'Send reset link'}
        </Button>
      </form>
      <div style={{ textAlign: 'center', marginTop: 16 }}>
        <Link to="/login" style={{ font: '500 13px var(--font-primary)', textDecoration: 'none' }}>
          Back to sign in
        </Link>
      </div>
    </AuthLayout>
  );
}
