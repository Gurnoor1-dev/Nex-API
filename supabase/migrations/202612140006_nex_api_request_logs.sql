create table if not exists public.api_request_logs(
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references public.profiles(id) on delete cascade,
 token_id uuid references public.api_tokens(id) on delete set null,
 endpoint text not null check(length(endpoint)<=120),
 method text not null check(method in('GET','POST','PUT','PATCH','DELETE')),
 status_code integer not null check(status_code between 100 and 599),
 latency_ms integer not null default 0 check(latency_ms>=0),
 created_at timestamptz not null default now()
);
create index if not exists api_request_logs_user_created_idx on public.api_request_logs(user_id,created_at desc);
create index if not exists api_request_logs_status_idx on public.api_request_logs(user_id,status_code,created_at desc);
alter table public.api_request_logs enable row level security;
revoke all on public.api_request_logs from public,anon,authenticated;
