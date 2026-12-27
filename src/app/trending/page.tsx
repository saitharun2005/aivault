import type { Metadata } from "next";
import { TrendingBoard } from "@/components/trending-board";
import { PageTitle } from "@/components/ui";
import { getTools, getSettings, lite } from "@/lib/catalog";

export const metadata: Metadata = { title: "Trending AI tools", alternates: { canonical: "/trending" } };

export default async function Trending() {
  const page = (await getSettings()).pages.trending;
  return (
    <>
      <PageTitle title={page.title}>{page.intro}</PageTitle>
      <TrendingBoard tools={lite(await getTools())} />
    </>
  );
}
