import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, Minus } from "lucide-react";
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
    ["Platforms", tool.platforms.join(", ")], ["Licence", tool.license ?? ""], ["Privacy", tool.privacy],
  ].filter(([, v]) => v);

  return (
    <article>
      {/* Escaping "<" stops user-submitted text from closing the script tag. */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <RecordView slug={tool.slug} />
      <header className="flex flex-col gap-6 pt-10 sm:flex-row sm:items-center">
        <ToolIcon tool={tool} className="size-28 text-4xl" />
        <div className="flex-1">
          <h1 className="text-3xl font-bold">{tool.name}</h1>
          <p className="mt-1 text-lg text-muted">{tool.description}</p>
          <p className="mt-2 text-sm">
            <Link href={`/categories/${tool.category}`} className="text-link underline">{category?.name}</Link>
            <span className="text-muted">, {tool.subcategory}</span>
          </p>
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

      <div className="mt-8 grid gap-4 lg:grid-cols-3">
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
      <Reviews toolSlug={tool.slug} />
      {tool.pricing === "Paid" && freeOptions.length > 0 && <Section title="Start with these for free"><Grid>{freeOptions.map((t) => <ToolCard key={t.slug} tool={t} />)}</Grid></Section>}
      {alternatives.length > 0 && <Section title="Alternatives"><Grid>{alternatives.map((t) => <ToolCard key={t.slug} tool={t} />)}</Grid></Section>}
      {others.length > 0 && <Section title="Related tools"><Grid>{others.map((t) => <ToolCard key={t.slug} tool={t} />)}</Grid></Section>}
    </article>
  );
}
