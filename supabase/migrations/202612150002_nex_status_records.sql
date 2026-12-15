-- Private, administrator-managed incident history and planned maintenance windows.
create table if not exists public.status_incidents (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(trim(title)) between 3 and 180),
  description text not null default '',
  impact text not null default 'minor' check (impact in ('minor','major','critical')),
  status text not null default 'investigating' check (status in ('investigating','identified','monitoring','resolved')),
  started_at timestamptz not null,
  resolved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (resolved_at is null or resolved_at >= started_at)
);
create index if not exists status_incidents_started_idx on public.status_incidents(started_at desc);

create table if not exists public.status_maintenance (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(trim(title)) between 3 and 180),
  description text not null default '',
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status text not null default 'scheduled' check (status in ('scheduled','in_progress','completed','canceled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at > starts_at)
);
create index if not exists status_maintenance_starts_idx on public.status_maintenance(starts_at asc);

alter table public.status_incidents enable row level security;
alter table public.status_maintenance enable row level security;
revoke all on public.status_incidents, public.status_maintenance from public, anon, authenticated;
