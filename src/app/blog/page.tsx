import type { Metadata } from "next";
import { BlogIndex } from "@/components/blog-index";
import { PageTitle } from "@/components/ui";
import { niceDate, readingMinutes } from "@/lib/article";
import { getPosts, getSettings } from "@/lib/catalog";

export const metadata: Metadata = { title: "Blog", description: "Practical articles on using AI for study, work and creating.", alternates: { canonical: "/blog" } };

export default async function Blog() {
  const page = (await getSettings()).pages.blog;
  const posts = [...(await getPosts())]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map(({ slug, title, summary, topic, date, body }) => ({ slug, title, summary, topic, meta: `${niceDate(date)}, ${readingMinutes(body)} min read` }));
  return (
    <>
      <PageTitle title={page.title}>{page.intro}</PageTitle>
      <BlogIndex posts={posts} />
    </>
  );
}
