import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageTitle } from "@/components/ui";
import { posts } from "@/data/content";

type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => posts.map((p) => ({ slug: p.slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = posts.find((x) => x.slug === slug);
  return p ? { title: p.title, description: p.summary, alternates: { canonical: `/blog/${p.slug}` } } : {};
}
export default async function Post({ params }: Props) {
  const { slug } = await params;
  const post = posts.find((p) => p.slug === slug);
  if (!post) notFound();
  return (
    <article className="mx-auto max-w-2xl">
      <PageTitle title={post.title}>{post.summary}</PageTitle>
      <div className="space-y-4 text-lg leading-relaxed">{post.body.map((p) => <p key={p}>{p}</p>)}</div>
    </article>
  );
}
