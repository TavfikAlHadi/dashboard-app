# App Performance Dashboard — Implementation Plan

## Context

Greenfield internal tool: dashboard showing app performance metrics pulled from Datadog, with auth, RBAC, user settings, and admin user management. Directory is currently empty — building from scratch.

Confirmed requirements (from brainstorm):
- **Auth**: email/password, admin-provisioned accounts only (no public signup), self-service password reset via email.
- **Roles**: fixed — Admin / User / Viewer.
  - Viewer: read-only dashboard access.
  - User: Viewer + manage own settings/alert subscriptions.
  - Admin: full access + user/role CRUD + global alert threshold config.
- **Dashboard**: pulls from Datadog API, real-time via WebSocket/SSE push, primary metric = latency (P50/P95/P99). Supports multiple monitored services/apps, switchable in UI.
- **Alerting**: threshold-based (Admin-configured, global per metric/service), email notification on breach.
- **Settings**: user-level only (profile, notification prefs) — no system-config screen.
- **Admin module**: user & role CRUD only — no audit log, no integrations screen (Datadog API key config lives in env/infra config, not admin UI, since out of scope).
- **Stack**: React (frontend), Node/Express (backend), PostgreSQL (DB), cloud deploy (AWS/Azure/GCP — provider TBD, keep infra-agnostic via Docker).

## Architecture

```
apps/
  web/        React frontend (Vite + TS)
  api/        Node/Express backend (TS)
packages/
  shared/     shared types (User, Role, Metric, Alert, etc.)
```

**Backend responsibilities:**
- Auth: JWT (access + refresh token), bcrypt password hashing, password-reset token flow (email link).
- RBAC: middleware checks role on route; permissions hardcoded per role (no dynamic permission table, matches "fixed roles" requirement).
- Datadog integration: server-side polling of Datadog Metrics API (poll interval e.g. 10-15s, since Datadog API itself isn't push-based) → normalize → broadcast to connected clients via WebSocket (Socket.IO) → also persist recent history to Postgres for short-term charting.
- Alerting: background job checks latest metric values against Admin-configured thresholds (stored in DB); on breach, send email (via SMTP/SendGrid) and dedupe (don't re-alert every poll tick — cooldown window).
- Admin API: CRUD users, assign role.
- Settings API: get/update own profile, notification prefs (email on/off per alert type).

**Frontend responsibilities:**
- Login page, password reset flow.
- Dashboard: service selector, latency charts (P50/P95/P99) fed by WebSocket stream + historical fetch from API.
- Settings page: profile, notification prefs.
- Admin page (Admin-only route guard): user list, create/edit/deactivate user, assign role.
- Route guards based on JWT role claim.

**Database schema (Postgres, core tables):**
- `users` (id, email, password_hash, role, created_at, active)
- `password_reset_tokens` (user_id, token_hash, expires_at)
- `services` (id, name, datadog_service_tag) — monitored apps
- `metric_snapshots` (service_id, metric_type, p50, p95, p99, ts) — recent history for charts
- `alert_thresholds` (service_id, metric_type, threshold_value, set_by_admin_id)
- `alert_events` (threshold_id, triggered_at, value, notified boolean) — for cooldown/dedupe
- `user_notification_prefs` (user_id, alert_email_enabled)

## Key files to create

- `apps/api/src/auth/` — login, refresh, password-reset routes + JWT middleware
- `apps/api/src/rbac/roles.ts` — role → permission map (Admin/User/Viewer)
- `apps/api/src/datadog/poller.ts` — polls Datadog API, writes snapshots, emits via Socket.IO
- `apps/api/src/alerts/checker.ts` — threshold evaluation + email dispatch
- `apps/api/src/routes/{admin,settings,dashboard}.ts`
- `apps/web/src/pages/{Login,Dashboard,Settings,Admin}.tsx`
- `apps/web/src/lib/socket.ts` — WebSocket client hook for live metrics
- `apps/web/src/routes/RoleGuard.tsx`
- `docker-compose.yml` — Postgres + api + web for local dev, cloud-agnostic deploy base

## Verification

- Unit tests: RBAC permission map, threshold-breach logic (cooldown/dedupe), password-reset token expiry.
- Integration test: mock Datadog API response → poller → snapshot written → WebSocket emits to test client.
- Manual: run `docker-compose up`, log in as seeded Admin, create a User + Viewer, confirm route guards block Admin page for non-admins, confirm dashboard shows live-updating latency chart, trigger a fake threshold breach and confirm email sent (use Mailhog/local SMTP catcher in dev).
