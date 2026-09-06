# Scopease Frontend Overhaul — Agent Brief (loops until polished)

## Ground rules
- Work ONLY in `D:\Projects\Scopease` root. NEVER touch: `PRD.txt`, `PLAN.md`, `.env.local`, `supabase/`, `smoke-test.cjs`.
- Backend is FROZEN: do not change `src/app/api/**`, `src/lib/tokens.ts`, `src/lib/supabase.ts`, `src/lib/types.ts`, or any data logic. You may restyle pages and add UI components, but every button must keep calling the same API endpoints with the same payloads.
- Deps already installed: next, tailwind v4, @supabase/*, jsonwebtoken. You MAY add: `lucide-react`, `framer-motion`, `clsx` (run npm install yourself). No other deps without need. No shadcn full setup (too heavy) — hand-rolled Tailwind components in `src/components/` instead.
- After every pass: `npm run build` must be clean. Fix all errors yourself.

## What to build
1. **Landing page at `/`** (replace current home): modern SaaS landing — sticky nav, hero with headline "Stop losing money to 'just one more thing'", subcopy, CTA (Open dashboard / Create project), social-proof strip, "How it works" (4 steps: lock scope → approve → change orders → invoice), feature cards (approval links, change orders, invoices, dashboard), pricing (Free vs Pro $10–19/mo, $99/yr, $79 lifetime early-bird), FAQ (4–5 Qs), footer. Responsive mobile→desktop.
2. **App UI polish** (keep all flows working): dashboard, new project, project detail, approval pages (`/a`, `/c`), invoice view, login. Consistent design system: light theme, near-black text, ONE accent color (lime-500 #84CC16) + neutral zincs, rounded-xl cards, consistent buttons/inputs/badges, status pills with distinct colors for the 5 statuses + 4 change states, empty states, loading/disabled states on all action buttons.
3. **Design system file**: `src/components/ui.tsx` (Button, Card, Input, Badge/StatusPill, EmptyState, PageHeader) + `src/app/globals.css` theme tokens. All pages must use it.
4. OG/social meta on landing + keep existing OG metadata on `/a` and `/c` pages.

## Loop protocol (do at least 3 passes)
- Pass 1: components + landing + restyle all pages, build clean.
- Pass 2: self-review every page (read your own code): fix spacing/typography/responsive issues, add empty/loading/error states you missed, unify anything inconsistent. Build clean.
- Pass 3: final polish — micro-interactions (framer-motion hero + button taps), mobile check (read classes for md: coverage), a11y basics (labels, contrast, focus states). Build clean.
- Then report: file list, what changed per pass, build status, and 3 screenshots-worth description of key pages (or actual screenshots if you can take them via the dev server).

## Verify before finishing
- `npm run build` clean, `git status` shows only intended files, no secrets added, no api/lib logic changed (`git diff --stat src/app/api src/lib` must be empty except nothing).
