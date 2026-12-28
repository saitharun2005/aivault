"use client";
// Ranks today's real views and saves. Until there is enough activity it shows
// daily picks and says so, instead of pretending they are trending.
import { ToolRow } from "./cards";
import { Section } from "./ui";
import { useList } from "@/hooks/use-data";
import { useTools } from "@/hooks/use-tools";
import type { Tool } from "@/lib/types";

type Stat = { id: string; slug: string; day: string; views?: number; saves?: number };

export function TrendingToday({ picks }: { picks: Tool[] }) {
  const { rows } = useList<Stat>("stats");
  const tools = useTools(rows.length > 0);
  const today = new Date().toISOString().slice(0, 10);
  const points = new Map(rows.filter((r) => r.day === today).map((r) => [r.slug, (r.views ?? 0) + 3 * (r.saves ?? 0)]));
  const live = tools.filter((t) => points.get(t.slug)).sort((a, b) => points.get(b.slug)! - points.get(a.slug)!).slice(0, 6);
  const enough = live.length >= 3;

  return (
    <Section title="Trending today" href="/trending">
      {!enough && <p className="-mt-3 mb-4 text-sm text-muted">Not much activity yet today, so here are today&apos;s picks.</p>}
      <ol className="glass grid grid-cols-1 rounded-card p-2 md:grid-cols-2">
        {(enough ? live : picks).map((t, i) => <ToolRow key={t.slug} tool={t} rank={i + 1} />)}
      </ol>
    </Section>
  );
}
