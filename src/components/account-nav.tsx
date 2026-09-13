"use client";

import Link from "next/link";
import { Settings } from "lucide-react";
import { useEffect, useState } from "react";
import { createBrowser } from "@/lib/supabase-browser";

export default function AccountNav({ initialUserEmail }: { initialUserEmail: string | null }) {
  const [userEmail, setUserEmail] = useState(initialUserEmail);

  useEffect(() => {
    const supabase = createBrowser();
    supabase.auth.getUser().then(({ data }) => setUserEmail(data.user?.email ?? null));
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserEmail(session?.user.email ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  if (userEmail) {
    return (
      <Link
        href="/account/settings"
        aria-label="Account settings"
        className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-2xl border border-[rgba(23,34,29,.12)] bg-white px-3.5 text-sm font-semibold text-[#17221d] transition hover:border-[#315cff]/40 hover:text-[#315cff]"
      >
        <Settings className="h-3.5 w-3.5" /> Settings
      </Link>
    );
  }

  return (
    <>
      <Link
        href="/signup"
        className="hidden min-h-10 items-center rounded-2xl bg-[#17221d] px-[18px] text-[15px] font-semibold text-white shadow-[0_10px_24px_rgba(23,34,29,.14)] transition hover:bg-[#101613] sm:inline-flex"
      >
        Create account
      </Link>
      <Link
        href="/login"
        className="ml-1 inline-flex min-h-10 items-center rounded-2xl border border-[rgba(23,34,29,.16)] bg-[#fbf8f2] px-[18px] text-[15px] font-semibold text-[#17221d] transition hover:border-[#17221d]"
      >
        Log in
      </Link>
    </>
  );
}
