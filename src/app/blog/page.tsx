import type { Metadata } from "next";
import Link from "next/link";
import { Card, PageTitle } from "@/components/ui";
import { getPosts, getSettings } from "@/lib/catalog";

export const metadata: Metadata = { title: "Blog", alternates: { canonical: "/blog" } };
export default async function Blog() {
  const page = (await getSettings()).pages.blog;
  const posts = await getPosts();
  return (
    <>
      <PageTitle title={page.title}>{page.intro}</PageTitle>
      <ul className="grid gap-4 md:grid-cols-2">
        {posts.map((p) => (
          <li key={p.slug}><Card className="lift relative"><h2 className="text-xl font-semibold"><Link href={`/blog/${p.slug}`} className="after:absolute after:inset-0">{p.title}</Link></h2><p className="mt-1 text-muted">{p.summary}</p></Card></li>
        ))}
      </ul>
    </>
  );
}
