# Scopease Phase 1 MVP — Agent Build Brief

## Source of truth
- `D:\Projects\Scopease\PRD.txt` (full spec — read it first, follow the MVP section exactly)
- `D:\Projects\Scopease\PLAN.md` (Phase 1 only — do NOT build Phase 2/3 features)

## Working directory — READ THIS FIRST
- Work ONLY in the project root `D:\Projects\Scopease` (it contains PRD.txt, PLAN.md, AGENT_TASK.md, package.json, src/, public/, supabase/).
- There are NO other valid project dirs. If you see any other scaffold copy anywhere, IGNORE it — do not cd into it, do not build in it.
- Deps (@supabase/supabase-js, @supabase/ssr, jsonwebtoken) are already installed in root.

## Current file state (partially built — continue, don't restart)
- A fresh `create-next-app` scaffold (TypeScript, Tailwind, App Router, src/) was already copied to the project ROOT: `package.json`, `src/`, `public/`, configs.
- Leftover junk dirs: `scopease-tmp/` and `tmp-move/` — DELETE both (they contain duplicate scaffolds + node_modules).
- Already written in root: `supabase/schema.sql`, `.env.example`, `src/lib/{types,tokens,supabase}.ts`,
  `src/app/{layout,page,login,dashboard}/...`, `src/app/projects/new`, `src/app/projects/[id]/{page,actions}`,
  `src/app/a/[token]`, `src/app/c/[token]`, `src/app/invoices/[id]`. Reuse them; fix any bugs you find.
- LIKELY STILL MISSING — you must create: all API routes (`/api/projects`, `/api/projects/[id]/{approve-link,resend,approve,revision,archive}`,
  `/api/changes`, `/api/changes/[id]/{decision,requote}`, `/api/invoices`, `/api/invoices/[id]/pay`), then `npm run build` clean.
- After cleanup, run `npm install` in the root, then add: `@supabase/supabase-js @supabase/ssr`.

## Phase 1 scope (build all of this, nothing more)
1. **Project creation** — client name + email, scope text (+ bullet list), base price USD-only (label clearly "$ USD"), included-revisions counter (default 2; exceeding it auto-suggests creating a change order).
2. **Client approval link** — signed HMAC token URL (no login for client), shows scope + price, one-click "I Approve This Scope" with timestamp. On approval → save a frozen snapshot record (text snapshot in DB + note that PDF goes to Supabase Storage; actually write the snapshot file to Storage when env is configured, else store snapshot text in DB). Clear notice: "Anything after this approval will be quoted separately." Link expires after 14 days. Freelancer gets one-click resend (copy WhatsApp-ready message + mailto link) and a nudge action.
3. **Change requests** — freelancer or client logs request → freelancer adds extra cost USD + extra days → shareable approval link with OG meta preview (title + price + days) → client Approves (timestamped, becomes immutable billable line item) or Declines with note (returns to Draft Quote for re-quote loop).
4. **Invoices** — one-click generate from original scope + approved changes. Auto-numbering INV-001, INV-002… GST/tax % field. Clean web invoice view (print-to-PDF via print stylesheet). Manual "Mark as Paid" logging who + when. Razorpay = STUB ONLY (a disabled "Pay via Razorpay (coming in Phase 2)" button/placeholder — never implement charges, never use Stripe).
5. **Dashboard** — project list with exactly these 5 statuses: Draft / Awaiting Approval / Active / Ready to Invoice / Completed. Show change requests + approval state per project.
6. **Auth & gating** — Supabase Auth (magic-link + Google) for freelancers. Free tier = 1 active project max (enforce in UI + note the DB constraint). If Supabase env vars are absent, the app must still boot and show a clear "Supabase not configured" setup hint instead of crashing.

## Files to create
- `supabase/schema.sql` — tables: projects, change_requests, invoices, approval_snapshots (+ profiles). Include RLS basics, the 1-active-project rule as a comment + trigger if simple, invoice counter mechanism.
- `.env.example` — NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, APPROVAL_SECRET, NEXT_PUBLIC_APP_URL.
- `src/lib/` — supabase clients (browser/server), signed-token helper (HMAC, 14-day expiry), invoice numbering.
- `src/app/` routes — `/` dashboard, `/projects/new`, `/projects/[id]`, `/approve/[token]` (project approval), `/changes/[token]` (change approval w/ OG metadata), `/invoices/[id]`.
- Keep it simple, no over-engineering. Must `npm run build` cleanly.

## When done, report back EXACTLY in this format
1. What was built (per feature, 1 line each)
2. Full file list (created/modified)
3. How to run locally (commands)
4. What's stubbed (Razorpay etc.)
5. Exact next steps the USER must do manually: Supabase project setup (SQL to run, Auth providers to enable, Storage bucket to create) + Vercel deploy steps + env vars to set.
