import type { Metadata } from "next";
import Link from "next/link";
import { PageTitle } from "@/components/ui";
import { niceDate, readingMinutes } from "@/lib/article";
import { getPosts, getSettings } from "@/lib/catalog";

export const metadata: Metadata = { title: "Blog", alternates: { canonical: "/blog" } };
export default async function Blog() {
  const page = (await getSettings()).pages.blog;
  const posts = [...(await getPosts())].sort((a, b) => b.date.localeCompare(a.date));
  return (
    <div className="mx-auto max-w-2xl">
      <PageTitle title={page.title}>{page.intro}</PageTitle>
      <p className="mb-4">Looking for tool guides? Read the <Link href="/docs" className="text-link underline">AI tools handbook</Link>.</p>
      <ul className="border-t border-line">
        {posts.map((p) => (
          <li key={p.slug} className="border-b border-line py-4">
            <h2 className="text-lg font-semibold"><Link href={`/blog/${p.slug}`} className="text-link hover:underline">{p.title}</Link></h2>
            <p className="text-muted">{p.summary}</p>
            <p className="mt-1 text-sm text-muted">{niceDate(p.date)}. {readingMinutes(p.body)} min read.</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
