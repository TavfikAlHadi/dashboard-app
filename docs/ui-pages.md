# UI Page Guide

Consolidated list of every screen in the app. Cross-references [auth.md](auth.md), [rbac.md](rbac.md), [dashboard.md](dashboard.md), [alerting.md](alerting.md), [settings.md](settings.md), [admin.md](admin.md).

## Summary

| Page | Route | Roles | Source doc |
|---|---|---|---|
| Login | `/login` | Public (unauthenticated) | auth.md |
| Forgot Password | `/forgot-password` | Public (unauthenticated) | auth.md |
| Reset Password | `/reset-password` | Public (via emailed token) | auth.md |
| Dashboard | `/dashboard` | Viewer, User, Admin | dashboard.md |
| Settings | `/settings` | User, Admin | settings.md, rbac.md |
| Admin — User List | `/admin/users` | Admin | admin.md |
| Admin — Threshold Config | `/admin/thresholds` | Admin | alerting.md |
| Access Denied | `/403` (or inline state) | Any authenticated role, on blocked nav | rbac.md |

Note: Viewer has no Settings page per role scope (Viewer + manage own settings is a User-tier grant) — Viewer nav omits Settings link; direct navigation redirects to `/403`.

## Login (`/login`)

- **Access**: public
- **Purpose**: authenticate existing (admin-provisioned) users
- **Key elements**: email input, password input, submit button, "Forgot password?" link, inline error banner
- **Primary actions**: submit valid credentials → redirect to `/dashboard`; invalid credentials → inline error, stay on page

## Forgot Password (`/forgot-password`)

- **Access**: public
- **Purpose**: request password reset email
- **Key elements**: email input, submit button, generic confirmation message (no account-enumeration leak)
- **Primary actions**: submit → show "check your email" message regardless of account existence

## Reset Password (`/reset-password`)

- **Access**: public, only valid via emailed recovery link/token
- **Purpose**: set new password after reset request
- **Key elements**: new password input, confirm password input, submit button
- **Primary actions**: submit → redirect to `/login` with success message; expired/used token → error + link back to `/forgot-password`

## Dashboard (`/dashboard`)

- **Access**: Viewer, User, Admin
- **Purpose**: primary landing page — live app performance metrics
- **Key elements**: service selector dropdown, latency chart (P50/P95/P99), stale-data indicator, connection-status indicator
- **Primary actions**: switch service → resubscribe Realtime channel + refetch history; no other navigation, this is the home screen

## Settings (`/settings`)

- **Access**: User, Admin (not Viewer)
- **Purpose**: manage own profile and notification preferences
- **Key elements**: display name field, email field (with change-confirmation flow), alert-email toggle, save button, confirmation toast
- **Primary actions**: save profile → toast + persist; toggle notification pref → immediate persist

## Admin — User List (`/admin/users`)

- **Access**: Admin only
- **Purpose**: provision, manage, and deactivate user accounts
- **Key elements**: users table (email, role, status), "Add user" button, per-row edit-role dropdown, deactivate button + confirmation dialog
- **Primary actions**: add user → modal/form (email + role) → submit → invite email sent, row added as "pending"; change role → immediate `app_metadata` update; deactivate → confirm dialog → account disabled (self-deactivation blocked)

## Admin — Threshold Config (`/admin/thresholds`)

- **Access**: Admin only
- **Purpose**: set global alert thresholds per service/metric
- **Key elements**: service selector, metric selector (P50/P95/P99), threshold value input, save button, list of currently configured thresholds
- **Primary actions**: save → confirmation toast, effective next poll/check cycle

## Access Denied (`/403`)

- **Access**: shown to any authenticated role attempting a route above their permission
- **Purpose**: block unauthorized navigation without exposing restricted content
- **Key elements**: "You don't have access to this page" message, link back to `/dashboard`
- **Primary actions**: triggered client-side by `RoleGuard` on restricted routes; backstopped by 403 API response + RLS denial if request reaches server/DB
