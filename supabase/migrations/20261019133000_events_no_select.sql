-- Write-only product events: authenticated insert of own rows, no SELECT.

alter table public.events enable row level security;

drop policy if exists events_self_insert on public.events;
create policy events_self_insert on public.events
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

revoke all on table public.events from public, anon, authenticated;
grant insert on table public.events to authenticated;
