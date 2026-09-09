-- Scopease launch-integrity migration.
-- Apply after schema.sql. This migration is deliberately additive/idempotent where possible.

alter table projects add column if not exists updated_at timestamptz default now();
alter table projects add constraint projects_revisions_included_nonnegative check (revisions_included >= 0) not valid;
alter table projects validate constraint projects_revisions_included_nonnegative;
alter table projects add constraint projects_revisions_used_nonnegative check (revisions_used >= 0) not valid;
alter table projects validate constraint projects_revisions_used_nonnegative;

alter table change_requests add column if not exists initiated_by text not null default 'freelancer'
  check (initiated_by in ('freelancer', 'client'));
alter table change_requests add column if not exists declined_at timestamptz;

create table if not exists invoice_lines (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references invoices(id) on delete cascade,
  project_id uuid not null references projects(id) on delete cascade,
  source_kind text not null check (source_kind in ('scope', 'change')),
  source_change_request_id uuid references change_requests(id) on delete restrict,
  description text not null,
  amount_usd numeric(12,2) not null check (amount_usd >= 0),
  quantity numeric(12,2) not null default 1 check (quantity > 0),
  created_at timestamptz not null default now(),
  check ((source_kind = 'scope' and source_change_request_id is null) or
         (source_kind = 'change' and source_change_request_id is not null))
);
create index if not exists invoice_lines_invoice_idx on invoice_lines(invoice_id);
create unique index if not exists invoice_lines_one_scope_per_project on invoice_lines(project_id)
  where source_kind = 'scope';
create unique index if not exists invoice_lines_one_change_per_project on invoice_lines(project_id, source_change_request_id)
  where source_kind = 'change';
create unique index if not exists invoices_one_unpaid_per_project on invoices(project_id)
  where status = 'Unpaid';

-- Correct RLS: every write has a target-row and proposed-row ownership check.
drop policy if exists "own profile" on profiles;
drop policy if exists "own projects" on projects;
drop policy if exists "own changes" on change_requests;
drop policy if exists "own invoices" on invoices;
drop policy if exists "own snapshots" on approval_snapshots;

create policy "profile_select_own" on profiles for select to authenticated using (auth.uid() = id);
create policy "profile_insert_own" on profiles for insert to authenticated with check (auth.uid() = id);
create policy "profile_update_own" on profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);
create policy "project_owner" on projects for all to authenticated using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
create policy "change_owner_read" on change_requests for select to authenticated
  using (exists (select 1 from projects p where p.id = project_id and p.owner_id = auth.uid()))
;
create policy "invoice_owner" on invoices for select to authenticated
  using (exists (select 1 from projects p where p.id = project_id and p.owner_id = auth.uid()));
create policy "invoice_line_owner" on invoice_lines for select to authenticated
  using (exists (select 1 from projects p where p.id = project_id and p.owner_id = auth.uid()));
create policy "snapshot_owner_read" on approval_snapshots for select to authenticated
  using (exists (select 1 from projects p where p.id = project_id and p.owner_id = auth.uid()));
alter table invoice_lines enable row level security;

-- Approval snapshots and approved change orders are append-only/frozen even for service callers.
create or replace function forbid_approval_snapshot_mutation() returns trigger
language plpgsql as $$ begin raise exception 'APPROVAL_SNAPSHOT_IMMUTABLE'; end; $$;
drop trigger if exists approval_snapshots_immutable on approval_snapshots;
create trigger approval_snapshots_immutable before update or delete on approval_snapshots
for each row execute function forbid_approval_snapshot_mutation();

create or replace function protect_approved_change() returns trigger
language plpgsql as $$
begin
  if old.status = 'Approved' then
    raise exception 'APPROVED_CHANGE_IMMUTABLE';
  end if;
  return new;
end; $$;
drop trigger if exists change_requests_approved_immutable on change_requests;
create trigger change_requests_approved_immutable before update on change_requests
for each row execute function protect_approved_change();

create or replace function protect_approved_scope() returns trigger
language plpgsql as $$
begin
  if old.scope_approved_at is not null and
     (new.scope_text is distinct from old.scope_text or new.base_price_usd is distinct from old.base_price_usd or
      new.client_name is distinct from old.client_name or new.client_email is distinct from old.client_email or
      new.revisions_included is distinct from old.revisions_included or new.currency is distinct from old.currency) then
    raise exception 'APPROVED_SCOPE_IMMUTABLE';
  end if;
  if old.scope_approved_at is null and new.scope_approved_at is not null and
     not exists (select 1 from approval_snapshots s where s.project_id = old.id and s.kind = 'scope') then
    raise exception 'SCOPE_APPROVAL_REQUIRES_SNAPSHOT';
  end if;
  return new;
end; $$;
drop trigger if exists projects_approved_scope_immutable on projects;
create trigger projects_approved_scope_immutable before update on projects
for each row execute function protect_approved_scope();

-- Public approval is called only by the server after JWT verification. The function itself
-- rechecks the persisted link and expiry under a row lock, then creates proof and state together.
create or replace function approve_scope(p_project_id uuid, p_token text, p_approved_at timestamptz, p_snapshot_text text)
returns timestamptz language plpgsql security definer set search_path = public as $$
declare p projects%rowtype;
begin
  select * into p from projects where id = p_project_id for update;
  if not found then raise exception 'NOT_FOUND'; end if;
  if p.scope_token is distinct from p_token then raise exception 'LINK_REPLACED'; end if;
  if p.scope_token_expires_at is null or p.scope_token_expires_at <= now() then raise exception 'LINK_EXPIRED'; end if;
  if p.scope_approved_at is not null then raise exception 'ALREADY_APPROVED'; end if;
  insert into approval_snapshots(project_id, kind, snapshot_text, amount_usd, approved_at)
    values (p.id, 'scope', p_snapshot_text, p.base_price_usd, p_approved_at);
  update projects set scope_approved_at = p_approved_at, status = 'Active', updated_at = now() where id = p.id;
  return p_approved_at;
end; $$;

create or replace function decide_change(p_change_id uuid, p_token text, p_decision text, p_decline_note text, p_decided_at timestamptz, p_snapshot_text text)
returns timestamptz language plpgsql security definer set search_path = public as $$
declare c change_requests%rowtype;
begin
  select * into c from change_requests where id = p_change_id for update;
  if not found then raise exception 'NOT_FOUND'; end if;
  if c.approval_token is distinct from p_token then raise exception 'LINK_REPLACED'; end if;
  if c.approval_token_expires_at is null or c.approval_token_expires_at <= now() then raise exception 'LINK_EXPIRED'; end if;
  if c.status <> 'Awaiting Approval' then raise exception 'CHANGE_NOT_AWAITING_APPROVAL'; end if;
  if p_decision = 'Approved' then
    insert into approval_snapshots(project_id, change_request_id, kind, snapshot_text, amount_usd, approved_at)
      values (c.project_id, c.id, 'change', p_snapshot_text, c.extra_cost_usd, p_decided_at);
    update change_requests set status = 'Approved', decided_at = p_decided_at, decline_note = null,
      approval_token = null, approval_token_expires_at = null where id = c.id;
  elsif p_decision = 'Declined' and length(trim(coalesce(p_decline_note, ''))) > 0 then
    update change_requests set status = 'Declined', declined_at = p_decided_at, decided_at = p_decided_at,
      decline_note = trim(p_decline_note), approval_token = null, approval_token_expires_at = null where id = c.id;
  else raise exception 'INVALID_DECISION'; end if;
  return p_decided_at;
end; $$;

create or replace function create_change_quote(p_change_id uuid, p_project_id uuid, p_title text, p_description text, p_cost numeric, p_days integer, p_token text, p_expires_at timestamptz)
returns uuid language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from projects where id = p_project_id and owner_id = auth.uid() and scope_approved_at is not null and archived = false) then raise exception 'PROJECT_NOT_READY'; end if;
  if length(trim(coalesce(p_title, ''))) = 0 or p_cost < 0 or p_days < 0 then raise exception 'INVALID_CHANGE'; end if;
  insert into change_requests(id, project_id, title, description, extra_cost_usd, extra_days, status, approval_token, approval_token_expires_at, initiated_by)
    values (p_change_id, p_project_id, trim(p_title), coalesce(p_description, ''), p_cost, p_days, 'Awaiting Approval', p_token, p_expires_at, 'freelancer');
  return p_change_id;
end; $$;

create or replace function requote_change(p_change_id uuid, p_title text, p_description text, p_cost numeric, p_days integer, p_token text, p_expires_at timestamptz)
returns void language plpgsql security definer set search_path = public as $$
begin
  update change_requests c set title = trim(coalesce(p_title, c.title)), description = coalesce(p_description, c.description),
    extra_cost_usd = coalesce(p_cost, c.extra_cost_usd), extra_days = coalesce(p_days, c.extra_days), status = 'Awaiting Approval',
    decline_note = null, declined_at = null, decided_at = null, approval_token = p_token, approval_token_expires_at = p_expires_at
  where c.id = p_change_id and c.status in ('Draft Quote', 'Declined')
    and exists (select 1 from projects p where p.id = c.project_id and p.owner_id = auth.uid() and p.scope_approved_at is not null);
  if not found then raise exception 'CHANGE_NOT_REQUOTABLE'; end if;
end; $$;

create or replace function create_client_change_request(p_project_id uuid, p_scope_token text, p_title text, p_description text)
returns uuid language plpgsql security definer set search_path = public as $$
declare new_id uuid;
begin
  if not exists (select 1 from projects where id = p_project_id and scope_token = p_scope_token and scope_approved_at is not null and scope_token_expires_at > now() and archived = false) then raise exception 'INVALID_CLIENT_LINK'; end if;
  if length(trim(coalesce(p_title, ''))) = 0 then raise exception 'INVALID_CHANGE'; end if;
  insert into change_requests(project_id, title, description, status, initiated_by)
    values (p_project_id, trim(p_title), coalesce(p_description, ''), 'Draft Quote', 'client') returning id into new_id;
  return new_id;
end; $$;

create or replace function create_project_invoice(p_project_id uuid, p_tax_percent numeric)
returns table(id uuid, number text) language plpgsql security definer set search_path = public as $$
declare p projects%rowtype; inv_id uuid; subtotal numeric(12,2); line_count integer;
begin
  if p_tax_percent < 0 or p_tax_percent > 100 then raise exception 'INVALID_TAX'; end if;
  select * into p from projects where id = p_project_id and owner_id = auth.uid() for update;
  if not found then raise exception 'NOT_FOUND'; end if;
  if p.scope_approved_at is null then raise exception 'SCOPE_NOT_APPROVED'; end if;
  if exists (select 1 from invoices where project_id = p.id and status = 'Unpaid') then raise exception 'UNPAID_INVOICE_EXISTS'; end if;
  select count(*) into line_count from (
    select 1 where not exists (select 1 from invoice_lines where project_id = p.id and source_kind = 'scope')
    union all select 1 from change_requests c where c.project_id = p.id and c.status = 'Approved' and not exists (select 1 from invoice_lines l where l.source_change_request_id = c.id)
  ) billable;
  if line_count = 0 then raise exception 'NOTHING_TO_INVOICE'; end if;
  insert into invoices(project_id, subtotal_usd, tax_percent, total_usd) values (p.id, 0, p_tax_percent, 0) returning invoices.id into inv_id;
  insert into invoice_lines(invoice_id, project_id, source_kind, description, amount_usd)
    select inv_id, p.id, 'scope', 'Original scope', p.base_price_usd
    where not exists (select 1 from invoice_lines where project_id = p.id and source_kind = 'scope');
  insert into invoice_lines(invoice_id, project_id, source_kind, source_change_request_id, description, amount_usd)
    select inv_id, p.id, 'change', c.id, c.title, c.extra_cost_usd from change_requests c
    where c.project_id = p.id and c.status = 'Approved' and not exists (select 1 from invoice_lines l where l.source_change_request_id = c.id);
  select coalesce(sum(amount_usd * quantity), 0) into subtotal from invoice_lines where invoice_id = inv_id;
  update invoices set subtotal_usd = subtotal, total_usd = round(subtotal * (1 + p_tax_percent / 100), 2) where invoices.id = inv_id;
  update projects set status = 'Ready to Invoice', updated_at = now() where projects.id = p.id;
  return query select i.id, i.number from invoices i where i.id = inv_id;
end; $$;

create or replace function mark_invoice_paid(p_invoice_id uuid, p_paid_by text, p_paid_at timestamptz)
returns uuid language plpgsql security definer set search_path = public as $$
declare inv invoices%rowtype; outstanding integer;
begin
  select i.* into inv from invoices i join projects p on p.id = i.project_id where i.id = p_invoice_id and p.owner_id = auth.uid() for update;
  if not found then raise exception 'NOT_FOUND'; end if;
  if inv.status <> 'Unpaid' then raise exception 'INVOICE_NOT_UNPAID'; end if;
  update invoices set status = 'Paid', paid_at = p_paid_at, paid_by = left(trim(coalesce(p_paid_by, '')), 200) where id = inv.id;
  select count(*) into outstanding from invoices where project_id = inv.project_id and status = 'Unpaid';
  if outstanding = 0 then update projects set status = 'Completed', updated_at = now() where id = inv.project_id; end if;
  return inv.project_id;
end; $$;

revoke all on function approve_scope(uuid, text, timestamptz, text) from public, anon, authenticated;
revoke all on function decide_change(uuid, text, text, text, timestamptz, text) from public, anon, authenticated;
revoke all on function create_client_change_request(uuid, text, text, text) from public, anon, authenticated;
grant execute on function approve_scope(uuid, text, timestamptz, text) to service_role;
grant execute on function decide_change(uuid, text, text, text, timestamptz, text) to service_role;
grant execute on function create_client_change_request(uuid, text, text, text) to service_role;
grant execute on function create_change_quote(uuid, uuid, text, text, numeric, integer, text, timestamptz) to authenticated;
grant execute on function requote_change(uuid, text, text, numeric, integer, text, timestamptz) to authenticated;
grant execute on function create_project_invoice(uuid, numeric) to authenticated;
grant execute on function mark_invoice_paid(uuid, text, timestamptz) to authenticated;
