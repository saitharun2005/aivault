import type { Metadata } from "next";
import { Suspense } from "react";
import { Directory } from "@/components/directory";
import { PageTitle } from "@/components/ui";
import { getCategories, getTools, getSettings } from "@/lib/catalog";

export const metadata: Metadata = { title: "All AI tools", description: "Search and filter AI tools by price, platform and more.", alternates: { canonical: "/tools" } };

export default async function ToolsPage() {
  const page = (await getSettings()).pages.tools;
  const [tools, categories] = await Promise.all([getTools(), getCategories()]);
  return (
    <>
      <PageTitle title={page.title}>{page.intro}</PageTitle>
      <Suspense fallback={<div className="min-h-screen" />}><Directory tools={tools} categories={categories} /></Suspense>
    </>
  );
}
