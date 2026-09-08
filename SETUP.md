# Scopease — Phase 1 MVP: run locally + manual setup

## What was built (Phase 1)
Next.js 16 + Tailwind v4 + Supabase scaffold with the full freelancer→client→invoice loop:
- Project creation: client name+email, scope text, **USD-only**, revisions counter (default 2, over-limit banner auto-suggests a change order)
- Client approval link: signed JWT, no login, timestamp + frozen snapshot row, “quoted separately” notice, 14-day expiry, regenerate/resend + WhatsApp share
- Change requests: log → quote USD+days → shareable link with OG preview (title + price + days) → Approve (billable + snapshot) / Decline-with-note → Draft Quote → re-quote loop
- Invoices: one-click from scope + approved changes, auto-numbering INV-001…, GST/tax % field, web view + print/PDF, Mark as Paid (logs who+when), Razorpay STUBBED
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
2. **Run schema** — Supabase Dashboard → SQL Editor → paste `supabase/schema.sql` → Run (creates profiles/projects/change_requests/invoices/approval_snapshots + sequence + RLS + free-tier trigger).
3. **Storage bucket** — Storage → New bucket `snapshots` (private). Phase 1 stores frozen snapshots as DB rows; the bucket is for Phase-2 PDFs.
4. **Auth** — Authentication → Providers → enable Email (magic link; confirm "Confirm email" ON if you want verified signups, either works with the `/auth/callback` route) + Google (add OAuth client ID/secret). Add these to Auth → URL Configuration → Redirect URLs: `http://localhost:3000/auth/callback` and `https://YOUR-VERCEL-URL/auth/callback`. Set Site URL to your Vercel URL in prod.
5. **Token secret** — generate (`openssl rand -base64 32`) → `APPROVAL_TOKEN_SECRET` in `.env.local` AND Vercel env. Set `NEXT_PUBLIC_APP_URL` to `http://localhost:3000` locally / your Vercel URL in prod.
6. **Vercel** — https://vercel.com → Add New Project → import repo/folder → add the 5 env vars above → Deploy.

## What's stubbed (Phase 2)
- Razorpay payment link (`razorpay_link` column exists, invoice shows “not connected yet”)
- Actual email sending on resend (returns pre-filled subject/body + WhatsApp link instead; wire Resend in Phase 2)
- Snapshot PDFs (frozen text rows now; upload PDFs to `snapshots` bucket in Phase 2)

## Smoke test the loop
1. `/login` → magic link → `/projects/new` → create → Generate approval link
2. Open `/a/<token>` in incognito → Approve → project goes Active
3. Log a change request → open `/c/<token>` → Decline with note → Re-quote → Approve
4. Generate invoice (tax %) → open invoice → Mark as Paid → project Completed
