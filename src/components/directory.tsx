"use client";
// Filterable tool list with infinite scroll. Filters live in the URL so they can be shared.
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Grid, ToolCard } from "./cards";
import { Chips } from "./chips";
import { Button, Empty } from "./ui";
import { useTools } from "@/hooks/use-tools";
import { searchTools, type Filters } from "@/lib/search";
import { PLATFORMS, type Category, type Tool } from "@/lib/types";

const PAGE = 12;
const toggles = [["free", "Has free tier"], ["paid", "Has paid plan"], ["open", "Open source"], ["api", "API"], ["nologin", "No login"]] as const;

// `first` comes with the page; the full list loads just after.
export function Directory({ first, total, categories }: { first: Tool[]; total: number; categories: Category[] }) {
  const params = useSearchParams();
  // Load everything when the visitor filters, or once the page has settled.
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    const go = () => setSettled(true);
    const timer = setTimeout(go, 2500);
    const events = ["scroll", "pointerdown", "keydown"];
    events.forEach((e) => addEventListener(e, go, { once: true, passive: true }));
    return () => { clearTimeout(timer); events.forEach((e) => removeEventListener(e, go)); };
  }, []);
  const full = useTools(settled || params.size > 0);
  const ready = full.length > 0;
  const tools = ready ? full : first;
  const [limit, setLimit] = useState(PAGE);
  // Extra filters start open when a shared link already uses one.
  const [more, setMore] = useState(() => ["platform", "sort", ...toggles.map(([k]) => k)].some((k) => params.has(k)));
  const sentinel = useRef<HTMLDivElement>(null);

  const filters: Filters = {
    q: params.get("q") ?? "",
    category: params.get("category") ?? "",
    pricing: params.get("pricing") ?? "",
    platform: params.get("platform") ?? "",
  };
  for (const [key] of toggles) filters[key] = params.get(key) === "1";
  const sort = params.get("sort") ?? "";
  const results = searchTools(tools, filters);
  const filtering = Object.values(filters).some(Boolean) || sort !== "";
  const count = ready ? results.length : total;
  if (sort === "az") results.sort((a, b) => a.name.localeCompare(b.name));
  if (sort === "new") results.sort((a, b) => b.launched.localeCompare(a.launched));
  if (sort === "free") results.sort((a, b) => Number(b.freeTier) - Number(a.freeTier));

  function set(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    // Updates the URL without asking the server again.
    window.history.replaceState(null, "", `?${next}`);
    setLimit(PAGE);
  }

  // Show more cards when the bottom marker scrolls into view.
  useEffect(() => {
    const node = sentinel.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setLimit((n) => n + PAGE), { rootMargin: "300px" });
    observer.observe(node);
    return () => observer.disconnect();
  }, [results.length, limit]);

  return (
    <>
      <div className="glass mb-6 space-y-3 rounded-card p-4">
        <input data-search className="field" aria-label="Search" placeholder="Name or tag" value={filters.q} onChange={(e) => set("q", e.target.value)} />
        <Chips label="Category" options={[["", "All"], ...categories.map((c) => [c.slug, c.name] as [string, string])]} value={filters.category ?? ""} onChange={(v) => set("category", v)} />
        <Chips label="Pricing" options={[["", "Any"], ...["Free", "Freemium", "Paid", "Open source"].map((p) => [p, p] as [string, string])]} value={filters.pricing ?? ""} onChange={(v) => set("pricing", v)} />
        <button type="button" className="text-sm font-medium text-link" aria-expanded={more} onClick={() => setMore(!more)}>{more ? "Fewer filters" : "More filters: platform, sort, features"}</button>
        <div className={more ? "space-y-3" : "hidden"}>
        <Chips label="Platform" options={[["", "Any"], ...PLATFORMS.map((p) => [p, p] as [string, string])]} value={filters.platform ?? ""} onChange={(v) => set("platform", v)} />
        <Chips label="Sort by" options={[["", "Best match"], ["az", "A to Z"], ["new", "Newest"], ["free", "Free tier first"]]} value={sort} onChange={(v) => set("sort", v)} />
        <div role="group" aria-label="Features" className="flex flex-wrap items-center gap-2">
          <span className="w-full text-xs text-muted sm:w-20 sm:shrink-0">Features</span>
          {toggles.map(([key, label]) => (
            <button key={key} type="button" aria-pressed={Boolean(filters[key])} onClick={() => set(key, filters[key] ? "" : "1")} className="chip">{label}</button>
          ))}
        </div>
        </div>
      </div>
      <p className="mb-4 text-sm text-muted" role="status">{!ready && filtering ? "Searching all tools" : `${count} ${count === 1 ? "tool" : "tools"}`}</p>
      <h2 className="sr-only">Results</h2>
      {!ready && filtering ? null : results.length ? (
        <Grid>{results.slice(0, limit).map((t) => <ToolCard key={t.slug} tool={t} />)}</Grid>
      ) : (
        <Empty>No tools match these filters. Remove one, or <a href="/submit" className="text-link underline">submit a tool</a>.</Empty>
      )}
      {limit < results.length && (
        <div ref={sentinel} className="mt-8 text-center">
          <Button variant="outline" onClick={() => setLimit(limit + PAGE)}>Show more</Button>
        </div>
      )}
    </>
  );
}
