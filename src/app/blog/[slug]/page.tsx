import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageTitle } from "@/components/ui";
import { getPosts } from "@/lib/catalog";

type Props = { params: Promise<{ slug: string }> };
export async function generateStaticParams() {
  return (await getPosts()).map((p) => ({ slug: p.slug }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = (await getPosts()).find((x) => x.slug === slug);
  return p ? { title: p.title, description: p.summary, alternates: { canonical: `/blog/${p.slug}` } } : {};
}
export default async function Post({ params }: Props) {
  const { slug } = await params;
  const post = (await getPosts()).find((p) => p.slug === slug);
  if (!post) notFound();
  return (
    <article className="mx-auto max-w-2xl">
      <PageTitle title={post.title}>{post.summary}</PageTitle>
      <div className="space-y-4 text-lg leading-relaxed">{post.body.map((p) => <p key={p}>{p}</p>)}</div>
    </article>
  );
}
