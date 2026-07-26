# Admin

## Overview

User and role CRUD only. No audit log, no integrations screen — Datadog API key config lives in env/infra config, not admin UI.

## Supabase responsibilities

- Admin uses Supabase Admin API (Service Role key, server-side only — never exposed to browser) to:
  - `createUser()` — provision new account, sets `app_metadata.role`
  - `updateUserById()` — change role (`app_metadata.role`), deactivate (e.g. `ban_duration` or custom `active` flag)
  - `listUsers()` / `deleteUser()` — list and remove accounts
- Role assignment stored in `app_metadata` (not directly editable by the user themselves — only via Service Role from backend)

## Backend/API responsibilities

- All Admin API calls proxied through Express backend (never call Supabase Admin API from frontend — Service Role key must stay server-side)
- `GET /admin/users` — list all users + roles
- `POST /admin/users` — create user (email, initial role), triggers Supabase invite/reset email
- `PUT /admin/users/:id` — update role or active status
- `DELETE /admin/users/:id` (or soft-deactivate) — remove/disable account
- All routes gated by Admin-only RBAC middleware (see [rbac.md](rbac.md))

## User experience flow

**Create user**
1. Admin opens Admin page, clicks "Add user"
2. Enters email, selects role (Admin/User/Viewer), submits
3. Backend calls Supabase Admin API to create account, sends invite email with password-set link
4. New user appears in list with "pending" status until first login

**Change role**
1. Admin selects existing user, changes role dropdown
2. Backend updates `app_metadata.role` via Service Role
3. Takes effect for that user on next token refresh

**Deactivate user**
1. Admin clicks "Deactivate" on a user row
2. Confirmation dialog (irreversible-feeling action, though reversible) — confirms
3. Backend disables account (ban or `active=false` flag) — user's existing sessions rejected on next refresh, login blocked going forward
4. Edge case: Admin attempts to deactivate their own account → blocked with inline warning to prevent accidental lockout
