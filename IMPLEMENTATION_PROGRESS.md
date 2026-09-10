# Launch integrity implementation checkpoint

Status: staging migration and disposable integration verification complete; no production deployment or git push has occurred.

Completed in this working tree:

- Added `supabase/migrations/20260909190000_launch_integrity.sql`.
- The migration adds explicit authenticated RLS policies, immutable approval snapshots and approved changes, transactional RPCs for approvals/changes/invoicing/payment, invoice line snapshots, billed-item uniqueness, invoice/payment state guards, and server-only grants for public-token RPCs.
- Routes for public approval/decision, quotes/re-quotes, invoices, and payment now use those RPCs. Project creation uses strict server validation. Signed scope links can submit a client-originated Draft Quote. Invoice views render immutable line snapshots.
- Verified: `npx tsc --noEmit` and `npm run build` both pass. Next 16 emits only the existing middleware-to-proxy deprecation warning.
- Applied staging migrations `20260909190000_launch_integrity.sql` and `20260909190100_fix_invoice_rpc.sql` using a process-scoped database URL that was cleared immediately after execution. The second migration fixes a column-name ambiguity found by the first disposable integration run.
- Staging preflight and the rerun of the disposable integration flow passed: expiry, scope/change replay prevention, approved-change immutability, client-originated request creation, immutable invoice lines, duplicate-invoice prevention, cross-owner RLS, and payment completion.
- Added `scripts/integration-supabase.cjs` and `npm run test:integration`. It requires explicit `TEST_SUPABASE_*` process environment variables plus `TEST_SUPABASE_CONFIRM=run-disposable-test`, creates/deletes disposable users, and cannot read `.env.local` or default to production. The checked-in command passed against the authorized staging environment. `supabase/.temp/` is ignored.
- Project detail now presents saved approval records and audit events as the proof record. Resend/nudge responses include verified-client email and WhatsApp copy; CI skips the disposable integration safely when dedicated test secrets are absent.
- Email delivery is centralized through a server-only Resend adapter for scope invites, nudges, change orders, and re-quotes; missing configuration never blocks prepared-copy fallback. `npm run launch:check` validates required deployment configuration without printing secrets.

Remaining implementation sequence:

1. Before production deployment, apply both staging-validated migrations to the production Supabase database, then run the same disposable integration flow there only with explicit authorization.
2. Wire `npm run test:integration` into CI with credentials for a dedicated test project (never production).
3. Run lint after deciding whether to repair its known pre-existing unrelated violations.

Important: do not deploy the route refactor before applying the migration, because it depends on the RPCs and `invoice_lines` table.
