import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CopyButton, LikeButton, SaveButton, ShareButton } from "@/components/actions";
import { Comments } from "@/components/prompt-parts";
import { Badge, Card, PageTitle } from "@/components/ui";
import { getPrompts, getTool } from "@/lib/catalog";

type Props = { params: Promise<{ slug: string }> };
const find = async (slug: string) => (await getPrompts()).find((p) => p.slug === slug);

export async function generateStaticParams() {
  return (await getPrompts()).map((p) => ({ slug: p.slug }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await find((await params).slug);
  return p ? { title: `${p.title} prompt`, description: p.preview, alternates: { canonical: `/prompts/${p.slug}` } } : {};
}

export default async function PromptPage({ params }: Props) {
  const prompt = await find((await params).slug);
  if (!prompt) notFound();
  const tool = await getTool(prompt.tool);
  return (
    <article className="mx-auto max-w-3xl">
      <PageTitle title={prompt.title}>{prompt.preview}</PageTitle>
      <ul className="mb-4 flex flex-wrap gap-2">
        {[prompt.difficulty, `${prompt.minutes} min`, prompt.language, `By ${prompt.author}`, ...prompt.tags].map((x) => <li key={x}><Badge>{x}</Badge></li>)}
      </ul>
      <Card><pre className="font-sans whitespace-pre-wrap">{prompt.prompt}</pre></Card>
      <div className="mt-4 flex flex-wrap gap-2">
        <CopyButton text={prompt.prompt} />
        <LikeButton slug={prompt.slug} />
        <SaveButton type="prompt" slug={prompt.slug} name={prompt.title} />
        <ShareButton title={prompt.title} />
      </div>
      {tool && <p className="mt-4 text-muted">Written for <Link className="text-link underline" href={`/tools/${tool.slug}`}>{tool.name}</Link>.</p>}
      <Comments promptSlug={prompt.slug} />
    </article>
  );
}
