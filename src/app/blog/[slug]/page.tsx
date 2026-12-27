import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ShareButton } from "@/components/actions";
import { BlogNav } from "@/components/blog-nav";
import { ReadingBar } from "@/components/reading-bar";
import { Button } from "@/components/ui";
import { niceDate, parseArticle, readingMinutes, type Block } from "@/lib/article";
import { getPosts, getTools } from "@/lib/catalog";
import { siteUrl } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };
export async function generateStaticParams() {
  return (await getPosts()).map((p) => ({ slug: p.slug }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = (await getPosts()).find((x) => x.slug === slug);
  return p ? { title: p.title, description: p.summary, alternates: { canonical: p.canonical ?? `/blog/${p.slug}` } } : {};
}

// Turns [words](link) into links. Only web links and links inside this site are allowed.
function Rich({ text }: { text: string }) {
  const parts = text.split(/\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/(?!\/)[^\s)]*)\)/g);
  return <>{parts.map((part, i) => (i % 3 === 0 ? part : i % 3 === 1 ? <a key={i} href={parts[i + 1]} className="text-link underline">{part}</a> : null))}</>;
}

// Plain headings with a "#" link, the way documentation pages do it.
function Heading({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="group scroll-mt-24 border-b border-line pt-6 pb-2 text-xl font-semibold">
      {children} <a href={`#${id}`} aria-label="Link to this section" className="text-muted opacity-0 group-hover:opacity-100 focus:opacity-100">#</a>
    </h2>
  );
}

function ArticleBlock({ block }: { block: Block }) {
  if (block.type === "heading") return <Heading id={block.id}>{block.text}</Heading>;
  if (block.type === "list") return <ul className="list-disc space-y-1.5 pl-5">{block.items.map((x) => <li key={x}><Rich text={x} /></li>)}</ul>;
  if (block.type === "tip") return <p className="border-l-4 border-primary bg-primary/5 py-2 pl-4"><strong>Note: </strong><Rich text={block.text} /></p>;
  if (block.type === "text") return <p><Rich text={block.text} /></p>;

  // A numbered entry: heading, text, then the facts AIVault has about the tool.
  const { tool } = block;
  const facts = tool ? [["Price", tool.pricing], ["Free tier", tool.freeTier ? "Yes" : "No"], ["Good at", tool.pros.join(". ")], ["Watch out for", tool.cons.join(". ")]] : [];
  return (
    <>
      <Heading id={block.id}>{block.number}. {block.title}</Heading>
      <p><Rich text={block.text} /></p>
      {tool && (
        <>
          <dl className="grid grid-cols-[8rem_minmax(0,1fr)] gap-y-1 text-sm">
            {facts.map(([label, value]) => <div key={label} className="contents"><dt className="text-muted">{label}</dt><dd>{value}</dd></div>)}
          </dl>
          <p className="text-sm"><Link href={`/tools/${tool.slug}`} className="text-link underline">{tool.name} details</Link></p>
        </>
      )}
    </>
  );
}

export default async function Post({ params }: Props) {
  const { slug } = await params;
  const [posts, tools] = await Promise.all([getPosts(), getTools()]);
  const post = posts.find((p) => p.slug === slug);
  if (!post) notFound();

  const { blocks, faqs } = parseArticle(post.body, tools);
  const contents = blocks.flatMap((b) => (b.type === "heading" ? [{ id: b.id, label: b.text }] : b.type === "entry" ? [{ id: b.id, label: b.title }] : []));
  const compared = blocks.flatMap((b) => (b.type === "entry" && b.tool ? [b.tool] : []));
  // Newest first, so "previous" and "next" follow the sidebar.
  const ordered = [...posts].sort((x, y) => y.date.localeCompare(x.date));
  const at = ordered.findIndex((p) => p.slug === slug);
  const previous = ordered[at - 1];
  const next = ordered[at + 1];
  const url = `${siteUrl}/blog/${post.slug}`;
  const jsonLd = { "@context": "https://schema.org", "@type": "BlogPosting", headline: post.title, description: post.summary, datePublished: post.date, url };
  const share = encodeURIComponent(url);

  const toc = contents.length > 1 && (
    <ul className="border-l border-line text-sm">{contents.map((c) => <li key={c.id}><a href={`#${c.id}`} className="block py-1 pl-3 text-muted hover:text-fg">{c.label}</a></li>)}</ul>
  );

  return (
    <div className="grid grid-cols-1 items-start gap-8 pt-8 lg:grid-cols-[13rem_minmax(0,1fr)] xl:grid-cols-[13rem_minmax(0,1fr)_13rem]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <ReadingBar />
      <aside className="sticky top-24 hidden max-h-[calc(100vh-7rem)] overflow-y-auto lg:block"><BlogNav posts={ordered} current={slug} /></aside>

      <article className="min-w-0 max-w-2xl space-y-4 leading-7">
        <p className="text-sm text-muted"><Link href="/blog" className="underline">Blog</Link> / {post.title}</p>
        <h1 className="text-3xl font-bold">{post.title}</h1>
        <p className="text-muted">{post.summary}</p>
        <p className="border-b border-line pb-4 text-sm text-muted">Last updated {niceDate(post.date)}. {readingMinutes(post.body)} min read.</p>
        {toc && <details className="border border-line p-3 xl:hidden"><summary className="cursor-pointer font-semibold">On this page</summary><div className="mt-2">{toc}</div></details>}

        {blocks.map((b, i) => <ArticleBlock key={i} block={b} />)}

        {compared.length > 1 && (
          <>
            <Heading id="comparison">Comparison</Heading>
            <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Comparison table">
              <table className="w-full min-w-[30rem] border-collapse text-left text-sm">
                <thead><tr>{["Tool", "Best for", "Price", "Free tier"].map((h) => <th key={h} scope="col" className="border border-line p-2">{h}</th>)}</tr></thead>
                <tbody>{compared.map((t) => (
                  <tr key={t.slug}>
                    <th scope="row" className="border border-line p-2"><Link href={`/tools/${t.slug}`} className="text-link underline">{t.name}</Link></th>
                    <td className="border border-line p-2">{t.useCases}</td><td className="border border-line p-2">{t.pricing}</td><td className="border border-line p-2">{t.freeTier ? "Yes" : "No"}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
            <p className="text-sm text-muted">From AIVault listings. Check each vendor&apos;s site for current plans.</p>
          </>
        )}

        {faqs.length > 0 && (
          <>
            <Heading id="faq">Frequently asked questions</Heading>
            {faqs.map((f) => <div key={f.q}><h3 className="font-semibold">{f.q}</h3><p className="text-muted"><Rich text={f.a} /></p></div>)}
          </>
        )}

        <div className="flex flex-wrap items-center gap-2 border-t border-line pt-5">
          <span className="mr-1 text-sm font-semibold">Share</span>
          <Button size="sm" variant="outline" asChild><a href={`https://wa.me/?text=${encodeURIComponent(`${post.title} ${url}`)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a></Button>
          <Button size="sm" variant="outline" asChild><a href={`https://www.linkedin.com/sharing/share-offsite/?url=${share}`} target="_blank" rel="noopener noreferrer">LinkedIn</a></Button>
          <ShareButton title={post.title} />
        </div>

        {(previous || next) && (
          <nav aria-label="More articles" className="flex justify-between gap-4 text-sm">
            <span>{previous && <Link href={`/blog/${previous.slug}`} className="text-link underline">Previous: {previous.title}</Link>}</span>
            <span className="text-right">{next && <Link href={`/blog/${next.slug}`} className="text-link underline">Next: {next.title}</Link>}</span>
          </nav>
        )}
      </article>

      <aside className="sticky top-24 hidden max-h-[calc(100vh-7rem)] overflow-y-auto xl:block">{toc && <><p className="mb-2 text-sm font-semibold">On this page</p>{toc}</>}</aside>
    </div>
  );
}
