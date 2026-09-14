"use client";

import { useState } from "react";
import { Button, Notice } from "@/components/ui";

export default function UpgradeProButton() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function startCheckout() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/billing/pro", { method: "POST" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || typeof data.url !== "string") {
        setError(data.error ?? "Unable to start Razorpay checkout.");
        return;
      }
      window.location.href = data.url;
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-2">
      <Button type="button" loading={loading} onClick={startCheckout} className="rounded-xl bg-[#315cff] px-5 hover:bg-[#2447c9]">
        Upgrade to Pro
      </Button>
      {error && <Notice tone="error">{error}</Notice>}
    </div>
  );
}
