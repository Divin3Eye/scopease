# Scopease Architecture Notes

## Current shape

Scopease is a Next.js App Router application backed by Supabase. Server-rendered pages read the authenticated session from Supabase SSR cookies. Client components handle interactive forms and call route handlers under `src/app/api`. Route handlers validate input, enforce same-origin/body/rate protections, perform user or token authorization, and then call Supabase tables or database functions. Resend and Razorpay are server-side integrations; secrets are never intended for browser code.

## Main data flow

1. A freelancer signs in and reaches `/dashboard`.
2. The dashboard loads owner projects and approved client projects, then filters the result in the browser.
3. Project creation validates the request, checks the plan and abuse limits, inserts the project, creates a hashed approval invitation, writes an audit record, and attempts the Resend email.
4. A client opens `/a/[token]`. The server verifies the invitation, then the client authenticates with the invited email before approval.
5. Approval, change decisions, invoices, and payment state are committed through protected Postgres functions or server-authorized mutations. Immutable snapshots and audit records preserve the proof trail.
6. Project messaging authorizes either the owner or an approved client and currently refreshes by polling.
7. Razorpay webhooks verify their signature before updating the associated invoice or subscription state.

## Boundaries and ownership

- `src/app/**/page.tsx`: route composition and server-side data loading.
- `src/app/api/**/route.ts`: HTTP boundary, authentication, validation, abuse controls, and integration orchestration.
- `src/lib`: shared configuration, Supabase clients, token security, validation, email/payment adapters, and project access queries.
- `src/components`: browser-only interaction and presentation.
- `supabase/schema.sql` and `supabase/migrations`: persistence constraints, RLS, immutable records, and transactional business invariants.
- `scripts` and `.github/workflows`: smoke checks and disposable integration verification.

## Improvements made in this audit

- Centralized public URL parsing and construction in `src/lib/config.ts`, avoiding slightly different environment handling across security, token, and email flows.
- Centralized owner and approved-client project lookup in `src/lib/project-repository.ts`, keeping authorization predicates consistent and avoiding broad project reads in the resend path.
- Added shared HTTP response helpers in `src/lib/api.ts` for the remaining route-handler cleanup.
- Made persistent abuse-limit decisions atomic per action/key and removed anonymous execution from privileged RPCs.
- Added Supabase Realtime delivery for project messages, retaining polling as a fallback when a client cannot subscribe under its RLS context.
- Kept existing behavior, permissions, limits, and response messages intact.

## Critical risks to address next

1. The in-memory limiter in `src/lib/security.ts` is per server instance, so it is not a global limit on a multi-instance deployment. Important mutations now use the atomic persistent limiter; generic request protection still needs a managed edge limiter for global enforcement.
2. Dashboard and project detail queries are not paginated. Large accounts will eventually pay for large response payloads and browser filtering.
3. Project chat now prefers Supabase Realtime and polls every 2.5 seconds as a fallback. The client-side RLS model should be revisited if approved clients need direct Realtime subscriptions rather than the current server-authorized fallback.
4. Email delivery is synchronous with the mutation. A successful database write followed by a provider outage requires retry/outbox semantics to avoid manual recovery.
5. Several pages intentionally use the service-role client after application-level token/email checks. This is a sensitive boundary; every privileged query must keep its narrow projection and authorization check adjacent to the query.
6. Database functions using `security definer` need periodic review of `EXECUTE` grants and `search_path`. The privileged RPCs audited in this pass now have explicit role grants; public functions should be callable only where the product flow truly requires anonymous access.
7. Error handling is not yet uniform across all routes, and raw provider/database messages can be more detailed than the public API needs. A typed error taxonomy would improve observability without leaking internals.

## Refactoring sequence

1. Introduce typed repositories for projects, changes, invoices, and messages; return `{ data, error }` consistently and keep projections beside the repository method.
2. Add cursor pagination to project and message reads before the product grows materially.
3. Replace burst-sensitive count-then-insert limiting with one atomic Postgres function or a managed edge limiter, then add concurrency tests.
4. Add an email outbox with idempotency keys and retries; keep the current synchronous fallback during migration.
5. Move chat refresh to Supabase Realtime with polling as a degraded fallback.
6. Add route-level integration tests for every privileged route and a small error-contract test suite.
