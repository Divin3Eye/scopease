"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { Loader2 } from "lucide-react";
import { Notice } from "@/components/ui";
import { createBrowser } from "@/lib/supabase-browser";

const VALID_OTP_TYPES = ["signup", "magiclink", "recovery", "email_change", "email"] as const;
type OtpType = (typeof VALID_OTP_TYPES)[number];

function CallbackInner() {
  const router = useRouter();
  const params = useSearchParams();
  const [error, setError] = useState("");
  const supabase = useMemo(() => createBrowser(), []);

  useEffect(() => {
    (async () => {
      const next = params.get("next") ?? "/dashboard";
      const fail = (msg: string) => {
        setError(msg);
        setTimeout(() => router.replace(`/login?error=${encodeURIComponent(msg)}&next=${encodeURIComponent(next)}`), 1200);
      };

      try {
        // 1) Implicit flow (#access_token=...): set the session explicitly so
        // the cookie-backed SSR client can read it on the next server render.
        if (typeof window !== "undefined" && window.location.hash.includes("access_token")) {
          const hashParams = new URLSearchParams(window.location.hash.slice(1));
          const accessToken = hashParams.get("access_token");
          const refreshToken = hashParams.get("refresh_token");
          if (!accessToken || !refreshToken) return fail("callback_failed");
          const { data, error: err } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });
          if (err || !data.user) return fail(err?.message ?? "callback_failed");
        } else if (params.get("code")) {
          // 2) PKCE flow (?code=...): needs the verifier stored in THIS
          // browser when the link was requested.
          const { data, error: err } = await supabase.auth.exchangeCodeForSession(
            params.get("code")!
          );
          if (err || !data.user) return fail(err?.message ?? "callback_failed");
        } else if (params.get("token_hash")) {
          // 3) Token-hash flow (?token_hash=...&type=...): works cross-device.
          const rawType = params.get("type") ?? "magiclink";
          const type: OtpType = (VALID_OTP_TYPES as readonly string[]).includes(rawType)
            ? (rawType as OtpType)
            : "magiclink";
          const { data, error: err } = await supabase.auth.verifyOtp({
            type,
            token_hash: params.get("token_hash")!,
          });
          if (err || !data.user) return fail(err?.message ?? "callback_failed");
        } else {
          return fail("no_code");
        }

        // Ensure a profiles row so RLS + project creation work on first login.
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (user) {
          await supabase
            .from("profiles")
            .upsert({ id: user.id, email: user.email }, { onConflict: "id" });
        }
        router.replace(next);
      } catch (e) {
        fail(e instanceof Error ? e.message : "callback_failed");
      }
    })();
  }, [params, router, supabase]);

  return (
    <div className="mx-auto max-w-md space-y-4 pt-10 text-center">
      {error ? (
        <Notice tone="error">{error}</Notice>
      ) : (
        <p className="inline-flex items-center gap-2 text-sm text-zinc-600">
          <Loader2 className="h-4 w-4 animate-spin" /> Signing you in…
        </p>
      )}
    </div>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense>
      <CallbackInner />
    </Suspense>
  );
}
