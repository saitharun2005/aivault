import type { Metadata } from "next";
import { Suspense } from "react";
import { CompareTable } from "@/components/compare-table";
import { PageTitle } from "@/components/ui";
import { getTools, getSettings } from "@/lib/catalog";

export const metadata: Metadata = { title: "Compare AI tools", alternates: { canonical: "/compare" } };

export default async function Compare() {
  const page = (await getSettings()).pages.compare;
  return (
    <>
      <PageTitle title={page.title}>{page.intro}</PageTitle>
      <Suspense fallback={<div className="min-h-screen" />}><CompareTable tools={await getTools()} /></Suspense>
    </>
  );
}
