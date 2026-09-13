const required = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
  "APPROVAL_TOKEN_SECRET",
  "NEXT_PUBLIC_APP_URL",
];
const missing = required.filter((key) => !process.env[key] || process.env[key].includes("paste-"));
const resend = ["RESEND_API_KEY", "RESEND_FROM_EMAIL"];
const razorpay = ["RAZORPAY_KEY_ID", "RAZORPAY_KEY_SECRET", "RAZORPAY_CURRENCY", "RAZORPAY_WEBHOOK_SECRET"];
if (missing.length) {
  console.error(`Missing required launch configuration: ${missing.join(", ")}`);
  process.exit(1);
}
console.log("Required launch configuration is present.");
console.log(`Resend email delivery: ${resend.every((key) => process.env[key]) ? "configured" : "fallback copy only"}.`);
console.log(`Razorpay payment links: ${razorpay.every((key) => process.env[key]) ? "configured" : "manual payment tracking only"}.`);
console.log("Before launch, verify Supabase Auth redirects, production migrations, and the final public domain.");
