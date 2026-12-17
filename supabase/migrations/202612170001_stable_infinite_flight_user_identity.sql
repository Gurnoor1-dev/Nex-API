-- Use the verified Infinite Flight UUID as the durable account identity.
-- Existing callback versions already stored this UUID in auth.users user_metadata.
alter table public.if_identities add column if not exists if_user_id uuid;

update public.if_identities i
set if_user_id = case
  when coalesce(u.raw_user_meta_data->>'if_user_id','') ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$'
  then (u.raw_user_meta_data->>'if_user_id')::uuid
  else null
end
from auth.users u
where u.id = i.user_id and i.if_user_id is null;

create unique index if not exists if_identities_if_user_id_unique
  on public.if_identities(if_user_id)
  where if_user_id is not null;

comment on column public.if_identities.if_user_id is
  'Canonical verified Infinite Flight Public API user UUID; stable across NEX sign-ins.';
