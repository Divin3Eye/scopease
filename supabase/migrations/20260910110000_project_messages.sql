create table if not exists project_messages (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  author_user_id uuid references auth.users(id) on delete set null,
  author_role text not null check (author_role in ('freelancer','client')),
  author_name text not null,
  body text not null check (length(trim(body)) between 1 and 5000),
  created_at timestamptz not null default now()
);
create index if not exists project_messages_project_idx on project_messages(project_id, created_at);
alter table project_messages enable row level security;
create policy project_messages_owner_read on project_messages for select to authenticated
  using (exists (select 1 from projects p where p.id = project_id and p.owner_id = (select auth.uid())));
create policy project_messages_owner_insert on project_messages for insert to authenticated
  with check (author_user_id = (select auth.uid()) and author_role = 'freelancer' and exists (select 1 from projects p where p.id = project_id and p.owner_id = (select auth.uid())));
create or replace function forbid_project_message_mutation() returns trigger language plpgsql as $$ begin raise exception 'PROJECT_MESSAGE_IMMUTABLE'; end; $$;
drop trigger if exists project_messages_immutable on project_messages;
create trigger project_messages_immutable before update or delete on project_messages for each row execute function forbid_project_message_mutation();
