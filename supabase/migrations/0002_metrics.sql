-- Latency metrics, populated via CSV upload from the app (see MetricsUpload.tsx).

create table public.metrics (
  id bigint generated always as identity primary key,
  service text not null,
  recorded_at timestamptz not null,
  p50 numeric not null,
  p95 numeric not null,
  p99 numeric not null,
  uploaded_by uuid references auth.users (id),
  created_at timestamptz not null default now()
);

create index metrics_service_recorded_at_idx on public.metrics (service, recorded_at);

alter table public.metrics enable row level security;

create policy "metrics select authenticated" on public.metrics
  for select using (auth.role() = 'authenticated');

create policy "metrics insert admin or user" on public.metrics
  for insert with check (public.jwt_role() in ('admin', 'user'));

create policy "metrics delete admin only" on public.metrics
  for delete using (public.jwt_role() = 'admin');
