-- Payment readiness metadata for the anti-ghosting trust layer.
alter table projects add column if not exists deposit_amount_usd numeric(12,2) check (deposit_amount_usd is null or deposit_amount_usd >= 0);
alter table projects add column if not exists deposit_due_at timestamptz;
alter table projects add column if not exists deposit_paid_at timestamptz;
alter table projects add column if not exists final_payment_due_at timestamptz;
alter table projects add column if not exists payment_plan_label text;

comment on column projects.deposit_paid_at is 'Set by the freelancer when the deposit is received; this is tracking, not payment verification.';
