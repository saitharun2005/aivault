import type { Metadata } from "next";
import { Suspense } from "react";
import { Grid, ToolCard } from "@/components/cards";
import { Directory } from "@/components/directory";
import { PageTitle } from "@/components/ui";
import { getCategories, getTools, getSettings, lite } from "@/lib/catalog";

export const metadata: Metadata = { title: "All AI tools", description: "Search and filter AI tools by price, platform and more.", alternates: { canonical: "/tools" } };

export default async function ToolsPage() {
  const page = (await getSettings()).pages.tools;
  const [tools, categories] = await Promise.all([getTools(), getCategories()]);
  return (
    <>
      <PageTitle title={page.title}>{page.intro}</PageTitle>
      {/* The fallback is in the HTML, so the first tools show before any script runs. */}
      <Suspense
        fallback={
          <>
            <div className="glass mb-6 h-72 rounded-card md:h-32" />
            <p className="mb-4 text-sm text-muted">{tools.length} tools</p>
            <Grid>{tools.slice(0, 12).map((t) => <ToolCard key={t.slug} tool={t} />)}</Grid>
          </>
        }
      ><Directory first={lite(tools.slice(0, 12))} total={tools.length} categories={categories} /></Suspense>
    </>
  );
}
