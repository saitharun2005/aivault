"use client";
// Filterable tool list with infinite scroll. Filters live in the URL so they can be shared.
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Grid, ToolCard } from "./cards";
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
      <div className="glass mb-6 grid gap-3 rounded-card p-4 md:grid-cols-4">
        <input data-search className="field" aria-label="Search" placeholder="Name or tag" value={filters.q} onChange={(e) => set("q", e.target.value)} />
        <select className="field" aria-label="Category" value={filters.category} onChange={(e) => set("category", e.target.value)}>
          <option value="">All categories</option>
          {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
        </select>
        <select className="field" aria-label="Pricing" value={filters.pricing} onChange={(e) => set("pricing", e.target.value)}>
          <option value="">Any pricing</option>
          {["Free", "Freemium", "Paid", "Open source"].map((p) => <option key={p}>{p}</option>)}
        </select>
        <select className="field" aria-label="Platform" value={filters.platform} onChange={(e) => set("platform", e.target.value)}>
          <option value="">Any platform</option>
          {PLATFORMS.map((p) => <option key={p}>{p}</option>)}
        </select>
        <select className="field" aria-label="Sort by" value={sort} onChange={(e) => set("sort", e.target.value)}>
          <option value="">Best match</option><option value="az">Name A to Z</option><option value="new">Newest first</option><option value="free">Free tier first</option>
        </select>
        <fieldset className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm md:col-span-3">
          <legend className="sr-only">Features</legend>
          {toggles.map(([key, label]) => (
            <label key={key} className="flex items-center gap-2">
              <input type="checkbox" checked={filters[key]} onChange={(e) => set(key, e.target.checked ? "1" : "")} className="size-4 accent-primary" />
              {label}
            </label>
          ))}
        </fieldset>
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
