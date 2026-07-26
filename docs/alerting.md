# Alerting

## Overview

Threshold-based alerting, Admin-configured globally per metric/service. Email notification on breach, with cooldown to avoid repeat spam.

## Supabase responsibilities

- `alert_thresholds` table (service_id, metric_type, threshold_value, set_by_admin_id) — write access Admin-only via RLS
- `alert_events` table (threshold_id, triggered_at, value, notified boolean) — tracks breach history for cooldown/dedupe logic
- `user_notification_prefs` table (user_id, alert_email_enabled) — read own row (User+), Admin can read all

## Backend/API responsibilities

- `apps/api/src/alerts/checker.ts` — runs after each Datadog poll cycle (or as scheduled job): compares latest `metric_snapshots` row against `alert_thresholds` for that service/metric
- On breach: checks `alert_events` for a recent unnotified breach within cooldown window (e.g. 15 min) — if none, inserts new `alert_events` row and sends email (SMTP/SendGrid) to Users with `alert_email_enabled = true` for that service
- Can run as an Express background job, or migrate to a Supabase Edge Function on a schedule (Postgres cron/pg_cron) later if decoupling from the API process is desired
- `PUT /admin/thresholds/:service_id/:metric_type` — Admin sets/updates threshold value

## User experience flow

**Admin sets threshold**
1. Admin opens threshold config (part of Admin module), selects service + metric (e.g. P95 latency)
2. Enters threshold value, saves
3. Confirmation toast; value takes effect on next poll/check cycle

**User receives alert**
1. Latency breaches configured threshold on a poll cycle
2. Checker confirms no recent duplicate alert (cooldown), inserts `alert_events` row
3. Email sent to all opted-in Users/Admins for that service: "Latency P95 breached threshold (value X, threshold Y) for [service]"
4. Edge case: same breach persists across next poll — no repeat email until cooldown window elapses, avoiding inbox flooding
5. Edge case: user has `alert_email_enabled = false` — excluded from recipient list, no email sent regardless of breach
