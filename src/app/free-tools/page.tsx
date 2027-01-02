import type { Metadata } from "next";
import Link from "next/link";
import { UtilityGrid } from "@/components/utility-card";
import { PageTitle } from "@/components/ui";
import { utilities, utilityCategories } from "@/data/utilities";

export const metadata: Metadata = { title: "Free online tools", description: "Text, image, PDF and developer tools that run in your browser.", alternates: { canonical: "/free-tools" } };

export default function FreeTools() {
  return (
    <>
      <PageTitle title={`All ${utilities.length} free tools`}>They run in your browser, so the files you open are not uploaded. No sign-in needed.</PageTitle>
      <ul className="mb-8 flex flex-wrap gap-2">
        {utilityCategories.map((c) => <li key={c.slug}><a href={`#${c.slug}`} className="chip">{c.name} ({utilities.filter((u) => u.category === c.slug).length})</a></li>)}
      </ul>
      {utilityCategories.map((c) => (
        <section key={c.slug} id={c.slug} className="mb-10 scroll-mt-24">
          <div className="mb-3 flex items-end justify-between gap-3">
            <h2 className="type-section">{c.name}</h2>
            <Link href={`/free-tools/c/${c.slug}`} className="text-sm text-link hover:underline">Open {c.name}</Link>
          </div>
          <UtilityGrid tools={utilities.filter((u) => u.category === c.slug)} />
        </section>
      ))}
    </>
  );
}
