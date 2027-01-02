import Link from "next/link";
import { CollectionCard, Grid, ToolCard } from "@/components/cards";
import { DropZone } from "@/components/drop-zone";
import { NewsCarousel } from "@/components/news-carousel";
import { Newsletter } from "@/components/newsletter";
import { SavedTools, UtilityGrid, UtilityIcon } from "@/components/utility-card";
import { Card, Section } from "@/components/ui";
import { quickActions, utilities, utilityBySlug, utilityCategories } from "@/data/utilities";
import { getCategories, getCollections, getSettings, getTools } from "@/lib/catalog";
import { getAiNews } from "@/lib/news";
import { gradient } from "@/lib/hues";
import { siteUrl } from "@/lib/utils";

export default async function Home() {
  const [tools, categories, collections, { home }, news] = await Promise.all([getTools(), getCategories(), getCollections(), getSettings(), getAiNews()]);
  const checked = tools.filter((t) => t.checkedOn).slice(0, 6);
  const jsonLd = { "@context": "https://schema.org", "@type": "WebSite", name: "AIVault", url: siteUrl,
    potentialAction: { "@type": "SearchAction", target: `${siteUrl}/tools?q={q}`, "query-input": "required name=q" } };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header className="pt-10 pb-6 text-center">
        <h1 className="type-hero">Your AI toolbox.</h1>
        <p className="mx-auto mt-3 max-w-2xl text-lg text-muted">{utilities.length} free tools that run in your browser, and {tools.length} AI tools to search and compare.</p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <Link href="/free-tools" className="chip !bg-primary !text-white">All free tools</Link>
          <Link href="/tools" className="chip">Find an AI tool</Link>
          <Link href="/guides/dm-automation" className="chip">Automate your DMs</Link>
        </div>
      </header>
      <DropZone />

      <Section title="Quick actions"><UtilityGrid tools={quickActions.flatMap((s) => utilityBySlug(s) ?? [])} /></Section>
      <Section title="Recently used" href="/recent"><SavedTools list="recent-tools" limit={6} empty="Tools you open will show here." /></Section>
      <Section title="Your favorites" href="/favorites"><SavedTools list="fav-tools" limit={6} empty="Star a tool to keep it here." /></Section>

      <Section title="Browse free tools" href="/free-tools">
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {utilityCategories.map((c) => (
            <Link key={c.slug} href={`/free-tools/c/${c.slug}`} className="lift rounded-card border border-line bg-solid p-4">
              <UtilityIcon category={c.slug} />
              <span className="mt-3 block font-semibold">{c.name}</span>
              <span className="block text-sm text-muted">{utilities.filter((u) => u.category === c.slug).length} tools. {c.blurb}.</span>
            </Link>
          ))}
        </div>
      </Section>

      <Section title="AI tools by category" href="/categories">
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {["chatbots", "image-generation", "video-generation", "coding", "writing", "education", "agents", "dm-automation"].flatMap((s) => categories.filter((c) => c.slug === s)).map((c) => (
            <Link key={c.slug} href={`/categories/${c.slug}`} className="lift rounded-card p-4 text-white" style={{ background: gradient(c.slug) }}>
              <span className="block font-bold">{c.name}</span>
              <span className="block text-sm">{tools.filter((t) => t.category === c.slug).length} tools</span>
            </Link>
          ))}
        </div>
      </Section>
      <Section title="Free plan checked" href="/tools"><Grid>{checked.map((t) => <ToolCard key={t.slug} tool={t} />)}</Grid></Section>
      <Section title="Collections" href="/collections">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{collections.slice(0, 8).map((c) => <CollectionCard key={c.slug} collection={c} tools={tools} />)}</div>
      </Section>
      <Section title="AI news" href="/news"><NewsCarousel items={news.slice(0, 8)} /></Section>

      <Section title="What happens to your files">
        <div className="grid gap-3 md:grid-cols-3">
          {[["Free tools stay local", "Files and text you open in a free tool are processed on your device and not uploaded."], ["No account needed", "Every free tool works without signing in. Favorites are kept in this browser."], ["The rest of the site", "Accounts, reviews and visit analytics work as described in the privacy policy."]].map(([title, text]) => (
            <Card key={title}><h3 className="font-semibold">{title}</h3><p className="mt-1 text-sm text-muted">{text}</p></Card>
          ))}
        </div>
      </Section>
      <Section title="Questions people ask">
        <div className="max-w-3xl">
          {[["Is AIVault free?", "Yes. The free tools and the AI directory need no account."], ["Are the AI tools free?", "Each listing shows its pricing. Prices change, so check the official site before paying."], ["Do the free tools work on a phone?", "Yes. Very large videos or PDFs may be slow on older phones."], ["Can I add a tool?", "Yes. Use Submit tool; an admin reviews every submission."]].map(([q, a]) => (
            <details key={q} className="border-b border-line py-4"><summary className="cursor-pointer text-lg font-semibold">{q}</summary><p className="mt-2 text-muted">{a}</p></details>
          ))}
        </div>
      </Section>
      <Card className="mt-12 flex flex-col items-center gap-3 py-10 text-center">
        <h2 className="text-2xl font-semibold">{home.newsletterTitle}</h2>
        <p className="max-w-md text-muted">{home.newsletterText}</p>
        <Newsletter />
      </Card>
    </>
  );
}
