"use client";
import { useEffect, useState } from "react";
import { Grid, ToolCard } from "./cards";
import { Section } from "./ui";
import { readLocal } from "@/lib/store";
import { useTools } from "@/hooks/use-tools";

/** "Recently viewed" and simple recommendations from what you looked at. */
export function RecentAndRecommended() {
  const [recent, setRecent] = useState<string[]>([]);
  useEffect(() => setRecent(readLocal<string[]>("recent", [])), []);
  const tools = useTools(recent.length > 0);

  const seen = recent.flatMap((slug) => tools.filter((t) => t.slug === slug));
  if (!seen.length) return null;

  // Recommend unseen tools whose category or tags match your history.
  const liked = new Set(seen.flatMap((t) => [t.category, ...t.tags]));
  const picks = tools
    .filter((t) => !recent.includes(t.slug))
    .map((t) => ({ t, n: [t.category, ...t.tags].filter((x) => liked.has(x)).length }))
    .filter((x) => x.n > 0)
    .sort((a, b) => b.n - a.n)
    .slice(0, 4);

  return (
    <>
      <Section title="Recently viewed"><Grid>{seen.slice(0, 4).map((t) => <ToolCard key={t.slug} tool={t} />)}</Grid></Section>
      {picks.length > 0 && <Section title="Recommended for you"><Grid>{picks.map(({ t }) => <ToolCard key={t.slug} tool={t} />)}</Grid></Section>}
    </>
  );
}
