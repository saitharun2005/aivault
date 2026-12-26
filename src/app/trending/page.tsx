import type { Metadata } from "next";
import { TrendingBoard } from "@/components/trending-board";
import { PageTitle } from "@/components/ui";
import { getTools } from "@/lib/catalog";

export const metadata: Metadata = { title: "Trending AI tools", alternates: { canonical: "/trending" } };

export default async function Trending() {
  return (
    <>
      <PageTitle title="Trending">Ranked by real activity on AIVault.</PageTitle>
      <TrendingBoard tools={await getTools()} />
    </>
  );
}
