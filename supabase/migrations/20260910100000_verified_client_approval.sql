-- Verified Client Approval: invitation entitlement, email verification, and audit trail.
create extension if not exists pgcrypto;

create table if not exists client_accounts (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  email_verified_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists approval_invitations (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references projects(id) on delete cascade,
  change_request_id uuid references change_requests(id) on delete cascade,
  intended_email text not null,
  token_hash text not null unique,
  scope_version text not null,
  change_order_version text,
  expires_at timestamptz not null,
  used_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now(),
  check ((project_id is not null) <> (change_request_id is not null))
);
create index if not exists approval_invitations_email_idx on approval_invitations (lower(intended_email));
create index if not exists approval_invitations_project_idx on approval_invitations (project_id);
create index if not exists approval_invitations_change_idx on approval_invitations (change_request_id);

create table if not exists approval_audit_log (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid references approval_invitations(id) on delete restrict,
  project_id uuid references projects(id) on delete set null,
  change_request_id uuid references change_requests(id) on delete set null,
  actor_user_id uuid references auth.users(id) on delete set null,
  event_type text not null check (event_type in ('invite_created','email_verified','approved','rejected','change_requested','revoked')),
  scope_version text,
  change_order_version text,
  created_at timestamptz not null default now(),
  details jsonb not null default '{}'::jsonb
);
create index if not exists approval_audit_invitation_idx on approval_audit_log(invitation_id, created_at);

alter table client_accounts enable row level security;
alter table approval_invitations enable row level security;
alter table approval_audit_log enable row level security;
create policy client_accounts_self on client_accounts for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy approval_invites_owner_read on approval_invitations for select to authenticated
  using (exists (select 1 from projects p where p.id = project_id and p.owner_id = (select auth.uid())));
create policy approval_audit_owner_read on approval_audit_log for select to authenticated
  using (exists (select 1 from projects p where p.id = project_id and p.owner_id = (select auth.uid())));

create or replace function forbid_approval_audit_mutation() returns trigger
language plpgsql as $$ begin raise exception 'APPROVAL_AUDIT_IMMUTABLE'; end; $$;
drop trigger if exists approval_audit_immutable on approval_audit_log;
create trigger approval_audit_immutable before update or delete on approval_audit_log
for each row execute function forbid_approval_audit_mutation();

revoke all on approval_invitations, approval_audit_log from anon;

create or replace function approve_verified_scope(p_invitation_id uuid, p_actor uuid, p_approved_at timestamptz, p_snapshot_text text)
returns timestamptz language plpgsql security definer set search_path = public as $$
declare i approval_invitations%rowtype; p projects%rowtype;
begin
  select * into i from approval_invitations where id = p_invitation_id for update;
  if not found or i.project_id is null or i.used_at is not null or i.revoked_at is not null or i.expires_at <= now() then raise exception 'INVITATION_INVALID'; end if;
  select * into p from projects where id = i.project_id for update;
  if not found or p.scope_approved_at is not null then raise exception 'APPROVAL_UNAVAILABLE'; end if;
  if lower(i.intended_email) <> lower(coalesce((select email from auth.users where id = p_actor), '')) then raise exception 'INVITATION_MISMATCH'; end if;
  insert into approval_snapshots(project_id, kind, snapshot_text, amount_usd, approved_at)
    values (p.id, 'scope', p_snapshot_text, p.base_price_usd, p_approved_at);
  update projects set scope_approved_at = p_approved_at, status = 'Active', updated_at = now() where id = p.id;
  update approval_invitations set used_at = p_approved_at where id = i.id;
  return p_approved_at;
end; $$;
revoke all on function approve_verified_scope(uuid, uuid, timestamptz, text) from public, anon, authenticated;
grant execute on function approve_verified_scope(uuid, uuid, timestamptz, text) to service_role;
