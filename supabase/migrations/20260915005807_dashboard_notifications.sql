create table if not exists dashboard_notifications (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) between 1 and 160),
  body text not null check (char_length(trim(body)) between 1 and 2000),
  kind text not null default 'dismissible' check (kind in ('forever', 'dismissible')),
  active boolean not null default true,
  created_by uuid references auth.users(id) on delete set null,
  created_by_email text not null,
  created_at timestamptz not null default now()
);

create table if not exists dashboard_notification_dismissals (
  notification_id uuid not null references dashboard_notifications(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  dismissed_at timestamptz not null default now(),
  primary key (notification_id, user_id)
);

create index if not exists dashboard_notifications_active_idx on dashboard_notifications(active, created_at desc);
create index if not exists dashboard_notification_dismissals_user_idx on dashboard_notification_dismissals(user_id, notification_id);

alter table dashboard_notifications enable row level security;
alter table dashboard_notification_dismissals enable row level security;

drop policy if exists dashboard_notification_dismissals_self_read on dashboard_notification_dismissals;
create policy dashboard_notification_dismissals_self_read on dashboard_notification_dismissals
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists dashboard_notification_dismissals_self_insert on dashboard_notification_dismissals;
create policy dashboard_notification_dismissals_self_insert on dashboard_notification_dismissals
  for insert to authenticated
  with check ((select auth.uid()) = user_id);
