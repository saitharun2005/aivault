// The left-hand list of handbook pages, like project documentation.
import Link from "next/link";
import type { Category } from "@/lib/types";

export function DocsNav({ categories, current }: { categories: Category[]; current?: string }) {
  const link = (href: string, label: string, active: boolean) => (
    <Link href={href} prefetch={false} aria-current={active ? "page" : undefined}
      className={`-ml-px block border-l-2 py-1.5 pl-3 ${active ? "border-primary font-semibold text-link" : "border-transparent text-muted hover:text-fg"}`}>
      {label}
    </Link>
  );
  return (
    <nav aria-label="Handbook pages" className="text-sm">
      <p className="mb-2 font-semibold">Handbook</p>
      <ul className="border-l border-line">
        <li>{link("/docs", "Introduction", !current)}</li>
        {categories.map((c) => <li key={c.slug}>{link(`/docs/${c.slug}`, c.name, c.slug === current)}</li>)}
      </ul>
    </nav>
  );
}
