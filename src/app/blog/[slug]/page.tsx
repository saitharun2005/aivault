import { topicColour, topicName } from "@/lib/topics";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ShareButton } from "@/components/actions";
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
  return p ? { title: p.title, description: p.summary, alternates: { canonical: `/blog/${p.slug}` } } : {};
}

// Turns [words](link) into links. Only web links and links inside this site are allowed.
function Rich({ text }: { text: string }) {
  const parts = text.split(/\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/(?!\/)[^\s)]*)\)/g);
  return <>{parts.map((part, i) => (i % 3 === 0 ? part : i % 3 === 1 ? <a key={i} href={parts[i + 1]} className="text-link underline">{part}</a> : null))}</>;
}

function Heading({ id, children }: { id: string; children: React.ReactNode }) {
  return <h2 id={id} className="editorial scroll-mt-24 pt-6 text-3xl leading-tight">{children}</h2>;
}

function ArticleBlock({ block }: { block: Block }) {
  if (block.type === "heading") return <Heading id={block.id}>{block.text}</Heading>;
  if (block.type === "list") return <ul className="list-disc space-y-1.5 pl-6 marker:text-muted">{block.items.map((x) => <li key={x}><Rich text={x} /></li>)}</ul>;
  if (block.type === "tip") return <aside className="my-8 border-y-2 border-fg py-5 text-2xl leading-snug italic"><Rich text={block.text} /></aside>;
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
  const compared = blocks.flatMap((b) => (b.type === "entry" && b.tool ? [b.tool] : []));
  // Suggest the same topic first, then the newest.
  const more = posts.filter((p) => p.slug !== slug)
    .sort((x, y) => Number(y.topic === post.topic) - Number(x.topic === post.topic) || y.date.localeCompare(x.date))
    .slice(0, 3);
  const url = `${siteUrl}/blog/${post.slug}`;
  const jsonLd = { "@context": "https://schema.org", "@type": "BlogPosting", headline: post.title, description: post.summary, datePublished: post.date, url };
  const share = encodeURIComponent(url);

  return (
    <article className="pt-4">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <ReadingBar />
      <header className="rounded-card px-6 py-12 text-center text-white sm:py-20" style={{ background: topicColour(post.topic) }}>
        <p className="text-sm">{topicName(post.topic)}</p>
        <h1 className="editorial mx-auto mt-4 max-w-3xl text-4xl leading-[1.08] sm:text-6xl">{post.title}</h1>
        <p className="mx-auto mt-5 max-w-xl text-lg">{post.summary}</p>
        <p className="mt-6 text-sm">{niceDate(post.date)}, {readingMinutes(post.body)} min read</p>
      </header>

      <div className="prose-blog mx-auto mt-10 max-w-[40rem] space-y-5">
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

        <div className="flex flex-wrap items-center gap-2 border-t border-line pt-6 font-sans text-base">
          <span className="mr-1 text-sm font-semibold">Share</span>
          <Button size="sm" variant="outline" asChild><a href={`https://wa.me/?text=${encodeURIComponent(`${post.title} ${url}`)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a></Button>
          <Button size="sm" variant="outline" asChild><a href={`https://www.linkedin.com/sharing/share-offsite/?url=${share}`} target="_blank" rel="noopener noreferrer">LinkedIn</a></Button>
          <ShareButton title={post.title} />
        </div>

      </div>

      {more.length > 0 && (
        <section className="mt-16">
          <h2 className="editorial mb-4 text-3xl">Read next</h2>
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {more.map((p) => (
              <li key={p.slug} className="lift relative rounded-card border border-line border-t-[6px] bg-solid p-5" style={{ borderTopColor: topicColour(p.topic) }}>
                <p className="text-sm text-muted">{topicName(p.topic)}</p>
                <h3 className="editorial mt-1 text-xl leading-snug"><Link href={`/blog/${p.slug}`} className="after:absolute after:inset-0">{p.title}</Link></h3>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
