import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Grid, ToolCard } from "@/components/cards";
import { Empty, PageTitle } from "@/components/ui";
import { categories } from "@/data/categories";
import { getTools } from "@/lib/catalog";

type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => categories.map((c) => ({ slug: c.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const c = categories.find((x) => x.slug === slug);
  return c ? { title: `${c.name} AI tools`, description: c.blurb, alternates: { canonical: `/categories/${c.slug}` } } : {};
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const category = categories.find((c) => c.slug === slug);
  if (!category) notFound();
  const tools = (await getTools()).filter((t) => t.category === category.slug);
  return (
    <>
      <PageTitle title={category.name}>{category.blurb}</PageTitle>
      {tools.length ? <Grid>{tools.map((t) => <ToolCard key={t.slug} tool={t} />)}</Grid> : <Empty>No tools here yet. <a href="/submit" className="text-link underline">Submit one</a>.</Empty>}
    </>
  );
}
