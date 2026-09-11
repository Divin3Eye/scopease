export const STATUSES = [
  "Draft",
  "Awaiting Approval",
  "Active",
  "Ready to Invoice",
  "Completed",
] as const;
export const PLAN_LABELS = { free: "Starter", pro: "Pro" } as const;
export type Plan = keyof typeof PLAN_LABELS;
export type ProjectStatus = (typeof STATUSES)[number];

export const CHANGE_STATUSES = [
  "Draft Quote",
  "Awaiting Approval",
  "Approved",
  "Declined",
] as const;

export type Project = {
  id: string;
  owner_id: string;
  client_name: string;
  client_email: string;
  scope_text: string;
  base_price_usd: number;
  currency: "USD";
  revisions_included: number;
  revisions_used: number;
  status: ProjectStatus;
  scope_token: string | null;
  scope_token_expires_at: string | null;
  scope_approved_at: string | null;
  archived: boolean;
  created_at: string;
  deposit_amount_usd?: number | null;
  deposit_due_at?: string | null;
  deposit_paid_at?: string | null;
  final_payment_due_at?: string | null;
  payment_plan_label?: string | null;
};

// Keep the shared project projection in one place so pages cannot silently
// drift apart as the project model grows.
export const PROJECT_SELECT =
  "id, owner_id, client_name, client_email, scope_text, base_price_usd, currency, revisions_included, revisions_used, status, scope_token, scope_token_expires_at, scope_approved_at, archived, created_at, deposit_amount_usd, deposit_due_at, deposit_paid_at, final_payment_due_at, payment_plan_label";

export type ChangeRequest = {
  id: string;
  project_id: string;
  title: string;
  description: string;
  extra_cost_usd: number;
  extra_days: number;
  status: (typeof CHANGE_STATUSES)[number];
  decline_note: string | null;
  approval_token: string | null;
  approval_token_expires_at: string | null;
  decided_at: string | null;
  declined_at?: string | null;
  initiated_by?: "freelancer" | "client";
  created_at: string;
};

export type Invoice = {
  id: string;
  project_id: string;
  number: string;
  subtotal_usd: number;
  tax_percent: number;
  total_usd: number;
  status: "Unpaid" | "Paid";
  paid_at: string | null;
  paid_by: string | null;
  razorpay_link: string | null;
};

export type InvoiceLine = {
  id: string;
  invoice_id: string;
  project_id: string;
  source_kind: "scope" | "change";
  source_change_request_id: string | null;
  description: string;
  amount_usd: number;
  quantity: number;
};

export const fmtUSD = (n: number | string) =>
  `$${Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
