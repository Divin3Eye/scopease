PRD
# Product Requirements Document (PRD)  
**Product Name - Scopease (Scopease.com - domain not bought yet)


**Working name for this PRD: Scopease**

**One-liner**  
A dead-simple tool that locks the original project scope with the client, turns every new request into a formal change order with price + timeline impact, and generates clean invoices only from approved work.

**Problem Statement (validated from Reddit + X)**  
Freelancers repeatedly lose money and energy because:  
- Scope lives in WhatsApp/email and is never formal  
- Clients add “just one small thing” that becomes dozens of hours  
- Conversations about extra cost feel awkward → freelancers absorb the work  
- Invoicing becomes messy and delayed  
- Documents are scattered everywhere  

Real signals from Reddit (r/freelance, r/Freelancers, r/freelancing, r/FreelanceProgramming) and X:  
- Multiple people calculating thousands of dollars lost to unbilled scope creep  
- Heavy preference for simple private links over forcing clients into Notion/Trello  
- Desire for automatic change-order + invoice flow so the conversation becomes process-driven instead of personal  

---

### Goals

**Primary Goal**  
Help freelancers stop losing money to scope creep and make the “extra cost” conversation painless.

**Success Metrics (first 90 days)**
- 100+ freelancers create at least 1 project
- 10+ paying users (~5-10% conversion)
- Average time from change request → client approval < 48 hours
- Users report reduced unpaid work

---

### Target Users

**Primary**  
Solo freelancers (designers, developers, writers, marketers, consultants) who work project-based and hate awkward money conversations.

**Secondary**  
Small agencies (2–5 people) who want a lightweight process without heavy project management tools.

---

### Core Features – Full Scope

#### MVP (Ship this weekend / next 7–10 days)

1. **Project Creation**
   - Create project with client name + email
   - Write original scope (plain text + optional bullet list)
   - Set base price in USD only (MVP single-currency; Indian users pay INR equivalent via Razorpay UPI at checkout)
   - Included revisions counter (e.g. 2 included; exceeding it auto-suggests a change order)

2. **Client Approval Link**
   - Magic public link (signed token, no login required for client)
   - Client sees original scope + price
   - One-click “I Approve This Scope” with timestamp
   - On approval → frozen PDF snapshot of approved scope saved (legal proof, immutable)
   - Clear text: “Anything after this approval will be quoted separately”
   - Nudge: freelancer can one-click resend via WhatsApp/email if client goes silent; link expires after 14 days

3. **Change Request Flow**
   - Freelancer or client can log a new request
   - Freelancer adds estimated extra cost (USD) + extra time
   - Client gets a new approval link for that specific change (WhatsApp-shareable with OG preview: title + price + days)
   - Client can Approve or Decline with note → declined returns to freelancer as Draft Quote for re-quote
   - Once approved → timestamped, becomes a billable line item (immutable, included in frozen snapshot)

4. **Invoice Generation**
   - One-click generate invoice from original scope + all approved changes
   - Auto invoice numbering (INV-001, INV-002…) + optional GST/tax % field
   - Clean PDF or simple web invoice
   - Manual “Mark as Paid” for MVP (log who + when)
   - Razorpay payment link later (UPI + cards + international — global default, no Stripe)

5. **Basic Dashboard**
   - List of projects with status (Draft / Awaiting Approval / Active / Ready to Invoice / Completed)
   - View all change requests and their approval status

6. **Auth & Multi-project**
   - Email magic-link or simple Google login for freelancers
   - Free tier: 1 active project only (archive to start new)

#### Phase 2 (after first 20–30 users)

- Automatic payment reminders
- WhatsApp / email notifications for client approvals
- Templates for common services (web design, content writing, etc.)
- Simple client portal showing progress
- Basic expense tracking per project
- Export for accountants

#### Phase 3 (only if traction)

- Full multi-currency support (beyond USD)
- Team seats for small agencies
- AI that suggests “is this out of scope?” based on original contract
- Integrations (Google Drive, Notion, Slack)
- Automated change-order email templates

---

### Later Stage Features - (After Main Stuff)

- Full project management (tasks, time tracking, Gantt)
- Complex CRM
- Accounting features
- Mobile native apps
- White-labeling
- Advanced analytics

---

### User Flows (MVP)

**Freelancer Flow**
1. Sign up → Create project → Write scope (USD) → Send approval link to client
2. Client approves → frozen snapshot saved → Project becomes Active (if silent → one-click nudge, 14-day expiry)
3. Client asks for something new → Log change request → Send new approval link
4. Client approves → billable item added / Client declines with note → back to Draft Quote → re-quote → Generate updated invoice when ready

**Client Flow**
1. Receive simple link (no login)
2. Read scope → Click Approve (timestamped, frozen copy saved)
3. Later receive change request link → Approve or Decline with note

---

### Technical Recommendations (Vibe Coding Friendly)

- Database + Auth: Supabase
- File storage (PDFs): Supabase Storage
- Payments (Phase 2): Razorpay only — global default (UPI + cards + international). No Stripe.
- Pricing currency: USD only in MVP (Indians pay INR equivalent via Razorpay UPI)
- Hosting: Vercel
- Emails: Resend or Supabase Edge Functions

Keep everything as simple as possible. No over-engineering.

---

### Pricing (Start Simple)

- **Free**: 1 active project, basic features (archive to start new)
- **Pro**: $10–19/month or $99/year → unlimited projects + change requests + invoice generation (USD globally; INR equivalent via Razorpay UPI for India)
- Optional: Lifetime deal at $79 early on for cash + feedback

Charge from day one on the Pro plan.

---

### Go-to-Market (First 30 Days)

1. Ship ugly MVP
2. Value-first in r/freelance, r/Freelancers, r/indiehackers, Indie Hackers forum (answer 10 scope-creep threads, drop link only on request — avoid promo bans)
3. X thread: “I got tired of losing money to ‘just one more thing’ so I built this”
4. Offer free Pro for first 20 users who give feedback  
5. Collect testimonials and iterate hard on the approval + change request flow  

---

### Risks & Mitigations

| Risk | Mitigation |
|------|----------|
| Clients ignore the links | Make the link extremely simple + send via WhatsApp/email with clear benefit |
| Freelancers still feel awkward | Pre-written messages + “process” language |
| Feature creep on our side | Stick strictly to MVP for first version |
| Low willingness to pay | Start free + clear ROI messaging (“stop losing $X per project”) |

---