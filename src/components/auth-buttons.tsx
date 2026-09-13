"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LogOut } from "lucide-react";
import { createBrowser } from "@/lib/supabase-browser";

export function SignOutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  return (
    <button
      disabled={loading}
      onClick={async () => {
        setLoading(true);
        const supabase = createBrowser();
        await supabase.auth.signOut();
        router.push("/");
        router.refresh();
      }}
      className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-2xl px-3.5 text-sm font-semibold text-[#4d5650] transition hover:bg-[#fbf8f2] hover:text-[#17221d] disabled:cursor-not-allowed disabled:opacity-60"
    >
      <LogOut className="h-3.5 w-3.5" />
      {loading ? "Signing out…" : "Sign out"}
    </button>
  );
}
