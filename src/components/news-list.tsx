"use client";
import { useState } from "react";
import { Chips } from "./chips";
import type { Headline } from "@/lib/news";

const age = (time: number) => {
  const hours = Math.max(1, Math.round((Date.now() - time) / 3600000));
  return hours < 24 ? `${hours}h ago` : `${Math.round(hours / 24)}d ago`;
};

export function NewsList({ items, limit }: { items: Headline[]; limit?: number }) {
  const [range, setRange] = useState("week");
  const since = Date.now() - 86400000;
  const shown = items.filter((h) => range !== "today" || h.time > since).slice(0, limit ?? items.length);
  return (
    <>
      <Chips label="Show" options={[["today", "Today"], ["week", "Latest"]]} value={range} onChange={setRange} />
      {shown.length === 0 && <p className="mt-4 text-sm text-muted">Nothing new in the last day. Choose Latest.</p>}
      <ul className="mt-2">
        {shown.map((h) => (
          <li key={h.url} className="border-t border-line first:border-0">
            <a href={h.url} target="_blank" rel="noopener noreferrer" className="row-hover -mx-2 block rounded-xl px-2 py-3">
              <span className="block text-sm font-medium">{h.title}</span>
              <span className="text-xs text-muted" suppressHydrationWarning>{h.source}, {age(h.time)}</span>
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}
