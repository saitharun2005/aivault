import type { Metadata } from "next";
import { CategoryTile } from "@/components/cards";
import { PageTitle } from "@/components/ui";
import { getCategories, getTools, getSettings } from "@/lib/catalog";

export const metadata: Metadata = { title: "AI tool categories", alternates: { canonical: "/categories" } };

export default async function Categories() {
  const page = (await getSettings()).pages.categories;
  const [tools, categories] = await Promise.all([getTools(), getCategories()]);
  return (
    <>
      <PageTitle title={page.title}>{page.intro}</PageTitle>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {categories.map((c) => <CategoryTile key={c.slug} category={c} count={tools.filter((t) => t.category === c.slug).length} />)}
      </div>
    </>
  );
}
