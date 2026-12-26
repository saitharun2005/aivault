// Fast in-memory search used by the header, the directory and the public API.
import { categories } from "@/data/categories";
import type { Tool } from "./types";

export interface Filters {
  q?: string;
  category?: string;
  pricing?: string;
  platform?: string;
  free?: boolean;
  paid?: boolean;
  open?: boolean;
  api?: boolean;
  nologin?: boolean;
}

// Lower score means a better match. null means no match.
function score(tool: Tool, q: string): number | null {
  const name = tool.name.toLowerCase();
  if (name.startsWith(q)) return 0;
  if (name.includes(q)) return 1;
  const category = categories.find((c) => c.slug === tool.category)?.name ?? "";
  const text = [category, tool.subcategory, tool.description, tool.pricing, tool.useCases, ...tool.tags, ...tool.platforms].join(" ").toLowerCase();
  return q.split(/\s+/).every((word) => text.includes(word) || name.includes(word)) ? 2 : null;
}

export function searchTools(tools: Tool[], f: Filters): Tool[] {
  const q = f.q?.trim().toLowerCase() ?? "";
  return tools
    .filter((t) =>
      (!f.category || t.category === f.category) &&
      (!f.pricing || t.pricing === f.pricing) &&
      (!f.platform || t.platforms.includes(f.platform as Tool["platforms"][number])) &&
      (!f.free || t.freeTier) &&
      (!f.paid || t.pricing === "Paid" || t.pricing === "Freemium") &&
      (!f.open || t.pricing === "Open source") &&
      (!f.api || t.api) &&
      (!f.nologin || t.noLogin))
    .map((t) => ({ t, s: q ? score(t, q) : 0 }))
    .filter((x): x is { t: Tool; s: number } => x.s !== null)
    .sort((a, b) => a.s - b.s)
    .map((x) => x.t);
}
