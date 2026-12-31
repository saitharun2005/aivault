import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Grid, ToolCard } from "@/components/cards";
import { CoverArt } from "@/components/cover-art";
import { PageTitle } from "@/components/ui";
import { WhatsAppShare } from "@/components/whatsapp";
import { getCollections, getTools } from "@/lib/catalog";

type Props = { params: Promise<{ slug: string }> };
export async function generateStaticParams() {
  return (await getCollections()).map((c) => ({ slug: c.slug }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const c = (await getCollections()).find((x) => x.slug === slug);
  return c ? { title: c.title, description: c.summary, alternates: { canonical: `/collections/${c.slug}` } } : {};
}

export default async function CollectionPage({ params }: Props) {
  const { slug } = await params;
  const collection = (await getCollections()).find((c) => c.slug === slug);
  if (!collection) notFound();
  const tools = await getTools();
  return (
    <>
      <PageTitle title={collection.title}>{collection.summary}</PageTitle>
      <CoverArt name={collection.title} className="mb-6 h-28 rounded-card" />
      <div className="mb-6"><WhatsAppShare text={`${collection.title}: ${collection.summary}`} path={`/collections/${collection.slug}`} /></div>
      <Grid>{collection.tools.flatMap((s) => tools.filter((t) => t.slug === s)).map((t) => <ToolCard key={t.slug} tool={t} />)}</Grid>
    </>
  );
}
