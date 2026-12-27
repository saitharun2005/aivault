// One blog article per handbook section, written from the tool catalogue.
// An article saved in Admin with the same slug replaces the generated one.
import type { Category, Post, Tool } from "./types";

export function toolGuides(tools: Tool[], categories: Category[]): Post[] {
  return categories.flatMap((c) => {
    const list = tools.filter((t) => t.category === c.slug).sort((a, b) => a.name.localeCompare(b.name));
    if (!list.length) return [];
    return [{
      slug: `${c.slug}-tools-guide`,
      title: `${c.name}: AI tools guide`,
      date: "2026-12-27",
      summary: `${list.length} ${c.name.toLowerCase()} tools with strengths, limitations and links.`,
      canonical: `/docs/${c.slug}`, // same content as the handbook, so search engines index that one
      body: [
        "## Overview",
        `${c.blurb}. This guide covers ${list.length} tools. Prices and features change, so confirm them on each official site.`,
        ...list.flatMap((t) => [
          `## ${t.name}`,
          t.description,
          ...t.pros.map((p) => `- Strength: ${p}`),
          ...t.cons.map((p) => `- Limitation: ${p}`),
          `- Pricing: ${t.pricing}${t.license ? ` (${t.license})` : ""}${t.unchecked ? ", not yet checked" : ""}`,
          `[Official link](${t.website}) or [the AIVault listing](/tools/${t.slug})`,
        ]),
      ],
    }];
  });
}
