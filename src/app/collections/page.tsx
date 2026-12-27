import type { Metadata } from "next";
import { CollectionCard, Grid } from "@/components/cards";
import { PageTitle } from "@/components/ui";
import { getCollections, getTools, getSettings } from "@/lib/catalog";

export const metadata: Metadata = { title: "Collections", alternates: { canonical: "/collections" } };

export default async function Collections() {
  const page = (await getSettings()).pages.collections;
  const [tools, collections] = await Promise.all([getTools(), getCollections()]);
  return (
    <>
      <PageTitle title={page.title}>{page.intro}</PageTitle>
      <Grid>{collections.map((c) => <CollectionCard key={c.slug} collection={c} tools={tools} />)}</Grid>
    </>
  );
}
