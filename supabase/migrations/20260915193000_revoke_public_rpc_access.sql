revoke execute on function public.consume_abuse_rate_limit(text, text, integer, integer) from anon, authenticated;
grant execute on function public.consume_abuse_rate_limit(text, text, integer, integer) to service_role;

revoke execute on function public.create_change_quote(uuid, uuid, text, text, numeric, integer, text, timestamptz) from anon;
revoke execute on function public.create_project_invoice(uuid, numeric) from anon;
revoke execute on function public.mark_invoice_paid(uuid, text, timestamptz) from anon;
revoke execute on function public.requote_change(uuid, text, text, numeric, integer, text, timestamptz) from anon;

revoke execute on function public.rls_auto_enable() from anon, authenticated, service_role;
