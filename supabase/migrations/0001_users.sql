-- Profile table + notification prefs, keyed to auth.users.
-- Role lives on auth.users.app_metadata.role (rbac.md) — not duplicated here.

create table public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default '',
  created_at timestamptz not null default now()
);

create table public.user_notification_prefs (
  user_id uuid primary key references auth.users (id) on delete cascade,
  alert_email_enabled boolean not null default true
);

-- auto-provision a profile row whenever Admin creates an auth user
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.users (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'name', new.email));
  insert into public.user_notification_prefs (user_id)
  values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.users enable row level security;
alter table public.user_notification_prefs enable row level security;

create function public.jwt_role()
returns text
language sql
stable
as $$
  select auth.jwt() -> 'app_metadata' ->> 'role';
$$;

-- users: own row rw, admin full rw
create policy "users select own or admin" on public.users
  for select using (id = auth.uid() or public.jwt_role() = 'admin');

create policy "users update own or admin" on public.users
  for update using (id = auth.uid() or public.jwt_role() = 'admin');

create policy "users insert admin only" on public.users
  for insert with check (public.jwt_role() = 'admin');

create policy "users delete admin only" on public.users
  for delete using (public.jwt_role() = 'admin');

-- notification prefs: own row rw only (no admin override needed per settings.md)
create policy "prefs select own" on public.user_notification_prefs
  for select using (user_id = auth.uid());

create policy "prefs update own" on public.user_notification_prefs
  for update using (user_id = auth.uid());
