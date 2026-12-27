import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CategoryTile, CollectionCard, Grid, PromptCard, ToolCard, ToolIcon } from "@/components/cards";
import { SearchBox } from "@/components/search-box";
import { Newsletter } from "@/components/newsletter";
import { Testimonials } from "@/components/testimonials";
import { TrendingToday } from "@/components/trending-today";
import { RecentAndRecommended } from "@/components/recent";
import { Card, Section } from "@/components/ui";
import { getCategories, getCollections, getNews, getPrompts, getSettings, getTools, lite } from "@/lib/catalog";
import { siteUrl } from "@/lib/utils";

const list = (text: string) => text.split(",").map((x) => x.trim()).filter(Boolean);

export default async function Home() {
  const [tools, prompts, categories, collections, news, { home }] = await Promise.all([
    getTools(), getPrompts(), getCategories(), getCollections(), getNews(), getSettings(),
  ]);
  const day = Math.floor(Date.now() / 86_400_000);
  const slim = lite(tools); // smaller copy for the parts that run in the browser
  const checked = tools.filter((t) => !t.unchecked);
  const discovery = checked[day % checked.length]; // a different tool every day
  const picks = list(home.featured).flatMap((s) => tools.filter((t) => t.slug === s));
  const trending = [0, 1, 2, 3, 4, 5].map((i) => checked[(day + i * 5 + 1) % checked.length]);
  const jsonLd = {
    "@context": "https://schema.org", "@type": "WebSite", name: "AIVault", url: siteUrl,
    potentialAction: { "@type": "SearchAction", target: `${siteUrl}/tools?q={q}`, "query-input": "required name=q" },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="grid grid-cols-1 items-center gap-10 pt-12 lg:grid-cols-[1.4fr_1fr] lg:pt-14">
        <div>
          <h1 className="text-3xl leading-[1.15] font-bold sm:text-[2.6rem]">{home.headline}</h1>
          <p className="mt-4 mb-6 max-w-xl text-muted">{home.subtitle}</p>
          <SearchBox tools={slim} />
          <ul className="mt-4 flex flex-wrap gap-2" aria-label="Popular searches">
            {list(home.popular).map((q) => (
              <li key={q}><Link href={`/tools?q=${encodeURIComponent(q)}`} className="block rounded-full border border-line px-3 py-1 text-sm text-muted hover:border-primary hover:text-fg">{q}</Link></li>
            ))}
          </ul>
        </div>
        {/* App Store style "Today" card: the daily discovery */}
        <Link href={`/tools/${discovery.slug}`} className="lift flex min-h-72 flex-col justify-between gap-6 rounded-card bg-[radial-gradient(120%_100%_at_85%_0%,color-mix(in_srgb,var(--primary)_75%,#020617),#020617_70%)] p-6 text-white shadow-2xl">
          <p className="font-display">{home.discoveryTitle}</p>
          <ToolIcon tool={discovery} className="size-20 border border-white/30 text-3xl" />
          <div>
            <h2 className="text-2xl font-bold">{discovery.name}</h2>
            <p className="mt-2 text-white/90">{discovery.description}</p>
          </div>
        </Link>
      </div>

      <TrendingToday tools={slim} picks={lite(trending)} />
      <Section title="Featured AI tools" href="/tools"><Grid>{picks.map((t) => <ToolCard key={t.slug} tool={t} />)}</Grid></Section>
      <RecentAndRecommended tools={slim} />
      <Section title="Categories" href="/categories">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-5">
          {categories.map((c) => <CategoryTile key={c.slug} category={c} count={tools.filter((t) => t.category === c.slug).length} />)}
        </div>
      </Section>
      <Section title="Top collections" href="/collections"><Grid>{collections.map((c) => <CollectionCard key={c.slug} collection={c} tools={tools} />)}</Grid></Section>
      <Section title="Latest AI news">
        <Grid>
          {news.map((n) => (
            <a key={n.url} href={n.url} target="_blank" rel="noopener noreferrer" className="glass lift flex items-center justify-between rounded-card p-5 font-medium">
              {n.name} <ArrowUpRight className="size-4 text-link" aria-hidden />
            </a>
          ))}
        </Grid>
      </Section>
      <Section title="Popular prompt packs" href="/prompts"><Grid>{prompts.slice(0, 4).map((p) => <PromptCard key={p.slug} prompt={p} />)}</Grid></Section>
      <Section title="What members say"><Testimonials /></Section>
      <Card className="mt-12 flex flex-col items-center gap-3 py-10 text-center">
        <h2 className="text-2xl font-semibold">{home.newsletterTitle}</h2>
        <p className="max-w-md text-muted">{home.newsletterText}</p>
        <Newsletter />
      </Card>
    </>
  );
}
