"use client";
// A line at the top the moment a link is clicked, so the site never feels stuck.
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export function NavProgress() {
  const path = usePathname();
  const [busy, setBusy] = useState(false);
  useEffect(() => setBusy(false), [path]);
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const a = (e.target as HTMLElement).closest("a");
      if (!a || a.target || a.origin !== location.origin || a.pathname === location.pathname || a.pathname.startsWith("/api/")) return;
      setBusy(true);
    }
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  return busy ? <div aria-hidden className="nav-progress fixed inset-x-0 top-0 z-[90] h-1 bg-primary" /> : null;
}
