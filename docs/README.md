# App Performance Dashboard — Docs

Internal dashboard for app performance metrics (Datadog), with auth, RBAC, settings, and admin user management.

## Stack

- **Frontend**: React (Vite + TS)
- **Backend**: Node/Express (TS) — Datadog polling, alert evaluation, business logic
- **Auth + Database**: [Supabase](https://supabase.com) — Postgres DB, Auth, Realtime, Row Level Security (RLS)
- **Deploy**: Docker, cloud-agnostic (AWS/Azure/GCP)

## Why Supabase

Replaces custom JWT auth + raw Postgres from initial brainstorm:
- Supabase Auth: email/password, admin-provisioned users (no public signup), built-in password-reset email flow, session/JWT issuance
- Supabase Postgres: same schema as originally planned (users, services, metric_snapshots, alert_thresholds, alert_events, notification prefs), managed + backed up
- Supabase Realtime: replaces custom Socket.IO layer for pushing live metric updates to clients
- RLS: enforces Admin/User/Viewer permissions at DB layer, backstopping app-level route guards

## Modules

| Module | Doc |
|---|---|
| Auth | [auth.md](auth.md) |
| RBAC | [rbac.md](rbac.md) |
| Dashboard | [dashboard.md](dashboard.md) |
| Alerting | [alerting.md](alerting.md) |
| Settings | [settings.md](settings.md) |
| Admin | [admin.md](admin.md) |
