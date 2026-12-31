import type { Metadata } from "next";
import { NewsCarousel } from "@/components/news-carousel";
import { NewsList } from "@/components/news-list";
import { Card, Empty, PageTitle } from "@/components/ui";
import { getNews } from "@/lib/catalog";
import { getAiNews } from "@/lib/news";

export const metadata: Metadata = { title: "AI news today and this week", alternates: { canonical: "/news" } };
export const revalidate = 1800;

export default async function NewsPage() {
  const [items, sources] = await Promise.all([getAiNews(), getNews()]);
  return (
    <>
      <PageTitle title="AI news">Headlines from publishers, refreshed through the day. Each one opens the original story.</PageTitle>
      {items.length > 0 && <NewsCarousel items={items.slice(0, 6)} />}
      <h2 className="type-section mt-12 mb-4">Latest</h2>
      <Card className="max-w-3xl">
        {items.length ? <NewsList items={items} /> : <Empty>News could not load just now. Try the official pages below.</Empty>}
      </Card>
      <h2 className="mt-10 mb-3 text-xl font-semibold">Official pages</h2>
      <ul className="flex flex-wrap gap-2">{sources.map((s) => <li key={s.slug}><a className="chip" href={s.url} target="_blank" rel="noopener noreferrer">{s.name}</a></li>)}</ul>
    </>
  );
}
