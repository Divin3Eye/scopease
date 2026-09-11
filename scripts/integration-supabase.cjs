// Disposable database integration test. Run only against a dedicated Supabase test project.
// Required: TEST_SUPABASE_URL, TEST_SUPABASE_ANON_KEY, TEST_SUPABASE_SERVICE_ROLE_KEY,
// and TEST_SUPABASE_CONFIRM=run-disposable-test.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { createClient } = require("@supabase/supabase-js");
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { createHash, randomUUID } = require("crypto");

const { TEST_SUPABASE_URL: url, TEST_SUPABASE_ANON_KEY: anon, TEST_SUPABASE_SERVICE_ROLE_KEY: service, TEST_SUPABASE_CONFIRM: confirm } = process.env;
if (!url || !anon || !service || confirm !== "run-disposable-test") {
  throw new Error("Refusing to run. Supply dedicated TEST_SUPABASE_* credentials and TEST_SUPABASE_CONFIRM=run-disposable-test.");
}

const admin = createClient(url, service, { auth: { persistSession: false } });
const stamp = Date.now();
const password = `Scopease-${stamp}-Aa!`;
const userIds = [];
const fail = (message) => { throw new Error(message); };
async function required(result, label) { if (result.error) fail(`${label}: ${result.error.message}`); return result.data; }
async function expectsError(result, code, label) {
  if (!result.error || !result.error.message.includes(code)) fail(`${label}: expected ${code}, got ${result.error?.message ?? "success"}`);
}
const tokenHash = (token) => createHash("sha256").update(token).digest("hex");

(async () => {
  try {
    const email = `scopease-test-${stamp}@example.test`;
    const otherEmail = `scopease-other-${stamp}@example.test`;
    const ownerAuth = await required(await admin.auth.admin.createUser({ email, password, email_confirm: true }), "create owner");
    const otherAuth = await required(await admin.auth.admin.createUser({ email: otherEmail, password, email_confirm: true }), "create other owner");
    userIds.push(ownerAuth.user.id, otherAuth.user.id);
    const owner = createClient(url, anon, { auth: { persistSession: false } });
    const other = createClient(url, anon, { auth: { persistSession: false } });
    await required(await owner.auth.signInWithPassword({ email, password }), "owner login");
    await required(await other.auth.signInWithPassword({ email: otherEmail, password }), "other login");
    await required(await owner.from("profiles").upsert({ id: ownerAuth.user.id, email }), "owner profile");
    await required(await other.from("profiles").upsert({ id: otherAuth.user.id, email: otherEmail }), "other profile");
    const project = await required(await owner.from("projects").insert({ owner_id: ownerAuth.user.id, client_name: "Integration client", client_email: "client@example.test", scope_text: "Integration scope", base_price_usd: 1000, revisions_included: 2 }).select().single(), "project");

    // Verified approval invariants: the bearer token identifies an invitation,
    // but the database still requires an authenticated, matching actor.
    const mismatchToken = `verified-mismatch-${randomUUID()}`;
    const expiredToken = `verified-expired-${randomUUID()}`;
    const revokedToken = `verified-revoked-${randomUUID()}`;
    const invitationRows = [
      { project_id: project.id, intended_email: "client@example.test", token_hash: tokenHash(mismatchToken), scope_version: "scope-v1", expires_at: new Date(Date.now() + 86400000).toISOString() },
      { project_id: project.id, intended_email: "client@example.test", token_hash: tokenHash(expiredToken), scope_version: "scope-v1", expires_at: new Date(Date.now() - 1000).toISOString() },
      { project_id: project.id, intended_email: "client@example.test", token_hash: tokenHash(revokedToken), scope_version: "scope-v1", expires_at: new Date(Date.now() + 86400000).toISOString(), revoked_at: new Date().toISOString() },
    ];
    const invitations = await required(await admin.from("approval_invitations").insert(invitationRows).select("id, token_hash"), "verified invitations");
    const anonymous = createClient(url, anon, { auth: { persistSession: false } });
    await expectsError(await anonymous.rpc("approve_verified_scope", { p_invitation_id: invitations[0].id, p_actor: otherAuth.user.id, p_approved_at: new Date().toISOString(), p_snapshot_text: "anonymous" }), "permission", "anonymous verified approval");
    await expectsError(await admin.rpc("approve_verified_scope", { p_invitation_id: invitations[0].id, p_actor: otherAuth.user.id, p_approved_at: new Date().toISOString(), p_snapshot_text: "mismatch" }), "INVITATION_MISMATCH", "mismatched verified invitation");
    await expectsError(await admin.rpc("approve_verified_scope", { p_invitation_id: invitations[1].id, p_actor: ownerAuth.user.id, p_approved_at: new Date().toISOString(), p_snapshot_text: "expired" }), "INVITATION_INVALID", "expired verified invitation");
    await expectsError(await admin.rpc("approve_verified_scope", { p_invitation_id: invitations[2].id, p_actor: ownerAuth.user.id, p_approved_at: new Date().toISOString(), p_snapshot_text: "revoked" }), "INVITATION_INVALID", "revoked verified invitation");
    const hiddenInvitations = await required(await other.from("approval_invitations").select("id").eq("id", invitations[0].id), "cross-client invitation RLS read");
    if (hiddenInvitations.length) fail("RLS exposed another client's approval invitation.");
    const audit = await required(await admin.from("approval_audit_log").insert({ invitation_id: invitations[0].id, project_id: project.id, actor_user_id: ownerAuth.user.id, event_type: "invite_created", scope_version: "scope-v1" }).select("id").single(), "audit record");
    await expectsError(await admin.from("approval_audit_log").update({ details: { tampered: true } }).eq("id", audit.id), "APPROVAL_AUDIT_IMMUTABLE", "immutable approval audit");

    const scopeToken = `scope-${randomUUID()}`;
    await required(await owner.from("projects").update({ scope_token: scopeToken, scope_token_expires_at: new Date(Date.now() - 1000).toISOString(), status: "Awaiting Approval" }).eq("id", project.id), "set expired scope token");
    await expectsError(await admin.rpc("approve_scope", { p_project_id: project.id, p_token: scopeToken, p_approved_at: new Date().toISOString(), p_snapshot_text: "expired" }), "LINK_EXPIRED", "expired scope");
    await required(await owner.from("projects").update({ scope_token_expires_at: new Date(Date.now() + 86400000).toISOString() }).eq("id", project.id), "refresh scope token");
    await required(await admin.rpc("approve_scope", { p_project_id: project.id, p_token: scopeToken, p_approved_at: new Date().toISOString(), p_snapshot_text: "scope proof" }), "approve scope");
    await expectsError(await admin.rpc("approve_scope", { p_project_id: project.id, p_token: scopeToken, p_approved_at: new Date().toISOString(), p_snapshot_text: "replay" }), "ALREADY_APPROVED", "scope replay");

    const changeId = randomUUID(); const changeToken = `change-${randomUUID()}`;
    await required(await owner.rpc("create_change_quote", { p_change_id: changeId, p_project_id: project.id, p_title: "Extra page", p_description: "Integration change", p_cost: 250, p_days: 2, p_token: changeToken, p_expires_at: new Date(Date.now() + 86400000).toISOString() }), "quote change");
    await required(await admin.rpc("decide_change", { p_change_id: changeId, p_token: changeToken, p_decision: "Approved", p_decline_note: "", p_decided_at: new Date().toISOString(), p_snapshot_text: "change proof" }), "approve change");
    await expectsError(await admin.rpc("decide_change", { p_change_id: changeId, p_token: changeToken, p_decision: "Approved", p_decline_note: "", p_decided_at: new Date().toISOString(), p_snapshot_text: "replay" }), "LINK_REPLACED", "change replay");
    await expectsError(await owner.rpc("requote_change", { p_change_id: changeId, p_title: "Changed", p_description: "", p_cost: 1, p_days: 1, p_token: `x-${randomUUID()}`, p_expires_at: new Date(Date.now() + 86400000).toISOString() }), "CHANGE_NOT_REQUOTABLE", "approved change mutation");

    await required(await admin.rpc("create_client_change_request", { p_project_id: project.id, p_scope_token: scopeToken, p_title: "Client request", p_description: "Please add this" }), "client request");
    const clientChange = await required(await admin.from("change_requests").select("status").eq("project_id", project.id).eq("initiated_by", "client").single(), "client request state");
    if (clientChange.status !== "Draft Quote") fail("Client request was not created as Draft Quote.");

    const invoice = await required(await owner.rpc("create_project_invoice", { p_project_id: project.id, p_tax_percent: 10 }).single(), "invoice");
    const lines = await required(await admin.from("invoice_lines").select("id").eq("invoice_id", invoice.id), "invoice lines");
    if (lines.length !== 2) fail(`Expected two immutable invoice lines, received ${lines.length}.`);
    await expectsError(await owner.rpc("create_project_invoice", { p_project_id: project.id, p_tax_percent: 0 }), "UNPAID_INVOICE_EXISTS", "invoice idempotency");
    await expectsError(await other.rpc("create_project_invoice", { p_project_id: project.id, p_tax_percent: 0 }), "NOT_FOUND", "cross-owner invoice");
    const invisible = await required(await other.from("projects").select("id").eq("id", project.id), "cross-owner RLS read");
    if (invisible.length) fail("RLS exposed another owner's project.");
    await required(await owner.rpc("mark_invoice_paid", { p_invoice_id: invoice.id, p_paid_by: "integration test", p_paid_at: new Date().toISOString() }), "mark paid");
    const finalProject = await required(await admin.from("projects").select("status").eq("id", project.id).single(), "final project");
    if (finalProject.status !== "Completed") fail(`Expected Completed project, got ${finalProject.status}.`);
    console.log("PASS: approval expiry/replay, change immutability, client request, invoice idempotency/lines, RLS, payment completion.");
  } finally {
    await Promise.all(userIds.map((id) => admin.auth.admin.deleteUser(id)));
  }
})().catch((error) => { console.error(`INTEGRATION FAIL: ${error.message}`); process.exit(1); });
