-- Qualify columns in the table-returning RPC: output column `id` otherwise shadows SQL columns in PL/pgSQL.
create or replace function create_project_invoice(p_project_id uuid, p_tax_percent numeric)
returns table(id uuid, number text) language plpgsql security definer set search_path = public as $$
declare project_row projects%rowtype; inv_id uuid; subtotal numeric(12,2); line_count integer;
begin
  if p_tax_percent < 0 or p_tax_percent > 100 then raise exception 'INVALID_TAX'; end if;
  select * into project_row from projects p where p.id = p_project_id and p.owner_id = auth.uid() for update;
  if not found then raise exception 'NOT_FOUND'; end if;
  if project_row.scope_approved_at is null then raise exception 'SCOPE_NOT_APPROVED'; end if;
  if exists (select 1 from invoices i where i.project_id = project_row.id and i.status = 'Unpaid') then raise exception 'UNPAID_INVOICE_EXISTS'; end if;
  select count(*) into line_count from (
    select 1 where not exists (select 1 from invoice_lines l where l.project_id = project_row.id and l.source_kind = 'scope')
    union all select 1 from change_requests c where c.project_id = project_row.id and c.status = 'Approved' and not exists (select 1 from invoice_lines l where l.source_change_request_id = c.id)
  ) billable;
  if line_count = 0 then raise exception 'NOTHING_TO_INVOICE'; end if;
  insert into invoices(project_id, subtotal_usd, tax_percent, total_usd) values (project_row.id, 0, p_tax_percent, 0) returning invoices.id into inv_id;
  insert into invoice_lines(invoice_id, project_id, source_kind, description, amount_usd)
    select inv_id, project_row.id, 'scope', 'Original scope', project_row.base_price_usd
    where not exists (select 1 from invoice_lines l where l.project_id = project_row.id and l.source_kind = 'scope');
  insert into invoice_lines(invoice_id, project_id, source_kind, source_change_request_id, description, amount_usd)
    select inv_id, project_row.id, 'change', c.id, c.title, c.extra_cost_usd from change_requests c
    where c.project_id = project_row.id and c.status = 'Approved' and not exists (select 1 from invoice_lines l where l.source_change_request_id = c.id);
  select coalesce(sum(l.amount_usd * l.quantity), 0) into subtotal from invoice_lines l where l.invoice_id = inv_id;
  update invoices i set subtotal_usd = subtotal, total_usd = round(subtotal * (1 + p_tax_percent / 100), 2) where i.id = inv_id;
  update projects p set status = 'Ready to Invoice', updated_at = now() where p.id = project_row.id;
  return query select i.id, i.number from invoices i where i.id = inv_id;
end; $$;
