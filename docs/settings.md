# Settings

## Overview

User-level settings only — profile and notification preferences. No system-config screen (that's env/infra, out of scope).

## Supabase responsibilities

- Profile fields live on `auth.users` (email, via Supabase Auth) plus optional `users` profile table for app-specific fields (display name), keyed by `auth.users.id`
- `user_notification_prefs` table (user_id, alert_email_enabled) — RLS restricts each user to their own row (`user_id = auth.uid()`)
- Users update email/password via Supabase Auth client methods (`updateUser()`), triggers re-verification email if email changed

## Backend/API responsibilities

- `GET/PUT /settings/profile` — thin wrapper if server-side validation needed, otherwise frontend calls Supabase directly under RLS
- `GET/PUT /settings/notifications` — read/update own `user_notification_prefs` row

## User experience flow

1. User (any role) opens Settings page
2. Sees profile section (name, email) and notification prefs (toggle: email alerts on/off)
3. Edits display name → saves → confirmation toast
4. Toggles alert email off → immediately reflected, future breach emails exclude this user
5. Changes email → Supabase sends confirmation link to new address; old email stays active until confirmed
6. Edge case: user attempts to edit another user's settings via API manipulation → RLS blocks at DB layer regardless of app-layer bug, returns empty/denied result
