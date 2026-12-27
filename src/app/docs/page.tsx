import type { Metadata } from "next";
import Link from "next/link";
import { DocsNav } from "@/components/docs-nav";
import { getCategories, getTools } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "AI tools handbook",
  description: "A plain documentation-style guide to AI tools, organised by what they do.",
  alternates: { canonical: "/docs" },
};

export default async function Docs() {
  const [tools, all] = await Promise.all([getTools(), getCategories()]);
  const categories = all.filter((c) => tools.some((t) => t.category === c.slug));
  return (
    <div className="grid grid-cols-1 items-start gap-8 pt-8 lg:grid-cols-[13rem_minmax(0,1fr)]">
      <aside className="order-last lg:sticky lg:top-24 lg:order-none lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto"><DocsNav categories={categories} /></aside>
      <article className="min-w-0 max-w-2xl space-y-4 leading-7">
        <h1 className="text-3xl font-bold">AI tools handbook</h1>
        <p className="border-b border-line pb-4 text-muted">{tools.length} tools in {categories.length} sections. Each section reads like project documentation: a short description, strengths, limitations and links.</p>

        <h2 className="pt-4 text-2xl font-semibold">How to use this handbook</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>Pick a section for the job you need to do.</li>
          <li>Use the search box on that page to narrow the list.</li>
          <li>Open a tool&apos;s page to save it, review it or compare it.</li>
        </ul>

        <h2 className="pt-4 text-2xl font-semibold">Before you rely on a listing</h2>
        <p>Most entries come from a community list and are marked as not yet checked. Prices, free limits and licences change often, so confirm them on the official site. For open-source tools, read the licence before you use one in a paid product.</p>

        <h2 className="pt-4 text-2xl font-semibold">Sections</h2>
        <ul className="space-y-3">
          {categories.map((c) => (
            <li key={c.slug}>
              <Link href={`/docs/${c.slug}`} className="font-semibold text-link underline">{c.name}</Link>
              <span className="text-muted">: {c.blurb} ({tools.filter((t) => t.category === c.slug).length} tools)</span>
            </li>
          ))}
        </ul>
      </article>
    </div>
  );
}
