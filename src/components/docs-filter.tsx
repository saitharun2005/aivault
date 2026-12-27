"use client";
// "Find on this page": hides the tool sections that do not contain the typed words.
import { useState } from "react";

export function DocsFilter({ total }: { total: number }) {
  const [shown, setShown] = useState(total);

  function filter(value: string) {
    const words = value.toLowerCase().split(/\s+/).filter(Boolean);
    let count = 0;
    document.querySelectorAll<HTMLElement>("[data-entry]").forEach((section) => {
      const text = section.textContent?.toLowerCase() ?? "";
      section.hidden = !words.every((w) => text.includes(w));
      if (!section.hidden) count++;
    });
    setShown(count);
  }

  return (
    <div>
      <input type="search" className="field w-full" aria-label="Find a tool on this page" placeholder="Find a tool on this page" onChange={(e) => filter(e.target.value)} />
      <p className="mt-1 text-sm text-muted" role="status">Showing {shown} of {total}</p>
    </div>
  );
}
