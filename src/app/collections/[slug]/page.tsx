import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Grid, ToolCard } from "@/components/cards";
import { PageTitle } from "@/components/ui";
import { collections } from "@/data/content";
import { getTools } from "@/lib/catalog";

type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => collections.map((c) => ({ slug: c.slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const c = collections.find((x) => x.slug === slug);
  return c ? { title: c.title, description: c.summary, alternates: { canonical: `/collections/${c.slug}` } } : {};
}

export default async function CollectionPage({ params }: Props) {
  const { slug } = await params;
  const collection = collections.find((c) => c.slug === slug);
  if (!collection) notFound();
  const tools = await getTools();
  return (
    <>
      <PageTitle title={collection.title}>{collection.summary}</PageTitle>
      <Grid>{collection.tools.flatMap((s) => tools.filter((t) => t.slug === s)).map((t) => <ToolCard key={t.slug} tool={t} />)}</Grid>
    </>
  );
}
