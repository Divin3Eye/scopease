"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import UpgradeWall from "@/components/upgrade-wall";

export default function NewProjectButton({
  blocked,
  href = "/projects/new",
  className,
  children,
}: {
  blocked: boolean;
  href?: string;
  className?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);

  if (!blocked) {
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    );
  }

  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>
        {children}
      </button>
      <UpgradeWall open={open} onClose={() => setOpen(false)} />
    </>
  );
}
