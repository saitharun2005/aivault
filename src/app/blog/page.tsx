import type { Metadata } from "next";
import Link from "next/link";
import { Card, PageTitle } from "@/components/ui";
import { posts } from "@/data/content";

export const metadata: Metadata = { title: "Blog", alternates: { canonical: "/blog" } };
export default function Blog() {
  return (
    <>
      <PageTitle title="Blog">Practical notes on using AI tools.</PageTitle>
      <ul className="grid gap-4 md:grid-cols-2">
        {posts.map((p) => (
          <li key={p.slug}><Card className="lift relative"><h2 className="text-xl font-semibold"><Link href={`/blog/${p.slug}`} className="after:absolute after:inset-0">{p.title}</Link></h2><p className="mt-1 text-muted">{p.summary}</p></Card></li>
        ))}
      </ul>
    </>
  );
}
