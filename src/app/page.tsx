import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CategoryTile, CollectionCard, Grid, PromptCard, ToolCard, ToolIcon } from "@/components/cards";
import { SearchBox } from "@/components/search-box";
import { Newsletter } from "@/components/newsletter";
import { Testimonials } from "@/components/testimonials";
import { TrendingToday } from "@/components/trending-today";
import { RecentAndRecommended } from "@/components/recent";
import { Card, Section } from "@/components/ui";
import { categories } from "@/data/categories";
import { collections, newsSources } from "@/data/content";
import { getPrompts, getTools } from "@/lib/catalog";
import { siteUrl } from "@/lib/utils";

const popular = ["coding", "video", "research", "voiceover", "open source", "automation"];
const featured = ["claude", "perplexity", "cursor", "elevenlabs", "runway", "n8n", "notebooklm", "ollama"];

export default async function Home() {
  const [tools, prompts] = await Promise.all([getTools(), getPrompts()]);
  const day = Math.floor(Date.now() / 86_400_000);
  const discovery = tools[day % tools.length]; // a different tool every day
  const picks = featured.flatMap((s) => tools.filter((t) => t.slug === s));
  const trending = [0, 1, 2, 3, 4, 5].map((i) => tools[(day + i * 5 + 1) % tools.length]);
  const jsonLd = {
    "@context": "https://schema.org", "@type": "WebSite", name: "AIVault", url: siteUrl,
    potentialAction: { "@type": "SearchAction", target: `${siteUrl}/tools?q={q}`, "query-input": "required name=q" },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="grid grid-cols-1 items-center gap-10 pt-12 lg:grid-cols-[1.4fr_1fr] lg:pt-20">
        <div>
          <h1 className="text-5xl leading-[1.05] font-bold sm:text-6xl">Discover the Best AI Tools in One Place</h1>
          <p className="mt-5 mb-8 max-w-xl text-lg text-muted">Explore AI tools, prompts, workflows, models and resources curated for developers, creators, businesses, students and professionals.</p>
          <SearchBox tools={tools} />
          <ul className="mt-4 flex flex-wrap gap-2" aria-label="Popular searches">
            {popular.map((q) => (
              <li key={q}><Link href={`/tools?q=${encodeURIComponent(q)}`} className="block rounded-full border border-line px-3 py-1 text-sm text-muted hover:border-primary hover:text-fg">{q}</Link></li>
            ))}
          </ul>
        </div>
        {/* App Store style "Today" card: the daily discovery */}
        <Link href={`/tools/${discovery.slug}`} className="lift flex min-h-96 flex-col justify-between rounded-[28px] bg-gradient-to-br from-[#4f46e5] via-[#6d28d9] to-[#0e7490] p-7 text-white shadow-2xl">
          <p className="font-display text-lg">Today&apos;s discovery</p>
          <ToolIcon tool={discovery} className="size-28 rounded-[26%] border border-white/30 text-5xl" />
          <div>
            <h2 className="text-4xl font-bold">{discovery.name}</h2>
            <p className="mt-2 text-white/90">{discovery.description}</p>
          </div>
        </Link>
      </div>

      <TrendingToday tools={tools} picks={trending} />
      <Section title="Featured AI tools" href="/tools"><Grid>{picks.map((t) => <ToolCard key={t.slug} tool={t} />)}</Grid></Section>
      <RecentAndRecommended tools={tools} />
      <Section title="Categories" href="/categories">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-5">
          {categories.map((c) => <CategoryTile key={c.slug} category={c} count={tools.filter((t) => t.category === c.slug).length} />)}
        </div>
      </Section>
      <Section title="Top collections" href="/collections"><Grid>{collections.map((c) => <CollectionCard key={c.slug} collection={c} tools={tools} />)}</Grid></Section>
      <Section title="Latest AI news">
        <Grid>
          {newsSources.map((n) => (
            <a key={n.url} href={n.url} target="_blank" rel="noopener noreferrer" className="glass lift flex items-center justify-between rounded-card p-5 font-medium">
              {n.name} <ArrowUpRight className="size-4 text-link" aria-hidden />
            </a>
          ))}
        </Grid>
      </Section>
      <Section title="Popular prompt packs" href="/prompts"><Grid>{prompts.slice(0, 4).map((p) => <PromptCard key={p.slug} prompt={p} />)}</Grid></Section>
      <Section title="What members say"><Testimonials /></Section>
      <Card className="mt-16 flex flex-col items-center gap-4 py-12 text-center">
        <h2 className="text-3xl font-semibold">Get new AI tools by email</h2>
        <p className="max-w-md text-muted">A short round-up of new listings and prompts.</p>
        <Newsletter />
      </Card>
    </>
  );
}
