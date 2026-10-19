"use client";

import { useEffect, useState } from "react";
import { Button, Notice } from "@/components/ui";
import { startProCheckout } from "@/lib/start-pro-checkout";

export default function UpgradeProButton({ autoStart = false }: { autoStart?: boolean }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function startCheckout() {
    setLoading(true);
    setError("");
    try {
      await startProCheckout();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to start Razorpay checkout.");
      setLoading(false);
    }
  }

  useEffect(() => {
    if (autoStart) void startCheckout();
    // Start checkout once when arriving from /signup?plan=pro.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart]);

  return (
    <div className="space-y-2">
      <Button type="button" loading={loading} onClick={startCheckout} className="rounded-xl bg-[#315cff] px-5 hover:bg-[#2447c9]">
        Upgrade to Pro
      </Button>
      {error && <Notice tone="error">{error}</Notice>}
    </div>
  );
}
