import type { Metadata } from "next";
import { SitesList } from "@/components/sites-list";
import { PageTitle } from "@/components/ui";
import { getSites } from "@/lib/catalog";

export const metadata: Metadata = { title: "Useful websites for students and freshers", alternates: { canonical: "/sites" } };

export default async function SitesPage() {
  return (
    <>
      <PageTitle title="Useful websites">Not AI tools: places to learn, practise, find work and get things done.</PageTitle>
      <SitesList sites={await getSites()} />
    </>
  );
}
