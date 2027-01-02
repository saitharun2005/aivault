import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { UtilityGrid } from "@/components/utility-card";
import { PageTitle } from "@/components/ui";
import { utilities, utilityCategories } from "@/data/utilities";

type Props = { params: Promise<{ cat: string }> };
export const generateStaticParams = () => utilityCategories.map((c) => ({ cat: c.slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { cat } = await params;
  const c = utilityCategories.find((x) => x.slug === cat);
  return c ? { title: `Free ${c.name} tools`, description: c.blurb, alternates: { canonical: `/free-tools/c/${c.slug}` } } : {};
}

export default async function Category({ params }: Props) {
  const { cat } = await params;
  const category = utilityCategories.find((c) => c.slug === cat);
  if (!category) notFound();
  return (
    <>
      <PageTitle title={`${category.name} tools`}>{category.blurb}.</PageTitle>
      <UtilityGrid tools={utilities.filter((u) => u.category === cat)} />
    </>
  );
}
