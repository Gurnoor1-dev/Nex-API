create table if not exists public.api_user_rate_limit_windows(
 user_id uuid not null references public.profiles(id) on delete cascade,
 window_start timestamptz not null,
 request_count integer not null default 0 check(request_count>=0),
 primary key(user_id,window_start)
);
alter table public.api_user_rate_limit_windows enable row level security;
revoke all on public.api_user_rate_limit_windows from public,anon,authenticated;
create or replace function public.consume_nex_api_request(p_token_id uuid,p_window_start timestamptz)
returns table(allowed boolean,request_limit integer,used integer,plan text)
language plpgsql security invoker set search_path=''
as $$
declare v_owner uuid; v_pro boolean; v_count integer;
begin
 select c.owner_id into v_owner from public.api_tokens t join public.oauth_clients c on c.id=t.client_id
 where t.id=p_token_id and t.revoked_at is null and t.expires_at>now() and c.status='approved';
 if v_owner is null then return query select false,0,0,'invalid'::text; return; end if;
 select exists(select 1 from public.billing_subscriptions s where s.user_id=v_owner and s.status='active' and (s.current_period_end is null or s.current_period_end>now())) into v_pro;
 insert into public.api_user_rate_limit_windows(user_id,window_start,request_count) values(v_owner,p_window_start,1)
 on conflict(user_id,window_start) do update set request_count=public.api_user_rate_limit_windows.request_count+1
 returning request_count into v_count;
 return query select (v_count<=case when v_pro then 30 else 5 end),case when v_pro then 30 else 5 end,v_count,case when v_pro then 'pro' else 'free' end;
end; $$;
revoke all on function public.consume_nex_api_request(uuid,timestamptz) from public,anon,authenticated;
grant execute on function public.consume_nex_api_request(uuid,timestamptz) to service_role;
