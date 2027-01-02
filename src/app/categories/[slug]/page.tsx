import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Grid, ToolCard } from "@/components/cards";
import { Empty, PageTitle } from "@/components/ui";
import { getCategories, getTools } from "@/lib/catalog";

type Props = { params: Promise<{ slug: string }> };
export async function generateStaticParams() {
  return (await getCategories()).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const c = (await getCategories()).find((x) => x.slug === slug);
  return c ? { title: `${c.name} AI tools`, description: c.blurb, alternates: { canonical: `/categories/${c.slug}` } } : {};
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const category = (await getCategories()).find((c) => c.slug === slug);
  if (!category) notFound();
  const tools = (await getTools()).filter((t) => t.category === category.slug);
  return (
    <>
      <PageTitle title={category.name}>{category.blurb}</PageTitle>
      {category.slug === "dm-automation" && <p className="mb-6"><Link href="/guides/dm-automation" className="font-semibold text-link underline">Set it up step by step</Link></p>}
      {tools.length ? <Grid>{tools.map((t) => <ToolCard key={t.slug} tool={t} />)}</Grid> : <Empty>No tools here yet. <a href="/submit" className="text-link underline">Submit one</a>.</Empty>}
    </>
  );
}
