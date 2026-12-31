// Optional: add or change tools from a Google Sheet.
// In the sheet: File > Share > Publish to web > choose the tab > CSV. Put that link in SHEET_CSV_URL.
// Columns (first row): slug, name, category, pricing, website, description, hide
import { unstable_cache } from "next/cache";
import { categories } from "@/data/categories";
import { isWebUrl } from "./utils";
import type { Pricing, Tool } from "./types";

/** Reads CSV text, including quoted cells with commas and line breaks. */
export function parseCsv(text: string): Record<string, string>[] {
  const rows: string[][] = [[""]];
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    const row = rows[rows.length - 1];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { row[row.length - 1] += '"'; i++; }
      else if (c === '"') quoted = false;
      else row[row.length - 1] += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") row.push("");
    else if (c === "\n") rows.push([""]);
    else if (c !== "\r") row[row.length - 1] += c;
  }
  const [head, ...body] = rows;
  const keys = head.map((k) => k.replace(/^\uFEFF/, "").trim().toLowerCase());
  return body.filter((r) => r.some(Boolean)).map((r) => Object.fromEntries(keys.map((k, i) => [k, (r[i] ?? "").trim()])));
}

export function applySheet(tools: Tool[], rows: Record<string, string>[], blank: Partial<Tool>): Tool[] {
  const map = new Map(tools.map((t) => [t.slug, t]));
  for (const row of rows) {
    const slug = (row.slug || row.name || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    if (!slug) continue;
    if (/^(yes|true|1)$/i.test(row.hide ?? "")) { map.delete(slug); continue; }
    const old = map.get(slug);
    const change: Partial<Tool> = {};
    if (row.name) change.name = row.name;
    if (row.description) change.description = row.description;
    if (isWebUrl(row.website ?? "")) change.website = row.website;
    const category = categories.find((c) => [c.slug, c.name.toLowerCase()].includes((row.category ?? "").toLowerCase()));
    if (category) change.category = category.slug;
    const pricing = (["Free", "Freemium", "Paid", "Open source"] as Pricing[]).find((p) => p.toLowerCase() === (row.pricing ?? "").toLowerCase());
    if (pricing) { change.pricing = pricing; change.freeTier = pricing !== "Paid"; }
    // A new tool needs at least a name, a link and a category.
    if (!old && !(change.name && change.website && change.category)) continue;
    map.set(slug, { ...blank, freeTier: true, api: false, noLogin: false, ...old, ...change, slug } as Tool);
  }
  return [...map.values()];
}

const load = unstable_cache(
  async (url: string) => {
    const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(8000) });
    const text = await response.text();
    if (!response.ok || text.trimStart().startsWith("<")) throw new Error("The sheet link did not return CSV");
    return parseCsv(text);
  },
  ["google-sheet"],
  { revalidate: 300 },
);

export async function withSheet(tools: Tool[], blank: Partial<Tool>): Promise<Tool[]> {
  const url = process.env.SHEET_CSV_URL;
  if (!url?.startsWith("https://docs.google.com/")) return tools;
  try {
    return applySheet(tools, await load(url), blank);
  } catch (error) {
    console.error("Could not read the Google Sheet, using the built-in list.", error);
    return tools;
  }
}
