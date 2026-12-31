// Every tool with its category, as CSV. In Google Sheets:
// =IMPORTDATA("https://YOUR-SITE/api/tools.csv")
import { getCategories, getTools } from "@/lib/catalog";
import { siteUrl } from "@/lib/utils";

export const revalidate = 300;

// Quote every value, and stop spreadsheet apps from running it as a formula.
const cell = (v: string) => `"${(/^[=+\-@]/.test(v) ? `'${v}` : v).replace(/"/g, '""')}"`;

export async function GET() {
  const [tools, categories] = await Promise.all([getTools(), getCategories()]);
  const names = new Map(categories.map((c) => [c.slug, c.name]));
  const lines = [["slug", "name", "category", "pricing", "website", "description", "free_plan_checked", "aivault_page"].join(",")];
  for (const t of [...tools].sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name)))
    lines.push([t.slug, t.name, names.get(t.category) ?? t.category, t.pricing, t.website, t.description, t.checkedOn ?? "", `${siteUrl}/tools/${t.slug}`].map(cell).join(","));
  return new Response(lines.join("\n"), { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": 'inline; filename="aivault-tools.csv"' } });
}
