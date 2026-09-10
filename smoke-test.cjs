// Phase 1 smoke loop against production. Reads env from .env.local. No secrets hardcoded.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const fs = require("fs");
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { createClient } = require("@supabase/supabase-js");
const ENV = Object.fromEntries(
  fs.readFileSync("D:/Projects/Scopease/.env.local", "utf8").split("\n")
    .filter((l) => l.includes("=")).map((l) => { const i = l.indexOf("="); return [l.slice(0, i), l.slice(i + 1).trim()]; })
);
const BASE = process.env.BASE || "https://scopease.vercel.app";
const admin = createClient(ENV.NEXT_PUBLIC_SUPABASE_URL, ENV.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const log = (s, r, extra = "") => console.log(`${s}: ${r.status} ${extra}`);

(async () => {
  // 1. test freelancer (auto-confirmed) + sign in
  const email = `smoke+${Date.now()}@example.com`, password = "SmokeTest123!";
  const { data: u, error: e1 } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (e1) throw new Error("createUser: " + e1.message);
  const userClient = createClient(ENV.NEXT_PUBLIC_SUPABASE_URL, ENV.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  const { data: sess, error: e2 } = await userClient.auth.signInWithPassword({ email, password });
  if (e2) throw new Error("signIn: " + e2.message);
  const fullSession = { access_token: sess.session.access_token, refresh_token: sess.session.refresh_token, expires_at: sess.session.expires_at, expires_in: sess.session.expires_in, token_type: sess.session.token_type ?? "bearer", user: sess.session.user };
  const cookie = `sb-ktwrsauesjvlasmxfvqb-auth-token=base64-${Buffer.from(JSON.stringify(fullSession)).toString("base64url")}`;
  const authed = (url, opts = {}) => fetch(BASE + url, { ...opts, headers: { "Content-Type": "application/json", Cookie: cookie, ...(opts.headers || {}) } });
  const pub = (url, opts = {}) => fetch(BASE + url, { ...opts, headers: { "Content-Type": "application/json", ...(opts.headers || {}) } });

  // 2. create project
  let r = await authed("/api/projects", { method: "POST", body: JSON.stringify({ client_name: "Smoke Client", client_email: "client@smoke.test", scope_text: "- Landing page\n- Contact form", base_price_usd: 1500, revisions_included: 2 }) });
  let j = await r.json(); log("create project", r, j.id || j.error); const pid = j.id;

  // 3. approval link + client approve (public)
  r = await authed(`/api/projects/${pid}/approve-link`, { method: "POST" });
  j = await r.json(); log("approve link", r); const stok = j.url.split("/a/")[1];
  r = await pub(`/a/${stok}`); log("view approval page", r);
  r = await pub(`/api/projects/${pid}/approve`, { method: "POST", body: JSON.stringify({ token: stok }) });
  j = await r.json(); log("client approve", r, j.approved_at || j.error);

  // 4. change request + decline + requote + approve
  r = await authed("/api/changes", { method: "POST", body: JSON.stringify({ project_id: pid, title: "Extra blog page", description: "CMS blog", extra_cost_usd: 300, extra_days: 3 }) });
  j = await r.json(); log("log change", r); const ctok = j.url.split("/c/")[1];
  const { data: ch } = await admin.from("change_requests").select("id").eq("approval_token", ctok).single();
  r = await pub(`/c/${ctok}`); log("view change page", r);
  r = await pub(`/api/changes/${ch.id}/decision`, { method: "POST", body: JSON.stringify({ token: ctok, decision: "Declined", decline_note: "Too pricey, trim scope" }) });
  j = await r.json(); log("client decline", r, j.message || j.error);
  r = await authed(`/api/changes/${ch.id}/requote`, { method: "POST", body: JSON.stringify({ extra_cost_usd: 200 }) });
  j = await r.json(); log("re-quote", r); const ctok2 = j.url.split("/c/")[1];
  r = await pub(`/api/changes/${ch.id}/decision`, { method: "POST", body: JSON.stringify({ token: ctok2, decision: "Approved" }) });
  j = await r.json(); log("client approve change", r, j.decided_at || j.error);

  // 5. invoice + pay
  r = await authed("/api/invoices", { method: "POST", body: JSON.stringify({ project_id: pid, tax_percent: 18 }) });
  j = await r.json(); log("generate invoice", r, j.message || j.error); const iid = j.id;
  r = await authed(`/invoices/${iid}`); log("view invoice", r);
  r = await authed(`/api/invoices/${iid}/pay`, { method: "POST", body: JSON.stringify({ paid_by: "smoke tester" }) });
  j = await r.json(); log("mark paid", r, j.message || j.error);

  // 6. verify final state
  const { data: p } = await admin.from("projects").select("status").eq("id", pid).single();
  const { data: inv } = await admin.from("invoices").select("number,total_usd,status").eq("id", iid).single();
  const { count } = await admin.from("approval_snapshots").select("id", { count: "exact", head: true }).eq("project_id", pid);
  console.log(`FINAL project=${p.status} invoice=${inv.number} $${inv.total_usd} ${inv.status} snapshots=${count}`);

  // cleanup test user
  await admin.auth.admin.deleteUser(u.user.id);
  console.log("smoke user cleaned up");
})().catch((e) => { console.log("SMOKE FAIL: " + e.message); process.exit(1); });
