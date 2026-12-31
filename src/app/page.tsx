import Link from "next/link";
import { CollectionCard, Grid, PromptCard, ToolCard, ToolIcon, WorkflowCard } from "@/components/cards";
import { Stage } from "@/components/stage";
import { TrendingToday } from "@/components/trending-today";
import { Testimonials } from "@/components/testimonials";
import { gradient } from "@/lib/hues";
import { SearchBox } from "@/components/search-box";
import { Newsletter } from "@/components/newsletter";
import { TaskPicker } from "@/components/task-picker";
import { NewsCarousel } from "@/components/news-carousel";
import { CoverArt } from "@/components/cover-art";
import { getAiNews } from "@/lib/news";
import { Card, Section } from "@/components/ui";
import { tasks } from "@/data/tasks";
import { getCategories, getCollections, getPosts, getPrompts, getSettings, getTools, getWorkflows } from "@/lib/catalog";
import { siteUrl } from "@/lib/utils";

const paths = [
  { title: "I'm a student", kits: ["exam-prep", "final-year-project", "resume-interview"] },
  { title: "I'm working", kits: ["office-writing", "coding-starter", "resume-interview"] },
];

export default async function Home() {
  const [tools, collections, posts, { home }, news, categories, prompts, workflows] = await Promise.all([getTools(), getCollections(), getPosts(), getSettings(), getAiNews(), getCategories(), getPrompts(), getWorkflows()]);
  const bySlug = new Map(tools.map((t) => [t.slug, t]));
  const picker = tasks.map((task) => ({
    slug: task.slug, label: task.label,
    picks: task.picks.flatMap(([slug, how]) => {
      const t = bySlug.get(slug);
      return t ? [{ slug, how, name: t.name, website: t.website, logoUrl: t.logoUrl, checked: Boolean(t.checkedOn) }] : [];
    }),
  })).filter((task) => task.picks.length);
  const checked = tools.filter((t) => t.checkedOn).sort((a, b) => b.checkedOn!.localeCompare(a.checkedOn!)).slice(0, 8);
  const featured = [...checked, ...tools.filter((t) => !t.checkedOn && !t.unchecked)].slice(0, 8);
  const newest = tools.filter((t) => !t.unchecked && /^\d{4}$/.test(t.launched)).sort((a, b) => b.launched.localeCompare(a.launched)).slice(0, 4);
  const floating = ["chatgpt", "midjourney", "notebooklm", "cursor", "perplexity", "runway"].flatMap((s) => bySlug.get(s) ?? []);
  const latest = [...posts].sort((a, b) => b.date.localeCompare(a.date))[0];
  const jsonLd = {
    "@context": "https://schema.org", "@type": "WebSite", name: "AIVault", url: siteUrl,
    potentialAction: { "@type": "SearchAction", target: `${siteUrl}/tools?q={q}`, "query-input": "required name=q" },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Stage className="mt-4 px-5 py-12 sm:px-10 sm:py-20">
        {/* Real tool icons floating at the sides on wide screens */}
        <div aria-hidden className="pointer-events-none absolute inset-0 hidden xl:block" style={{ translate: "var(--px, 0) var(--py, 0)" }}>
          {floating.map((t, i) => <div key={t.slug} className="float absolute" style={{ left: `${[5, 12, 4, 89, 83, 90][i]}%`, top: `${[14, 44, 72, 12, 46, 74][i]}%`, animationDelay: `${i * -1.3}s` }}><ToolIcon tool={t} className="size-16 ring-1 ring-white/30" /></div>)}
        </div>
        <div className="relative mx-auto max-w-2xl text-center">
          <h1 className="type-hero">{home.question}</h1>
          <p className="mx-auto mt-5 mb-8 max-w-xl text-lg text-white/75">{home.questionHint}</p>
          <SearchBox />
          <ul className="mt-5 flex flex-wrap justify-center gap-2" aria-label="Trending tags">
            {["resume", "video", "agent", "images", "study", "code"].map((t) => <li key={t}><Link href={`/tools?q=${t}`} className="glass lift inline-flex rounded-full px-4 py-1.5 text-sm">{t}</Link></li>)}
          </ul>
          <ul className="mt-3 flex flex-wrap justify-center gap-x-5 gap-y-1 text-sm text-white/75" aria-label="Quick filters">
            {[["/tools?free=1", "Free to start"], ["/tools?open=1", "Open source"], ["/tools?nologin=1", "No login"], ["/tools?api=1", "Has API"]].map(([href, label]) => <li key={href}><Link href={href} className="underline underline-offset-4 hover:text-white">{label}</Link></li>)}
          </ul>
          <dl className="mt-10 flex justify-center gap-8 sm:gap-14">
            {[[tools.length, "tools"], [categories.length, "categories"], [tools.filter((t) => t.freeTier).length, "free to start"]].map(([n, label]) => <div key={label}><dd className="font-display text-3xl font-extrabold sm:text-4xl">{n}</dd><dt className="text-sm text-white/70">{label}</dt></div>)}
          </dl>
        </div>
      </Stage>

      <div className="mt-10 grid items-start gap-8 lg:grid-cols-2">
        <div className="min-w-0">
          <h2 className="type-section mb-4">What do you want to do?</h2>
          <TaskPicker tasks={picker} />
        </div>
        <div className="min-w-0">
          <div className="mb-4 flex items-end justify-between gap-3">
            <h2 className="type-section">AI news</h2>
            <Link href="/news" className="text-sm font-medium text-link hover:underline">All news</Link>
          </div>
          <NewsCarousel items={news.slice(0, 8)} />
        </div>
      </div>

      <TrendingToday picks={featured.slice(0, 6)} />
      <Section title="Editor's picks" href="/tools"><Grid>{featured.slice(0, 8).map((t) => <ToolCard key={t.slug} tool={t} />)}</Grid></Section>
      <Section title="New releases" href="/tools?sort=new"><Grid>{newest.map((t) => <ToolCard key={t.slug} tool={t} />)}</Grid></Section>
      <Section title="Top categories" href="/categories">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {categories.slice(0, 8).map((c) => (
            <Link key={c.slug} href={`/categories/${c.slug}`} className="lift relative overflow-hidden rounded-card p-5 text-white" style={{ background: gradient(c.slug) }}>
              <span aria-hidden className="absolute -top-8 -right-8 size-28 rounded-full bg-white/15" />
              <span className="block text-lg font-bold">{c.name}</span>
              <span className="block text-sm">{tools.filter((t) => t.category === c.slug).length} tools</span>
            </Link>
          ))}
        </div>
      </Section>
      <Section title="Collections" href="/collections">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{collections.slice(0, 8).map((c) => <CollectionCard key={c.slug} collection={c} tools={tools} />)}</div>
      </Section>
      <Section title="Compare side by side" href="/compare">
        <div className="grid gap-4 md:grid-cols-3">
          {[["chatgpt", "claude", "gemini"], ["cursor", "github-copilot"], ["runway", "kling"]].map((set) => {
            const items = set.flatMap((s) => bySlug.get(s) ?? []);
            return (
              <Link key={set.join()} href={`/compare?tools=${set.join(",")}`} className="glass lift rounded-card p-5">
                <span className="flex -space-x-2">{items.map((t) => <ToolIcon key={t.slug} tool={t} className="size-12 border-2 border-solid text-base" />)}</span>
                <span className="mt-3 block font-semibold">{items.map((t) => t.name).join(" vs ")}</span>
              </Link>
            );
          })}
        </div>
      </Section>
      <Section title="Popular prompts" href="/prompts"><Grid>{prompts.slice(0, 4).map((p) => <PromptCard key={p.slug} prompt={p} />)}</Grid></Section>
      <Section title="Workflows" href="/workflows"><div className="grid gap-4 md:grid-cols-3">{workflows.slice(0, 3).map((w) => <WorkflowCard key={w.slug} workflow={w} />)}</div></Section>
      <Section title="AI by profession and industry">
        <ul className="flex flex-wrap gap-2">
          {[["Students", "/collections/exam-prep"], ["Job seekers", "/collections/resume-interview"], ["Developers", "/collections/coding-starter"], ["Office work", "/collections/office-writing"], ["Creators", "/collections/reels-shorts"], ["Designers", "/categories/image-generation"], ["Marketing", "/categories/marketing"], ["Finance", "/categories/finance"], ["Healthcare", "/categories/healthcare"], ["Legal", "/categories/legal"], ["Education", "/categories/education"]].map(([label, href]) => <li key={label}><Link href={href} className="chip">{label}</Link></li>)}
        </ul>
      </Section>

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

      {latest && (
        <Section title="Latest from the blog" href="/blog">
          <Link href={`/blog/${latest.slug}`} className="glass lift block rounded-card p-6">
            <h3 className="editorial text-2xl">{latest.title}</h3>
            <p className="mt-2 max-w-2xl text-muted">{latest.summary}</p>
          </Link>
        </Section>
      )}

      <Section title="From our members"><Testimonials /></Section>
      <Section title="Questions people ask">
        <div className="max-w-3xl">
          {[["Is AIVault free?", "Yes. Browsing, search and comparing need no account. Sign in to save tools."], ["Are the tools free?", "Each tool shows its pricing. Prices change, so check the official site before paying."], ["What does Free plan checked mean?", "We confirmed the free plan on the date shown, from the source linked on the tool page."], ["Can I add a tool?", "Yes. Use Submit tool; an admin reviews every submission."]].map(([q, a]) => (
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
