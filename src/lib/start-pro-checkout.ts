export async function startProCheckout() {
  const response = await fetch("/api/billing/pro", { method: "POST" });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || typeof data.url !== "string") {
    throw new Error(typeof data.error === "string" ? data.error : "Unable to start Razorpay checkout.");
  }
  window.location.href = data.url;
}
