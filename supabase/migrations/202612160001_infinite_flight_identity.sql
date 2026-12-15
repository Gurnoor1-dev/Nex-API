-- Stable mapping between Infinite Flight OpenID subjects and NEX Auth users.
-- This table is only accessed by trusted server-side code using the Supabase secret key.
create table if not exists public.if_identities (
  if_subject text primary key,
  user_id uuid not null unique references auth.users(id) on delete cascade,
  if_username text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.if_identities enable row level security;
revoke all on public.if_identities from anon, authenticated;
