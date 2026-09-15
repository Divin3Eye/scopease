create table if not exists abuse_rate_events (
  id uuid primary key default gen_random_uuid(),
  action text not null check (char_length(trim(action)) between 1 and 120),
  identifier_hash text not null check (char_length(identifier_hash) = 64),
  created_at timestamptz not null default now()
);

create index if not exists abuse_rate_events_lookup_idx
  on abuse_rate_events(action, identifier_hash, created_at desc);

alter table abuse_rate_events enable row level security;
