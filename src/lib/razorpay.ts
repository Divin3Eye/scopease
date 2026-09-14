import crypto from "node:crypto";

type RazorpayCustomer = {
  name?: string | null;
  email?: string | null;
};

type CreatePaymentLinkInput = {
  referenceId: string;
  amount: number;
  customer: RazorpayCustomer;
  description: string;
  callbackUrl: string;
  notes?: Record<string, string>;
};

type RazorpayPaymentLink = {
  id: string;
  short_url?: string;
};

export function razorpayConfig() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  const currency = process.env.RAZORPAY_CURRENCY;
  return {
    keyId,
    keySecret,
    currency,
    configured: Boolean(keyId && keySecret && currency),
  };
}

export async function createRazorpayPaymentLink(input: CreatePaymentLinkInput) {
  const config = razorpayConfig();
  if (!config.configured) {
    throw new Error("Razorpay is not configured yet. Add RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, and RAZORPAY_CURRENCY.");
  }

  const response = await fetch("https://api.razorpay.com/v1/payment_links", {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${config.keyId}:${config.keySecret}`).toString("base64")}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: Math.round(input.amount * 100),
      currency: config.currency,
      accept_partial: false,
      reference_id: input.referenceId,
      description: input.description,
      customer: {
        name: input.customer.name ?? undefined,
        email: input.customer.email ?? undefined,
      },
      notify: {
        email: true,
        sms: false,
      },
      reminder_enable: true,
      callback_url: input.callbackUrl,
      callback_method: "get",
      notes: {
        source: "scopease",
        ...input.notes,
      },
    }),
  });

  const payload = (await response.json().catch(() => null)) as RazorpayPaymentLink | { error?: { description?: string } } | null;
  if (!response.ok) {
    const description = payload && "error" in payload ? payload.error?.description : null;
    throw new Error(description ?? "Could not create Razorpay payment link.");
  }
  if (!payload || !("id" in payload) || !payload.short_url) throw new Error("Razorpay did not return a payment link.");
  return payload;
}

export function verifyRazorpayWebhookSignature(body: string, signature: string | null) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret || !signature) return false;
  const digest = crypto.createHmac("sha256", secret).update(body).digest("hex");
  return crypto.timingSafeEqual(Buffer.from(digest), Buffer.from(signature));
}
