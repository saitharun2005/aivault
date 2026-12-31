import Link from "next/link";
import { Grid, ToolCard } from "@/components/cards";
import { SearchBox } from "@/components/search-box";
import { Newsletter } from "@/components/newsletter";
import { TaskPicker } from "@/components/task-picker";
import { NewsCarousel } from "@/components/news-carousel";
import { CoverArt } from "@/components/cover-art";
import { getAiNews } from "@/lib/news";
import { Card, Section } from "@/components/ui";
import { tasks } from "@/data/tasks";
import { getCollections, getPosts, getSettings, getTools } from "@/lib/catalog";
import { shortDate, siteUrl } from "@/lib/utils";

const paths = [
  { title: "I'm a student", kits: ["exam-prep", "final-year-project", "resume-interview"] },
  { title: "I'm working", kits: ["office-writing", "coding-starter", "resume-interview"] },
];

export default async function Home() {
  const [tools, collections, posts, { home }, news] = await Promise.all([getTools(), getCollections(), getPosts(), getSettings(), getAiNews()]);
  const bySlug = new Map(tools.map((t) => [t.slug, t]));
  const picker = tasks.map((task) => ({
    slug: task.slug, label: task.label,
    picks: task.picks.flatMap(([slug, how]) => {
      const t = bySlug.get(slug);
      return t ? [{ slug, how, name: t.name, website: t.website, logoUrl: t.logoUrl, checked: Boolean(t.checkedOn) }] : [];
    }),
  })).filter((task) => task.picks.length);
  const checked = tools.filter((t) => t.checkedOn).sort((a, b) => b.checkedOn!.localeCompare(a.checkedOn!)).slice(0, 8);
  const latest = [...posts].sort((a, b) => b.date.localeCompare(a.date))[0];
  const jsonLd = {
    "@context": "https://schema.org", "@type": "WebSite", name: "AIVault", url: siteUrl,
    potentialAction: { "@type": "SearchAction", target: `${siteUrl}/tools?q={q}`, "query-input": "required name=q" },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="grid items-start gap-8 pt-6 sm:pt-12 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="order-2 min-w-0 lg:order-1">
          <h1 className="text-4xl leading-[1.1] font-bold sm:text-6xl">{home.question}</h1>
          <p className="mt-4 mb-6 max-w-xl text-muted">{home.questionHint}</p>
          <SearchBox />
          <div className="mt-6"><TaskPicker tasks={picker} /></div>
        </div>
        <div className="order-1 min-w-0 lg:order-2">
          <div className="mb-3 flex items-end justify-between gap-3">
            <h2 className="text-xl font-semibold">AI news</h2>
            <Link href="/news" className="text-sm font-medium text-link hover:underline">All news</Link>
          </div>
          <NewsCarousel items={news.slice(0, 8)} />
        </div>
      </div>

      <div className="mt-12 grid gap-4 sm:grid-cols-3">
        {[["/free-vs-paid", "Free vs paid", "Free picks beside paid tools"], ["/collections", "Starter kits", "Ready sets of tools for one goal"], ["/sites", "Useful websites", "Learn, practise and find work"]].map(([href, title, text]) => (
          <Link key={href} href={href} className="glass lift overflow-hidden rounded-card">
            <CoverArt name={title} className="h-20" />
            <span className="block p-4"><span className="block font-semibold">{title}</span><span className="block text-sm text-muted">{text}</span></span>
          </Link>
        ))}
      </div>

      <div className="mt-14 grid gap-4 md:grid-cols-2">
        {paths.map((path) => (
          <Card key={path.title}>
            <h2 className="text-xl font-semibold">{path.title}</h2>
            <ul className="mt-3">
              {path.kits.flatMap((s) => collections.filter((c) => c.slug === s)).map((c) => (
                <li key={c.slug} className="border-t border-line">
                  <Link href={`/collections/${c.slug}`} className="flex items-center justify-between gap-3 py-3 hover:text-link">
                    <span><span className="block font-medium">{c.title}</span><span className="block text-sm text-muted">{c.summary}</span></span>
                    <span className="shrink-0 text-sm text-muted">{c.tools.filter((t) => bySlug.has(t)).length} tools</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>

      {checked.length > 0 && (
        <Section title={`Free plans checked, latest ${shortDate(checked[0].checkedOn!)}`} href="/tools">
          <Grid>{checked.map((t) => <ToolCard key={t.slug} tool={t} />)}</Grid>
        </Section>
      )}

      {latest && (
        <Section title="Latest from the blog" href="/blog">
          <Link href={`/blog/${latest.slug}`} className="glass lift block rounded-card p-6">
            <h3 className="editorial text-2xl">{latest.title}</h3>
            <p className="mt-2 max-w-2xl text-muted">{latest.summary}</p>
          </Link>
        </Section>
      )}

      <Card className="mt-12 flex flex-col items-center gap-3 py-10 text-center">
        <h2 className="text-2xl font-semibold">{home.newsletterTitle}</h2>
        <p className="max-w-md text-muted">{home.newsletterText}</p>
        <Newsletter />
      </Card>
    </>
  );
}
