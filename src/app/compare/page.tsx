import type { Metadata } from "next";
import { Suspense } from "react";
import { CompareTable } from "@/components/compare-table";
import { PageTitle } from "@/components/ui";
import { getTools } from "@/lib/catalog";

export const metadata: Metadata = { title: "Compare AI tools", alternates: { canonical: "/compare" } };

export default async function Compare() {
  return (
    <>
      <PageTitle title="Compare tools">Put up to four side by side. Speed and quality come from member reviews.</PageTitle>
      <Suspense fallback={<div className="min-h-screen" />}><CompareTable tools={await getTools()} /></Suspense>
    </>
  );
}
