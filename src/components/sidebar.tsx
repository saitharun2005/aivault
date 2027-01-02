"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { utilities, utilityCategories } from "@/data/utilities";
import { utilityLook } from "./utility-card";
import { cn } from "@/lib/utils";

const groups = [
  ["AI directory", [["AI tools", "/tools"], ["Categories", "/categories"], ["Collections", "/collections"], ["Compare", "/compare"], ["Free vs paid", "/free-vs-paid"], ["DM automation", "/guides/dm-automation"]]],
  ["Learn", [["AI news", "/news"], ["Prompts", "/prompts"], ["Workflows", "/workflows"], ["Blog", "/blog"], ["Handbook", "/docs"], ["Useful websites", "/sites"]]],
] as const;

export function Sidebar() {
  const path = usePathname();
  const row = (href: string) => cn("row-hover flex items-center gap-2.5 rounded-lg px-2.5 py-1.5", path === href && "bg-primary/10 font-semibold text-link");
  return (
    <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-56 shrink-0 overflow-y-auto border-r border-line py-5 pr-3 text-sm lg:block">
      <nav aria-label="Free tools">
        <Link href="/free-tools" className={row("/free-tools")}><b className="flex-1">Free tools</b><span className="text-muted">{utilities.length}</span></Link>
        {utilityCategories.map((c) => {
          const { Icon, colour } = utilityLook[c.slug];
          return (
            <Link key={c.slug} href={`/free-tools/c/${c.slug}`} className={row(`/free-tools/c/${c.slug}`)}>
              <Icon className="size-4" style={{ color: colour }} aria-hidden /><span className="flex-1">{c.name}</span>
              <span className="text-muted">{utilities.filter((u) => u.category === c.slug).length}</span>
            </Link>
          );
        })}
      </nav>
      {groups.map(([title, links]) => (
        <nav key={title} aria-label={title} className="mt-6">
          <p className="px-2.5 font-semibold">{title}</p>
          {links.map(([label, href]) => <Link key={href} href={href} className={row(href)}>{label}</Link>)}
        </nav>
      ))}
    </aside>
  );
}
