// The left-hand list of articles, like the sidebar of a documentation site.
import Link from "next/link";
import type { Post } from "@/lib/types";

export function BlogNav({ posts, current }: { posts: Post[]; current?: string }) {
  return (
    <nav aria-label="All articles" className="text-sm">
      <p className="mb-2 font-semibold">Articles</p>
      <ul className="border-l border-line">
        {posts.map((p) => (
          <li key={p.slug}>
            <Link href={`/blog/${p.slug}`} aria-current={p.slug === current ? "page" : undefined}
              className={`-ml-px block border-l-2 py-1.5 pl-3 ${p.slug === current ? "border-primary font-semibold text-link" : "border-transparent text-muted hover:text-fg"}`}>
              {p.title}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
