create index if not exists approval_audit_actor_idx on public.approval_audit_log(actor_user_id);
create index if not exists approval_audit_change_idx on public.approval_audit_log(change_request_id);
create index if not exists approval_audit_project_idx on public.approval_audit_log(project_id);
create index if not exists approval_snapshots_change_idx on public.approval_snapshots(change_request_id);
create index if not exists dashboard_notifications_creator_idx on public.dashboard_notifications(created_by);
create index if not exists invoice_lines_change_idx on public.invoice_lines(source_change_request_id);
create index if not exists project_messages_author_idx on public.project_messages(author_user_id);

drop policy if exists profile_select_own on public.profiles;
create policy profile_select_own on public.profiles for select to authenticated
  using ((select auth.uid()) = id);
drop policy if exists profile_insert_own on public.profiles;
create policy profile_insert_own on public.profiles for insert to authenticated
  with check ((select auth.uid()) = id);
drop policy if exists profile_update_own on public.profiles;
create policy profile_update_own on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

drop policy if exists project_owner on public.projects;
create policy project_owner on public.projects for all to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

drop policy if exists change_owner_read on public.change_requests;
create policy change_owner_read on public.change_requests for select to authenticated
  using (exists (select 1 from public.projects p where p.id = project_id and p.owner_id = (select auth.uid())));
drop policy if exists invoice_owner on public.invoices;
create policy invoice_owner on public.invoices for select to authenticated
  using (exists (select 1 from public.projects p where p.id = project_id and p.owner_id = (select auth.uid())));
drop policy if exists invoice_line_owner on public.invoice_lines;
create policy invoice_line_owner on public.invoice_lines for select to authenticated
  using (exists (select 1 from public.invoices i join public.projects p on p.id = i.project_id where i.id = invoice_id and p.owner_id = (select auth.uid())));
drop policy if exists snapshot_owner_read on public.approval_snapshots;
create policy snapshot_owner_read on public.approval_snapshots for select to authenticated
  using (exists (select 1 from public.projects p where p.id = project_id and p.owner_id = (select auth.uid())));
