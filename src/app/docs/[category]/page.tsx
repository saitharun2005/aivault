import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DocsFilter } from "@/components/docs-filter";
import { DocsNav } from "@/components/docs-nav";
import { getCategories, getTools } from "@/lib/catalog";

type Props = { params: Promise<{ category: string }> };

export async function generateStaticParams() {
  return (await getCategories()).map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = (await params).category;
  const category = (await getCategories()).find((c) => c.slug === slug);
  if (!category) return {};
  return {
    title: `${category.name} tools: handbook`,
    description: `${category.name} AI tools with descriptions, strengths, limitations and official links.`,
    alternates: { canonical: `/docs/${slug}` },
  };
}

export default async function DocsSection({ params }: Props) {
  const slug = (await params).category;
  const [tools, all] = await Promise.all([getTools(), getCategories()]);
  const categories = all.filter((c) => tools.some((t) => t.category === c.slug));
  const at = categories.findIndex((c) => c.slug === slug);
  const category = categories[at];
  if (!category) notFound();
  const entries = tools.filter((t) => t.category === slug).sort((a, b) => a.name.localeCompare(b.name));
  const free = entries.filter((t) => t.freeTier).length;
  const open = entries.filter((t) => t.pricing === "Open source").length;
  const previous = categories[at - 1];
  const next = categories[at + 1];

  const toc = (
    <ul className="border-l border-line text-sm">{entries.map((t) => <li key={t.slug}><a href={`#${t.slug}`} className="block py-1 pl-3 text-muted hover:text-fg">{t.name}</a></li>)}</ul>
  );

  return (
    <div className="grid grid-cols-1 items-start gap-8 pt-8 lg:grid-cols-[13rem_minmax(0,1fr)] xl:grid-cols-[13rem_minmax(0,1fr)_13rem]">
      <aside className="order-last lg:sticky lg:top-24 lg:order-none lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto"><DocsNav categories={categories} current={slug} /></aside>

      <article className="min-w-0 max-w-2xl space-y-4 leading-7">
        <p className="text-sm text-muted"><Link href="/docs" className="underline">Handbook</Link> / {category.name}</p>
        <h1 className="text-3xl font-bold">{category.name}</h1>
        <p className="text-muted">{category.blurb}.</p>
        <ul className="list-disc border-b border-line pb-4 pl-5">
          <li>{entries.length} tools listed</li>
          <li>{free} with a free way to start</li>
          <li>{open} open source</li>
        </ul>
        <DocsFilter key={slug} total={entries.length} />
        <details className="border border-line p-3 xl:hidden"><summary className="cursor-pointer font-semibold">On this page</summary><div className="mt-2">{toc}</div></details>

        {entries.map((t) => (
          <section key={t.slug} data-entry aria-labelledby={t.slug} className="space-y-3 border-b border-line py-4">
            <h2 id={t.slug} className="scroll-mt-24 text-2xl font-semibold">
              {t.name} <a href={`#${t.slug}`} aria-label={`Link to ${t.name}`} className="text-base text-muted">#</a>
            </h2>
            <p>{t.description}</p>
            {t.pros.length > 0 && <><h3 className="font-semibold">Strengths</h3><ul className="list-disc pl-5">{t.pros.map((p) => <li key={p}>{p}</li>)}</ul></>}
            {t.cons.length > 0 && <><h3 className="font-semibold">Limitations</h3><ul className="list-disc pl-5">{t.cons.map((p) => <li key={p}>{p}</li>)}</ul></>}
            <p className="text-sm text-muted">{t.subcategory}. {t.pricing}{t.license ? `, licence: ${t.license}` : ""}.{t.unchecked ? " Not yet checked." : ""}</p>
            <p className="flex flex-wrap gap-4 text-sm">
              <a href={t.website} target="_blank" rel="noopener noreferrer" className="text-link underline">{t.website.startsWith("https://github.com/") ? "GitHub project" : "Official website"}</a>
              <Link href={`/tools/${t.slug}`} prefetch={false} className="text-link underline">Full listing for {t.name}</Link>
            </p>
          </section>
        ))}

        <nav aria-label="More sections" className="flex justify-between gap-4 text-sm">
          <span>{previous && <Link href={`/docs/${previous.slug}`} className="text-link underline">Previous: {previous.name}</Link>}</span>
          <span className="text-right">{next && <Link href={`/docs/${next.slug}`} className="text-link underline">Next: {next.name}</Link>}</span>
        </nav>
      </article>

      <aside className="sticky top-24 hidden max-h-[calc(100vh-7rem)] overflow-y-auto xl:block"><p className="mb-2 text-sm font-semibold">On this page</p>{toc}</aside>
    </div>
  );
}
