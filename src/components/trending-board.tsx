"use client";
import { useState } from "react";
import { ToolRow } from "./cards";
import { Button, Card, Empty } from "./ui";
import { useList } from "@/hooks/use-data";
import { useTools } from "@/hooks/use-tools";

const periods = { Daily: 1, Weekly: 7, Monthly: 30 } as const;
const metrics = { "Most viewed": "views", "Most saved": "saves", "Most downloaded": "visits" } as const;
type Stat = { id: string; slug: string; day: string; views?: number; saves?: number; visits?: number };

export function TrendingBoard() {
  const tools = useTools(true);
  const [period, setPeriod] = useState<keyof typeof periods>("Weekly");
  const [metric, setMetric] = useState<keyof typeof metrics>("Most viewed");
  const { rows, loading } = useList<Stat>("stats");

  const since = new Date(Date.now() - (periods[period] - 1) * 86_400_000).toISOString().slice(0, 10);
  const totals = new Map<string, number>();
  for (const s of rows) if (s.day >= since) totals.set(s.slug, (totals.get(s.slug) ?? 0) + (s[metrics[metric]] ?? 0));
  const ranked = tools.filter((t) => (totals.get(t.slug) ?? 0) > 0).sort((a, b) => totals.get(b.slug)! - totals.get(a.slug)!).slice(0, 20);
  const unit = metric === "Most viewed" ? "views" : metric === "Most saved" ? "saves" : "website visits";

  return (
    <>
      {[[Object.keys(periods), period, setPeriod], [Object.keys(metrics), metric, setMetric]].map(([options, value, set], row) => (
        <div key={row} className="mb-3 flex flex-wrap gap-2" role="group" aria-label={row ? "Measure" : "Period"}>
          {(options as string[]).map((o) => (
            <Button key={o} size="sm" variant={o === value ? "primary" : "outline"} aria-pressed={o === value} onClick={() => (set as (v: string) => void)(o)}>{o}</Button>
          ))}
        </div>
      ))}
      <p className="mb-4 text-sm text-muted">&ldquo;Most downloaded&rdquo; counts clicks through to the tool&apos;s website.</p>
      {loading ? <div className="h-64 animate-pulse rounded-card bg-primary/10" /> : ranked.length ? (
        <Card className="p-2"><ol>{ranked.map((t, i) => <ToolRow key={t.slug} tool={t} rank={i + 1} note={`${totals.get(t.slug)} ${unit}`} />)}</ol></Card>
      ) : <Empty>No activity for this period yet. Open a few tools and the chart fills in.</Empty>}
    </>
  );
}
