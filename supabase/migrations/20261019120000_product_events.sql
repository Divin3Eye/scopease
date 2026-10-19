create table if not exists events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  event text not null check (char_length(trim(event)) between 1 and 80),
  created_at timestamptz not null default now()
);

create index if not exists events_user_created_idx on events(user_id, created_at desc);

alter table events enable row level security;

drop policy if exists events_self_insert on events;
create policy events_self_insert on events
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

revoke all on events from public;
grant insert on events to authenticated;
