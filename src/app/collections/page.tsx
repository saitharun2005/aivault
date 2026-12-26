import type { Metadata } from "next";
import { CollectionCard, Grid } from "@/components/cards";
import { PageTitle } from "@/components/ui";
import { collections } from "@/data/content";
import { getTools } from "@/lib/catalog";

export const metadata: Metadata = { title: "Collections", alternates: { canonical: "/collections" } };

export default async function Collections() {
  const tools = await getTools();
  return (
    <>
      <PageTitle title="Collections">Sets of tools chosen for one kind of person or job.</PageTitle>
      <Grid>{collections.map((c) => <CollectionCard key={c.slug} collection={c} tools={tools} />)}</Grid>
    </>
  );
}
