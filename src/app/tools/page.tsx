import type { Metadata } from "next";
import { Suspense } from "react";
import { Directory } from "@/components/directory";
import { PageTitle } from "@/components/ui";
import { getTools } from "@/lib/catalog";

export const metadata: Metadata = { title: "All AI tools", description: "Search and filter AI tools by price, platform and more.", alternates: { canonical: "/tools" } };

export default async function ToolsPage() {
  const tools = await getTools();
  return (
    <>
      <PageTitle title="All AI tools">Search by name, category, tag, price or platform.</PageTitle>
      <Suspense fallback={<div className="min-h-screen" />}><Directory tools={tools} /></Suspense>
    </>
  );
}
