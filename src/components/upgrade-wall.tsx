"use client";

import { useEffect, useState } from "react";
import { Button, Notice } from "@/components/ui";
import { logProductEvent } from "@/lib/log-event";
import { startProCheckout } from "@/lib/start-pro-checkout";

export default function UpgradeWall({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setError("");
    void logProductEvent("upgrade_wall_shown");
  }, [open]);

  if (!open) return null;

  async function goPro() {
    setLoading(true);
    setError("");
    await logProductEvent("upgrade_wall_click");
    try {
      await startProCheckout();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to start Pro checkout.");
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#101613]/45 p-4" role="dialog" aria-modal="true" aria-labelledby="upgrade-wall-title">
      <div className="w-full max-w-md rounded-[28px] border border-[rgba(23,34,29,.09)] bg-[#fbf8f2] p-6 shadow-[0_4px_10px_rgba(23,34,29,.05),0_26px_64px_rgba(23,34,29,.18)]">
        <h2 id="upgrade-wall-title" className="text-2xl font-semibold text-[#17221d]">
          Your free project is in use.
        </h2>
        <p className="mt-3 text-sm leading-6 text-[#4d5650]">
          Free covers one project. Pro gives you unlimited projects, change orders and full approval history — $12/month, cancel anytime.
        </p>
        {error && (
          <div className="mt-4">
            <Notice tone="error">{error}</Notice>
          </div>
        )}
        <div className="mt-6 flex flex-wrap gap-2">
          <Button type="button" loading={loading} onClick={goPro} className="rounded-xl bg-[#315cff] px-5 hover:bg-[#2447c9]">
            Go Pro
          </Button>
          <Button type="button" variant="secondary" onClick={onClose} className="rounded-xl">
            Not now
          </Button>
        </div>
      </div>
    </div>
  );
}
