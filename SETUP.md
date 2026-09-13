# Scopease — Phase 1 MVP: run locally + manual setup

## What was built (Phase 1)
Next.js 16 + Tailwind v4 + Supabase scaffold with the full freelancer→client→invoice loop:
- Project creation: client name+email, scope text, **USD-only**, revisions counter (default 2, over-limit banner auto-suggests a change order)
- Client approval link: verified client account, timestamp + saved approval record, “quoted separately” notice, short-lived invitation, regenerate/resend + WhatsApp share
- Change requests: log → quote USD+days → shareable link with OG preview (title + price + days) → Approve (billable + snapshot) / Decline-with-note → Draft Quote → re-quote loop
- Invoices: one-click from scope + approved changes, auto-numbering INV-001…, GST/tax % field, web view + print/PDF, Mark as Paid (logs who+when), optional Razorpay payment links
- Dashboard: 5 statuses (Draft / Awaiting Approval / Active / Ready to Invoice / Completed), change-request states, Free-tier 1-active-project guard (UI + DB trigger)

## Run locally
```bash
cd D:\Projects\Scopease
cp .env.example .env.local   # then fill in values (see below)
npm install
npm run dev                  # http://localhost:3000
```

## Manual setup YOU must do (cannot be automated from here)
1. **Supabase project** — https://supabase.com → New project → copy Project URL + `anon` key + `service_role` key into `.env.local`
   (NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY).
2. **Run database setup in order** — Supabase Dashboard → SQL Editor → paste `supabase/schema.sql` → Run. Then apply every file in `supabase/migrations/` in filename order (or `npx supabase db push --db-url "$SUPABASE_DB_URL"`). The launch migrations add hardened RLS, transactional approval/invoice RPCs, and immutable invoice lines; application routes depend on them.
3. **Storage bucket** — Storage → New bucket `snapshots` (private) only when PDF export is implemented. The current launch model stores immutable approval records in the database and does not claim to create PDFs.
4. **Auth** — Authentication → Providers → enable Email (magic link; confirm "Confirm email" ON if you want verified signups, either works with the `/auth/callback` route) + Google (add OAuth client ID/secret). Add these to Auth → URL Configuration → Redirect URLs: `http://localhost:3000/auth/callback` and `https://YOUR-VERCEL-URL/auth/callback`. Set Site URL to your Vercel URL in prod.
5. **Token secret** — generate (`openssl rand -base64 32`) → `APPROVAL_TOKEN_SECRET` in `.env.local` AND Vercel env. Set `NEXT_PUBLIC_APP_URL` to `http://localhost:3000` locally / your Vercel URL in prod.
6. **Vercel** — https://vercel.com → Add New Project → import repo/folder → add the 5 env vars above → Deploy.

## What's shipped in the MVP
- Approval invitations are bound to the intended client email and scope version, expire, and require a signed-in, email-verified client account.
- Project detail pages show immutable database-backed approval snapshots and audit events. These are the source of truth for proof records.

## Optional production integrations
- Razorpay payment links (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_CURRENCY`, and `RAZORPAY_WEBHOOK_SECRET`). Configure the Razorpay webhook URL as `https://app.scopease.xyz/api/webhooks/razorpay` and subscribe to `payment_link.paid`.
- Automated approval, change-order, and nudge email is supported when `RESEND_API_KEY` and `RESEND_FROM_EMAIL` are configured; copy/WhatsApp remains the safe fallback.

## What's stubbed (Phase 2)
- Snapshot PDFs (immutable database records now; use the invoice/project browser print flow to save a PDF until dedicated Storage-backed snapshot generation is added)

## Smoke test the loop
1. `/login` → magic link → `/projects/new` → create → Generate approval link
2. Open `/a/<token>` in incognito → Approve → project goes Active
3. Log a change request → open `/c/<token>` → Decline with note → Re-quote → Approve
4. Generate invoice (tax %) → open invoice → Mark as Paid → project Completed

## Dedicated Supabase integration test

Never point this test at production. After applying the migrations to a dedicated test project, provide credentials only through the process environment and run:

```bash
TEST_SUPABASE_URL=... TEST_SUPABASE_ANON_KEY=... TEST_SUPABASE_SERVICE_ROLE_KEY=... TEST_SUPABASE_CONFIRM=run-disposable-test npm run test:integration
```

The test creates and deletes two disposable Auth users. It verifies approval expiry/replay protection, approved-change immutability, client-originated requests, immutable invoice lines, duplicate-invoice prevention, RLS ownership isolation, and payment completion.

GitHub Actions runs this test only on `main` pushes and manually dispatched workflows, using the protected `supabase-test` environment. Configure its `TEST_SUPABASE_URL`, `TEST_SUPABASE_ANON_KEY`, `TEST_SUPABASE_SERVICE_ROLE_KEY`, and `TEST_SUPABASE_CONFIRM` secrets for a dedicated test project. Pull requests run typechecking and builds without database secrets.
Run `npm run launch:check` with the deployment environment loaded to validate required configuration without printing secret values.
