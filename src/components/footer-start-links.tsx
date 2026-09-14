"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createBrowser } from "@/lib/supabase-browser";

export default function FooterStartLinks({ initialUserEmail }: { initialUserEmail: string | null }) {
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
      <ul className="mt-2.5 space-y-2.5 text-sm">
        <li><Link className="text-white/65 transition hover:text-white" href="/dashboard">Dashboard</Link></li>
        <li><Link className="text-white/65 transition hover:text-white" href="/projects/new">New project</Link></li>
        <li><Link className="text-white/65 transition hover:text-white" href="/account/settings">Account settings</Link></li>
      </ul>
    );
  }

  return (
    <ul className="mt-2.5 space-y-2.5 text-sm">
      <li><Link className="text-white/65 transition hover:text-white" href="/signup">Protect a project</Link></li>
      <li><Link className="text-white/65 transition hover:text-white" href="/login">Log in</Link></li>
    </ul>
  );
}
