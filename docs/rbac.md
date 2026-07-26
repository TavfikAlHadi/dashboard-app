# RBAC

## Overview

Fixed roles: Admin, User, Viewer. No dynamic permission table.

- **Viewer**: read-only dashboard access
- **User**: Viewer + manage own settings/alert subscriptions
- **Admin**: full access + user/role CRUD + global alert threshold config

## Supabase responsibilities

- Role stored in `auth.users.app_metadata.role` (not `user_metadata` — app_metadata is not user-editable, only settable via Service Role, preventing self-privilege-escalation)
- Role claim included in issued JWT, readable by frontend (route guards) and backend (API middleware) without extra DB round-trip
- RLS policies on every table reference `auth.jwt() -> 'app_metadata' ->> 'role'` to enforce:
  - Viewer: `SELECT` only on `metric_snapshots`, `services`
  - User: above + `SELECT`/`UPDATE` on own row in `user_notification_prefs`, `users` (profile fields)
  - Admin: full CRUD on `users`, `alert_thresholds`; all Viewer/User grants
- RLS is the source of truth — even if app-layer guard is bypassed, DB rejects unauthorized queries

## Backend/API responsibilities

- Express middleware decodes JWT role claim, maps to hardcoded permission set per route (mirrors RLS, defense in depth)
- 403 response with clear error code if role insufficient

## User experience flow

1. User logs in, JWT role claim determines visible nav items (e.g. Viewer never sees "Admin" nav link)
2. User navigates directly to a restricted URL (e.g. Viewer types `/admin` in browser)
3. Frontend `RoleGuard` checks role claim client-side → redirects to Dashboard with "You don't have access to this page" toast
4. If a request slips through to the API anyway → backend middleware returns 403 → frontend shows same access-denied state
5. Edge case: Admin changes a user's role while that user has an active session → role change takes effect on next token refresh (not instantly) — UI shows stale permissions briefly; acceptable for internal tool scale
