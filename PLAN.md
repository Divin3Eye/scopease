# Scopease — Launch Plan (Sept 6 → Nov 1)

> Target: live mini-SaaS on Nov 1. Stack: Next.js + Supabase (Auth+DB+Storage) + Vercel + Razorpay + Resend.

## Phases

### Phase 0 — Setup (Sept 6–8)
- Scaffold Next.js + Tailwind + Supabase client in D:\Projects\Scopease
- Supabase project, tables: projects, change_requests, invoices, approvals_snapshots
- Auth: Google + magic-link. Free tier = 1 active project enforced in DB + UI
- Deploy blank to Vercel (staging URL live)

### Phase 1 — MVP Core (Sept 9–20) ← CODER STARTS HERE
Source of truth: D:\Projects\Scopease\PRD.txt (fixed version)
1. Project creation: client name+email, scope text, price USD-only, revisions counter (default 2, exceeding auto-suggests change order)
2. Client approval link: signed token, no login, Approve w/ timestamp → frozen PDF snapshot saved to Supabase Storage, 14-day expiry, one-click WhatsApp/email resend + nudge
3. Change requests: log → quote USD+days → shareable link with OG preview → Approve (timestamped billable item) / Decline with note → Draft Quote re-quote loop
4. Invoices: one-click from scope + approved changes, auto-numbering INV-001…, GST/tax % field, clean PDF/web view, Mark as Paid (log who+when), Razorpay link stub (no charge yet)
5. Dashboard: statuses Draft / Awaiting Approval / Active / Ready to Invoice / Completed, list change requests + approval state
- Exit gate: full freelancer→client→invoice loop works on staging, USD-only, Razorpay NOT charged yet

### Phase 2 — Payments + Hardening (Sept 21–Oct 10)
- Razorpay integration (global default, UPI + cards + international, INR equivalent for India)
- Payment reminders, WhatsApp/email notifications via Resend
- Templates (web design, writing), client portal view, expense tracking, accountant export
- Security: signed tokens, expiry, rate limits. Bug bash.

### Phase 3 — Beta (Oct 11–20)
- 20 free Pro users, collect testimonials, fix approval + change-request friction
- Metrics: 100 projects created, 10 paying, approval <48h

### Phase 4 — Launch Prep (Oct 21–31)
- Landing page, pricing page ($10-19/mo, $99/yr, $79 lifetime early), docs
- Value-first Reddit/X content queued, launch Nov 1

## Rules for coder
- Read PRD.txt as spec. USD-only, Razorpay (never Stripe), Free = 1 active project.
- Keep it simple, no over-engineering. Commit often.
- Phase 1 only — do NOT build Phase 2/3 features yet.
