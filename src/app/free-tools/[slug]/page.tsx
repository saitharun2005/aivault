import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Runner } from "@/components/utilities/runner";
import { ToolMemory, UtilityGrid, UtilityIcon } from "@/components/utility-card";
import { utilities, utilityBySlug, utilityCategories } from "@/data/utilities";

type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => utilities.map((u) => ({ slug: u.slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const u = utilityBySlug(slug);
  return u ? { title: `${u.name}, free online`, description: u.description, alternates: { canonical: `/free-tools/${u.slug}` } } : {};
}

export default async function ToolPage({ params }: Props) {
  const { slug } = await params;
  const tool = utilityBySlug(slug);
  if (!tool) notFound();
  const category = utilityCategories.find((c) => c.slug === tool.category)!;
  return (
    <>
      <header className="flex flex-wrap items-center gap-4 pt-6 pb-6">
        <UtilityIcon category={tool.category} className="size-14" />
        <div className="min-w-0 flex-1">
          <h1 className="type-section">{tool.name}</h1>
          <p className="text-muted">{tool.description}</p>
        </div>
        <ToolMemory slug={tool.slug} />
      </header>
      <div className="rounded-card border border-line bg-panel p-4 sm:p-6"><Runner kind={tool.kind} option={tool.option} /></div>
      <p className="mt-3 text-sm text-muted">Runs in your browser. What you type or open here is not uploaded.</p>
      <section className="mt-12">
        <div className="mb-3 flex items-end justify-between gap-3">
          <h2 className="type-section">More {category.name} tools</h2>
          <Link href={`/free-tools/c/${category.slug}`} className="text-sm text-link hover:underline">See all</Link>
        </div>
        <UtilityGrid tools={utilities.filter((u) => u.category === tool.category && u.slug !== tool.slug).slice(0, 6)} />
      </section>
    </>
  );
}
