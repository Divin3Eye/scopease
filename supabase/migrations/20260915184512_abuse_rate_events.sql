create table if not exists abuse_rate_events (
  id uuid primary key default gen_random_uuid(),
  action text not null check (char_length(trim(action)) between 1 and 120),
  identifier_hash text not null check (char_length(identifier_hash) = 64),
  created_at timestamptz not null default now()
);

create index if not exists abuse_rate_events_lookup_idx
  on abuse_rate_events(action, identifier_hash, created_at desc);

alter table abuse_rate_events enable row level security;

-- Serialize decisions for each action/key pair so concurrent requests cannot
-- all pass the count check before any of them records an event.
create or replace function consume_abuse_rate_limit(
  p_action text,
  p_identifier_hash text,
  p_limit integer,
  p_window_minutes integer
) returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  current_count integer;
begin
  if p_limit < 1 or p_window_minutes < 1 then
    raise exception 'Invalid abuse limiter configuration';
  end if;

  perform pg_advisory_xact_lock(hashtext(p_action || ':' || p_identifier_hash));

  select count(*)::integer
    into current_count
    from abuse_rate_events
   where action = p_action
     and identifier_hash = p_identifier_hash
     and created_at >= now() - make_interval(mins => p_window_minutes);

  if current_count >= p_limit then
    return false;
  end if;

  insert into abuse_rate_events(action, identifier_hash)
  values (p_action, p_identifier_hash);
  return true;
end;
$$;

revoke all on function consume_abuse_rate_limit(text, text, integer, integer) from public;
grant execute on function consume_abuse_rate_limit(text, text, integer, integer) to service_role;
