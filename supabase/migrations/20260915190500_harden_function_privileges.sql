-- Keep privileged business functions callable by the app's authenticated
-- routes, but never expose them as anonymous Data API operations.
revoke all on function public.consume_abuse_rate_limit(text, text, integer, integer) from public;
grant execute on function public.consume_abuse_rate_limit(text, text, integer, integer) to service_role;

revoke all on function public.create_change_quote(uuid, uuid, text, text, numeric, integer, text, timestamptz) from public;
grant execute on function public.create_change_quote(uuid, uuid, text, text, numeric, integer, text, timestamptz) to authenticated, service_role;

revoke all on function public.create_project_invoice(uuid, numeric) from public;
grant execute on function public.create_project_invoice(uuid, numeric) to authenticated, service_role;

revoke all on function public.mark_invoice_paid(uuid, text, timestamptz) from public;
grant execute on function public.mark_invoice_paid(uuid, text, timestamptz) to authenticated, service_role;

revoke all on function public.requote_change(uuid, text, text, numeric, integer, text, timestamptz) from public;
grant execute on function public.requote_change(uuid, text, text, numeric, integer, text, timestamptz) to authenticated, service_role;

revoke all on function public.rls_auto_enable() from public;

alter function public.check_free_tier() set search_path = public, pg_temp;
alter function public.forbid_approval_snapshot_mutation() set search_path = public, pg_temp;
alter function public.protect_approved_change() set search_path = public, pg_temp;
alter function public.protect_approved_scope() set search_path = public, pg_temp;
alter function public.forbid_approval_audit_mutation() set search_path = public, pg_temp;
alter function public.forbid_project_message_mutation() set search_path = public, pg_temp;
