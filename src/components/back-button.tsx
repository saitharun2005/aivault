"use client";
// "Back" on every page except the home page.
import { ArrowLeft } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

export function BackButton() {
  const path = usePathname();
  const router = useRouter();
  // Counts pages opened inside the site, so "Back" never throws you out of it.
  const visited = useRef(0);
  useEffect(() => { visited.current += 1; }, [path]);
  if (path === "/") return null;

  function back() {
    if (visited.current > 1) return router.back();
    // Opened directly from a link or search: go one level up.
    router.push(path.split("/").slice(0, -1).join("/") || "/");
  }

  return (
    <button type="button" onClick={back} className="mt-4 inline-flex min-h-10 items-center gap-1.5 rounded-full border border-line px-4 text-sm text-muted hover:text-fg">
      <ArrowLeft className="size-4" aria-hidden /> Back
    </button>
  );
}
