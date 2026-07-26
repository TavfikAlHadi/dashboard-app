# Dashboard

## Overview

Real-time app performance metrics pulled from Datadog. Primary metric: latency (P50/P95/P99). Supports multiple monitored services, switchable in UI.

## Supabase responsibilities

- `services` table — monitored apps (id, name, datadog_service_tag), Viewer+ read access via RLS
- `metric_snapshots` table — recent history (service_id, metric_type, p50, p95, p99, ts) for chart backfill on load
- Supabase Realtime (Postgres change feed) — frontend subscribes to `metric_snapshots` inserts, replacing custom Socket.IO broadcast; pushes new snapshot rows to connected clients as backend writes them

## Backend/API responsibilities

- `apps/api/src/datadog/poller.ts` — polls Datadog Metrics API every 10–15s (Datadog API itself isn't push-based), normalizes response, writes row to `metric_snapshots` via Supabase client (Service Role) — Realtime propagation is automatic on insert
- `GET /dashboard/services` — list available services (or query Supabase directly from frontend given RLS allows it)
- `GET /dashboard/history?service_id=&metric=&range=` — historical fetch for initial chart load (Supabase query, or thin API wrapper if additional aggregation needed)

## User experience flow

1. User lands on Dashboard, sees service selector (defaults to first/last-viewed service)
2. Latency chart (P50/P95/P99) loads historical data from Supabase, renders
3. Frontend opens Supabase Realtime subscription scoped to selected service
4. New Datadog poll result arrives server-side → written to DB → Realtime pushes it → chart appends new point live, no page refresh
5. User switches service via selector → unsubscribe old channel, fetch new history, subscribe to new service's channel
6. Edge case: Datadog API temporarily unreachable → poller logs failure, skips write, frontend chart shows last-known values with a "data may be stale" indicator once gap exceeds ~2 poll intervals
7. Edge case: Realtime connection drops → client auto-reconnects (Supabase client built-in); shows brief "reconnecting..." indicator
