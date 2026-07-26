# Auth

## Overview

Email/password login only, no public signup. Accounts provisioned by Admin. Self-service password reset via email. Handled by Supabase Auth instead of custom JWT/bcrypt implementation.

## Supabase responsibilities

- `auth.users` table stores credentials (hashed by Supabase), email, metadata
- Admin creates accounts via `supabase.auth.admin.createUser()` (Service Role key, server-side only) — sends invite email or sets temp password
- Password reset: `supabase.auth.resetPasswordForEmail()` triggers Supabase's built-in reset email with secure link
- Session: Supabase issues access token (JWT) + refresh token, stored client-side (httpOnly cookie via server-side helper, or Supabase JS client session)
- JWT contains `user_metadata`/`app_metadata` — role claim lives here (see [rbac.md](rbac.md))

## Backend/API responsibilities

- No signup route (disabled — admin-only provisioning)
- `POST /auth/login` — proxies to Supabase Auth or frontend calls Supabase directly
- Server verifies Supabase JWT on protected API routes (via Supabase JWT secret / JWKS)
- No custom password hashing, no custom reset-token table — Supabase owns this

## User experience flow

**Login**
1. User opens app, lands on Login page
2. Enters email + password, submits
3. Supabase validates credentials, returns session (JWT + refresh token)
4. Frontend stores session, redirects to Dashboard
5. Edge case: wrong credentials → inline error "Invalid email or password", no account enumeration hint

**Forgot password**
1. User clicks "Forgot password" on Login page
2. Enters email, submits
3. Supabase sends reset email (if account exists) — UI shows generic "check your email" message regardless, to avoid leaking account existence
4. User clicks link in email → lands on Reset Password page with recovery token
5. Enters new password, submits → Supabase updates password, redirects to Login
6. Edge case: expired/used token → error message, link to request new reset email

**Session expiry**
1. Access token expires mid-session → Supabase client auto-refreshes via refresh token
2. If refresh token also invalid/revoked (e.g. admin deactivated user) → redirect to Login with "Session expired" message
