-- Scopease Phase 1 MVP base schema — run this first, then every file in supabase/migrations/ in order.
-- Requires: Supabase Auth enabled (Google + Magic Link), Storage bucket `snapshots` (private)

-- Profiles (1 row per freelancer, mirrors auth.users)
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  plan text not null default 'free' check (plan in ('free','pro')),
  created_at timestamptz default now()
);

-- Projects — USD-only MVP, Free = 1 active project enforced by app + this partial index helper
create table if not exists projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references profiles(id) on delete cascade,
  client_name text not null,
  client_email text not null,
  scope_text text not null,
  base_price_usd numeric(12,2) not null check (base_price_usd >= 0),
  currency text not null default 'USD' check (currency = 'USD'),
  revisions_included int not null default 2,
  revisions_used int not null default 0,
  status text not null default 'Draft'
    check (status in ('Draft','Awaiting Approval','Active','Ready to Invoice','Completed')),
  scope_token text,                       -- signed JWT for client approval link
  scope_token_expires_at timestamptz,     -- 14-day expiry
  scope_approved_at timestamptz,
  archived boolean not null default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create index if not exists projects_owner_idx on projects(owner_id);

-- Change requests — re-quote loop: Declined -> back to 'Draft Quote'
create table if not exists change_requests (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  title text not null,
  description text default '',
  extra_cost_usd numeric(12,2) not null default 0 check (extra_cost_usd >= 0),
  extra_days int not null default 0 check (extra_days >= 0),
  status text not null default 'Draft Quote'
    check (status in ('Draft Quote','Awaiting Approval','Approved','Declined')),
  decline_note text,
  approval_token text,                    -- signed JWT for this change
  approval_token_expires_at timestamptz,
  decided_at timestamptz,
  created_at timestamptz default now()
);
create index if not exists changes_project_idx on change_requests(project_id);

-- Invoices — auto-numbering via sequence, GST/tax %, Mark-as-Paid log
create sequence if not exists invoice_seq start 1;
create table if not exists invoices (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  number text not null unique default ('INV-' || lpad(nextval('invoice_seq')::text, 3, '0')),
  subtotal_usd numeric(12,2) not null default 0,
  tax_percent numeric(5,2) not null default 0,
  total_usd numeric(12,2) not null default 0,
  status text not null default 'Unpaid' check (status in ('Unpaid','Paid')),
  paid_at timestamptz,
  paid_by text,                           -- who logged the payment (Mark as Paid log)
  razorpay_link text,                     -- STUB in Phase 1, wired in Phase 2
  created_at timestamptz default now()
);
create index if not exists invoices_project_idx on invoices(project_id);

-- Approval snapshots — frozen immutable record of what client approved
create table if not exists approval_snapshots (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  change_request_id uuid references change_requests(id) on delete set null,
  kind text not null check (kind in ('scope','change')),
  snapshot_text text not null,            -- frozen copy (scope text or change summary)
  amount_usd numeric(12,2) not null default 0,
  approved_at timestamptz default now(),
  storage_path text                       -- PDF in `snapshots` bucket (Phase 1: text snapshot; PDF optional)
);
create index if not exists snapshots_project_idx on approval_snapshots(project_id);

-- Free tier: max 1 active (non-archived) project per free user — enforced by function
create or replace function check_free_tier() returns trigger as $$
begin
  if (select plan from profiles where id = NEW.owner_id) = 'free'
     and (select count(*) from projects where owner_id = NEW.owner_id and archived = false and id != NEW.id) >= 1
     and NEW.archived = false then
    raise exception 'FREE_TIER_LIMIT: archive your current project to start a new one';
  end if;
  return NEW;
end; $$ language plpgsql;

drop trigger if exists enforce_free_tier on projects;
create trigger enforce_free_tier before insert or update on projects
for each row execute function check_free_tier();

-- RLS
alter table profiles enable row level security;
alter table projects enable row level security;
alter table change_requests enable row level security;
alter table invoices enable row level security;
alter table approval_snapshots enable row level security;

create policy "own profile" on profiles for all using (auth.uid() = id);
create policy "own projects" on projects for all using (auth.uid() = owner_id);
create policy "own changes" on change_requests for all
  using (exists (select 1 from projects p where p.id = project_id and p.owner_id = auth.uid()));
create policy "own invoices" on invoices for all
  using (exists (select 1 from projects p where p.id = project_id and p.owner_id = auth.uid()));
create policy "own snapshots" on approval_snapshots for all
  using (exists (select 1 from projects p where p.id = project_id and p.owner_id = auth.uid()));

-- Public read for client approval links is done via service-role in API routes (token-verified), NOT via RLS.
