-- Explicit, endpoint-specific permission for submitting community events.
alter table public.oauth_clients
  add column if not exists event_write_requested boolean not null default false,
  add column if not exists event_write_approved boolean not null default false,
  add column if not exists event_write_reason text,
  add column if not exists ifc_community_position text;

comment on column public.oauth_clients.event_write_requested is
  'Whether this client requested permission to POST /v1/events.';
comment on column public.oauth_clients.event_write_approved is
  'Admin approval for the exact POST /v1/events endpoint. Never infer this from general client approval.';
comment on column public.oauth_clients.event_write_reason is
  'Developer-provided reason for requesting event submission access.';
comment on column public.oauth_clients.ifc_community_position is
  'Developer-provided Infinite Flight Community role or position.';
