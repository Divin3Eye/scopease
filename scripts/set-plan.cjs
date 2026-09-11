// Explicit, server-side plan assignment for local/admin use. Never use this
// script with production credentials unless that is an intentional operation.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { createClient } = require("@supabase/supabase-js");

const args = Object.fromEntries(process.argv.slice(2).reduce((pairs, value, index, values) => {
  if (value.startsWith("--")) pairs.push([value.slice(2), values[index + 1]]);
  return pairs;
}, []));
const email = args.email?.trim().toLowerCase();
const plan = args.plan;
if (!email || !["free", "pro"].includes(plan)) throw new Error("Usage: npm run admin:set-plan -- --email user@example.com --plan free|pro");
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const service = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !service) throw new Error("Refusing to run: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required.");

(async () => {
  const admin = createClient(url, service, { auth: { persistSession: false } });
  const { data: users, error: lookupError } = await admin.auth.admin.listUsers({ perPage: 1000 });
  if (lookupError) throw lookupError;
  const user = users.users.find((candidate) => candidate.email?.toLowerCase() === email);
  if (!user) throw new Error("No account found for that email.");
  const { error } = await admin.from("profiles").upsert({ id: user.id, email: user.email, plan });
  if (error) throw error;
  console.log(`Plan updated: ${plan === "pro" ? "Pro" : "Starter"}.`);
})().catch((error) => { console.error(`PLAN UPDATE FAILED: ${error.message}`); process.exit(1); });
