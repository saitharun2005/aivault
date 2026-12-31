import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, Minus } from "lucide-react";
import { RecentAndRecommended } from "@/components/recent";
import { gradient } from "@/lib/hues";
import { RecordView, SaveButton, ShareButton, VisitButton } from "@/components/actions";
import { Grid, PromptCard, ToolCard, ToolIcon } from "@/components/cards";
import { ReportButton } from "@/components/report-button";
import { WhatsAppShare } from "@/components/whatsapp";
import { shortDate } from "@/lib/utils";
import { Reviews } from "@/components/reviews";
import { Badge, Button, Card, Section } from "@/components/ui";
import { alternatives as bestFree } from "@/data/alternatives";
import { getCategories, getPrompts, getTool, getTools, relatedTools } from "@/lib/catalog";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  // Every tool page is built ahead of time, so it opens at once.
  return (await getTools()).map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const tool = await getTool((await params).slug);
  if (!tool) return {};
  return {
    title: `${tool.name}: pricing, pros, cons and alternatives`,
    description: tool.description,
    alternates: { canonical: `/tools/${tool.slug}` },
    openGraph: { title: tool.name, description: tool.description },
  };
}

export default async function ToolPage({ params }: Props) {
  const tool = await getTool((await params).slug);
  if (!tool) notFound();
  const [all, prompts, categories] = await Promise.all([getTools(), getPrompts(), getCategories()]);
  const category = categories.find((c) => c.slug === tool.category);
  const related = relatedTools(tool, all, 8);
  const alternatives = related.filter((t) => t.category === tool.category).slice(0, 4);
  const others = related.filter((t) => !alternatives.includes(t)).slice(0, 4);
  const freeOptions = (bestFree[tool.slug] ?? []).flatMap(([slug]) => all.filter((t) => t.slug === slug));
  const packs = prompts.filter((p) => p.tool === tool.slug);
  const jsonLd = {
    "@context": "https://schema.org", "@type": "SoftwareApplication",
    name: tool.name, description: tool.description, url: tool.website,
    applicationCategory: category?.name, operatingSystem: tool.platforms.join(", ") || undefined,
    author: tool.developer ? { "@type": "Organization", name: tool.developer } : undefined,
  };
  const facts = [
    ["Developer", tool.developer], ["Launched", tool.launched], ["Pricing", tool.pricing],
    ["Free tier", tool.freeTier ? "Yes" : "No"], ["API", tool.api ? "Available" : "Not listed"],
    ["Platforms", tool.platforms.join(", ")], ["Languages", tool.languages ?? ""], ["Licence", tool.license ?? ""], ["Privacy", tool.privacy],
  ].filter(([, v]) => v);

  return (
    <article>
      {/* Escaping "<" stops user-submitted text from closing the script tag. */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <RecordView slug={tool.slug} />
      <nav aria-label="Breadcrumb" className="mt-4 text-sm text-muted"><Link href="/tools" className="hover:text-link">Tools</Link> / <Link href={`/categories/${tool.category}`} className="hover:text-link">{category?.name}</Link> / {tool.name}</nav>
      <header className="mt-3 overflow-hidden rounded-[32px] border border-line bg-solid">
        <div aria-hidden className="relative h-36 sm:h-52" style={{ background: gradient(tool.category) }}>
          <span className="absolute -top-16 right-10 size-64 rounded-full border border-white/30" />
          <span className="absolute -bottom-24 right-48 size-52 rounded-full bg-white/10" />
        </div>
        <div className="px-5 pb-6 sm:px-10">
          <ToolIcon tool={tool} className="relative -mt-14 size-28 border-4 border-solid text-4xl" />
          <h1 className="type-page mt-4">{tool.name}</h1>
          <p className="mt-2 max-w-2xl text-lg text-muted">{tool.description}</p>
          <p className="mt-2 text-sm text-muted">{tool.subcategory} by {tool.developer}, {tool.pricing}</p>
        </div>
      </header>
      <div className="mt-6 flex flex-wrap gap-2">
        <VisitButton slug={tool.slug} href={tool.website} />
        <SaveButton type="tool" slug={tool.slug} name={tool.name} />
        <ShareButton title={tool.name} />
        <Button variant="outline" asChild><Link href={`/compare?tools=${[tool, ...alternatives.slice(0, 2)].map((t) => t.slug).join(",")}`}>Compare</Link></Button>
        <WhatsAppShare text={`${tool.name}: ${tool.description}`} path={`/tools/${tool.slug}`} />
        <ReportButton slug={tool.slug} name={tool.name} />
      </div>
      {tool.checkedOn && (
        <p className="mt-4 rounded-card border border-primary/40 bg-primary/5 p-3 text-sm">
          <strong>Free plan checked {shortDate(tool.checkedOn)}.</strong> {tool.freeNote}{" "}
          {tool.checkSource?.startsWith("https://") && <a href={tool.checkSource} target="_blank" rel="noopener noreferrer" className="text-link underline">Source</a>}
        </p>
      )}
      {tool.unchecked && !tool.checkedOn && (
        <p className="mt-4 rounded-card border border-line p-3 text-sm">
          Added from a community list. Pricing and details have not been checked yet, so confirm them on the official site.
        </p>
      )}
      <ul className="mt-5 flex flex-wrap gap-2" aria-label="Tags">{tool.tags.map((t) => <li key={t}><Link href={`/tools?q=${encodeURIComponent(t)}`}><Badge>{t}</Badge></Link></li>)}</ul>

      <nav aria-label="On this page" className="sticky top-16 z-30 -mx-4 mt-8 flex gap-2 overflow-x-auto bg-bg/90 px-4 py-2 backdrop-blur [scrollbar-width:none]">
        {[["overview", "Overview"], ["reviews", "Reviews"], ["alternatives", "Alternatives"], ["faq", "Questions"]].map(([id, label]) => <a key={id} href={`#${id}`} className="chip shrink-0">{label}</a>)}
      </nav>
      <div id="overview" className="mt-4 grid scroll-mt-32 gap-4 lg:grid-cols-3">
        <Card>
          <h2 className="mb-3 text-lg font-semibold">Pros</h2>
          <ul className="space-y-2">{tool.pros.map((p) => <li key={p} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />{p}</li>)}</ul>
          <h2 className="mt-5 mb-3 text-lg font-semibold">Cons</h2>
          <ul className="space-y-2">{tool.cons.map((p) => <li key={p} className="flex gap-2"><Minus className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />{p}</li>)}</ul>
        </Card>
        <Card className="lg:col-span-2">
          <h2 className="mb-3 text-lg font-semibold">Details</h2>
          <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
            {facts.map(([k, v]) => <div key={k}><dt className="text-sm text-muted">{k}</dt><dd>{v}</dd></div>)}
          </dl>
          <p className="mt-4 flex flex-wrap gap-4 text-sm">
            {tool.docs && <a className="text-link underline" href={tool.docs} target="_blank" rel="noopener noreferrer">Documentation</a>}
            {tool.github && <a className="text-link underline" href={tool.github} target="_blank" rel="noopener noreferrer">GitHub</a>}
          </p>
        </Card>
      </div>

      {(tool.screenshots.length > 0 || tool.videoUrl) && (
        <Section title="Screenshots and demo">
          {tool.videoUrl?.startsWith("https://www.youtube.com/embed/") && (
            <iframe src={tool.videoUrl} title={`${tool.name} video demo`} loading="lazy" allowFullScreen className="mb-4 aspect-video w-full rounded-card" />
          )}
          {tool.screenshots.length ? (
            <div className="flex snap-x gap-4 overflow-x-auto">
              {tool.screenshots.map((src, i) => <Image key={src} src={src} alt={`${tool.name} screenshot ${i + 1}`} width={640} height={400} className="snap-start rounded-card" />)}
            </div>
          ) : null}
        </Section>
      )}
      {tool.tutorials.length > 0 && (
        <Section title="Tutorials"><ul>{tool.tutorials.map((t) => <li key={t.url}><a href={t.url} className="text-link underline">{t.title}</a></li>)}</ul></Section>
      )}
      {packs.length > 0 && <Section title="Prompt packs"><Grid>{packs.map((p) => <PromptCard key={p.slug} prompt={p} />)}</Grid></Section>}
      <div id="reviews" className="scroll-mt-32"><Reviews toolSlug={tool.slug} /></div>
      <div id="alternatives" className="scroll-mt-32" />
      {tool.pricing === "Paid" && freeOptions.length > 0 && <Section title="Start with these for free"><Grid>{freeOptions.map((t) => <ToolCard key={t.slug} tool={t} />)}</Grid></Section>}
      {alternatives.length > 0 && <Section title="Alternatives"><Grid>{alternatives.map((t) => <ToolCard key={t.slug} tool={t} />)}</Grid></Section>}
      {others.length > 0 && <Section title="Related tools"><Grid>{others.map((t) => <ToolCard key={t.slug} tool={t} />)}</Grid></Section>}
      <div id="faq" className="scroll-mt-32">
        <Section title={`Questions about ${tool.name}`}>
          <div className="max-w-3xl">
            {[[`Is ${tool.name} free?`, tool.freeNote ?? (tool.freeTier ? "It can be started for free. Limits can apply, so check the official site." : "No free tier is listed for it.")],
              [`What is ${tool.name} good for?`, tool.useCases], [`Where can I use it?`, tool.platforms.join(", ")], [`Does it have an API?`, tool.api ? "Yes, an API is listed." : "No API is listed."]].filter(([, a]) => a).map(([q, a]) => (
              <details key={q} className="border-b border-line py-4"><summary className="cursor-pointer text-lg font-semibold">{q}</summary><p className="mt-2 text-muted">{a}</p></details>
            ))}
          </div>
        </Section>
      </div>
      <RecentAndRecommended />
    </article>
  );
}
