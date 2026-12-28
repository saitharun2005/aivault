"use client";
// Magazine-style list: topic buttons, one large lead story, then cards.
import Link from "next/link";
import { useState } from "react";
import { topicColour, topicName } from "@/lib/topics";

export type BlogCard = { slug: string; title: string; summary: string; topic?: string; meta: string };

export function BlogIndex({ posts }: { posts: BlogCard[] }) {
  const [topic, setTopic] = useState("All");
  const topics = ["All", ...new Set(posts.map((p) => topicName(p.topic)))];
  const shown = topic === "All" ? posts : posts.filter((p) => topicName(p.topic) === topic);
  const [lead, ...rest] = shown;

  return (
    <>
      <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Filter by topic">
        {topics.map((t) => (
          <button key={t} type="button" aria-pressed={t === topic} onClick={() => setTopic(t)}
            className="min-h-10 rounded-full border border-line px-4 text-sm aria-pressed:border-fg aria-pressed:bg-fg aria-pressed:text-bg">
            {t}
          </button>
        ))}
      </div>

      {lead && (
        <article className="relative rounded-card p-7 text-white sm:p-12" style={{ background: topicColour(lead.topic) }}>
          <p className="text-sm">{topicName(lead.topic)}</p>
          <h2 className="editorial mt-3 max-w-3xl text-4xl leading-[1.08] sm:text-6xl">
            <Link href={`/blog/${lead.slug}`} className="after:absolute after:inset-0">{lead.title}</Link>
          </h2>
          <p className="mt-4 max-w-xl text-lg">{lead.summary}</p>
          <p className="mt-8 text-sm">{lead.meta}</p>
        </article>
      )}

      <ul className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {rest.map((p) => (
          <li key={p.slug} className="lift relative flex flex-col rounded-card border border-line border-t-[6px] bg-solid p-6" style={{ borderTopColor: topicColour(p.topic) }}>
            <p className="text-sm text-muted">{topicName(p.topic)}</p>
            <h2 className="editorial mt-2 text-2xl leading-tight">
              <Link href={`/blog/${p.slug}`} className="after:absolute after:inset-0">{p.title}</Link>
            </h2>
            <p className="mt-2 flex-1 text-muted">{p.summary}</p>
            <p className="mt-5 text-sm text-muted">{p.meta}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
