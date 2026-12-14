create table if not exists public.nex_auth_rate_limit_windows(
 bucket_hash text not null check(length(bucket_hash)=64),
 window_start timestamptz not null,
 request_count integer not null default 0 check(request_count>=0),
 primary key(bucket_hash,window_start)
);
alter table public.nex_auth_rate_limit_windows enable row level security;
revoke all on public.nex_auth_rate_limit_windows from public,anon,authenticated;
create or replace function public.consume_nex_auth_request(p_bucket_hash text,p_window_start timestamptz,p_limit integer)
returns table(allowed boolean,request_limit integer,used integer)
language plpgsql security invoker set search_path=''
as $$
declare v_count integer;
begin
 if length(p_bucket_hash)<>64 or p_limit<1 or p_limit>100 then return query select false,0,0; return; end if;
 insert into public.nex_auth_rate_limit_windows(bucket_hash,window_start,request_count) values(p_bucket_hash,p_window_start,1)
 on conflict(bucket_hash,window_start) do update set request_count=public.nex_auth_rate_limit_windows.request_count+1
 returning request_count into v_count;
 return query select v_count<=p_limit,p_limit,v_count;
end; $$;
revoke all on function public.consume_nex_auth_request(text,timestamptz,integer) from public,anon,authenticated;
grant execute on function public.consume_nex_auth_request(text,timestamptz,integer) to service_role;
