"use client";
// Free and paid tools kept apart, with a free option beside each paid tool.
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Grid, ToolCard, ToolIcon } from "./cards";
import { Chips } from "./chips";
import { Button, Card, Empty } from "./ui";
import { useTools } from "@/hooks/use-tools";
import { alternatives } from "@/data/alternatives";
import type { Category, Tool } from "@/lib/types";

type View = "free" | "plan" | "paid";
const inView: Record<View, (t: Tool) => boolean> = {
  free: (t) => t.pricing === "Free" || t.pricing === "Open source",
  plan: (t) => t.pricing === "Freemium",
  paid: (t) => t.pricing === "Paid",
};
const notes: Record<View, string> = {
  free: "Free to use or open source. Some open source tools need a capable computer or a server.",
  plan: "You can start free. Limits apply, and more costs money.",
  paid: "These need payment. Where we know a close option you can start for free, it is listed beside each one.",
};

export function PricingView({ categories }: { categories: Category[] }) {
  const wanted = useSearchParams().get("view");
  const [view, setView] = useState<View>(wanted === "plan" || wanted === "paid" ? wanted : "free");
  const [category, setCategory] = useState("");
  const [limit, setLimit] = useState(24);
  const tools = useTools(true);
  const bySlug = new Map(tools.map((t) => [t.slug, t]));
  const list = tools.filter(inView[view]);
  const used = categories.filter((c) => list.some((t) => t.category === c.slug));
  const shown = list.filter((t) => !category || t.category === category)
    // Paid tools that have an alternative come first.
    .sort((a, b) => (view === "paid" ? Number(!alternatives[a.slug]) - Number(!alternatives[b.slug]) : 0));

  return (
    <>
      <div className="glass space-y-3 rounded-card p-4">
        <Chips label="Price" options={[["free", "Free and open source"], ["plan", "Free plan"], ["paid", "Paid"]]} value={view}
          onChange={(v) => { setView(v as View); setCategory(""); setLimit(24); }} />
        <Chips label="Category" options={[["", "All"], ...used.map((c) => [c.slug, c.name] as [string, string])]} value={category}
          onChange={(v) => { setCategory(v); setLimit(24); }} />
      </div>
      <p className="my-4 text-sm text-muted">{notes[view]} {tools.length > 0 && `${shown.length} tools.`}</p>
      {tools.length === 0 ? <div className="h-64 animate-pulse rounded-card bg-primary/10" /> : shown.length === 0 ? <Empty>No tools here yet.</Empty> : view !== "paid" ? (
        <Grid>{shown.slice(0, limit).map((t) => <ToolCard key={t.slug} tool={t} />)}</Grid>
      ) : (
        <ul className="space-y-3">
          {shown.slice(0, limit).map((t) => (
            <li key={t.slug}>
              <Card className="grid items-center gap-4 md:grid-cols-2">
                <Link href={`/tools/${t.slug}`} className="row-hover flex items-center gap-3 rounded-xl p-2">
                  <ToolIcon tool={t} />
                  <span><span className="block font-semibold">{t.name} <span className="text-xs font-normal text-warning">Paid</span></span><span className="block text-sm text-muted">{t.description}</span></span>
                </Link>
                <div className="border-t border-line pt-3 md:border-t-0 md:border-l md:pt-0 md:pl-4">
                  {(alternatives[t.slug] ?? []).flatMap(([slug, why]) => {
                    const alt = bySlug.get(slug);
                    return alt ? [
                      <Link key={slug} href={`/tools/${slug}`} className="row-hover flex items-center gap-3 rounded-xl p-2">
                        <ToolIcon tool={alt} className="size-10 text-sm" />
                        <span><span className="block text-sm font-medium">{alt.name} <span className="text-xs text-link">{alt.pricing === "Freemium" ? "Free plan" : alt.pricing}</span></span><span className="block text-xs text-muted">{why}</span></span>
                      </Link>,
                    ] : [];
                  })}
                  {!alternatives[t.slug] && <p className="p-2 text-sm text-muted">No close free option listed yet.</p>}
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
      {limit < shown.length && <div className="mt-8 text-center"><Button variant="outline" onClick={() => setLimit(limit + 24)}>Show more</Button></div>}
    </>
  );
}
