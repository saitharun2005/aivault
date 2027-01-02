"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { Braces, Calculator, FileText, Image as ImageIcon, Palette, Share2, Sparkles, Type } from "lucide-react";
import { utilityBySlug, type Utility, type UtilityCategory } from "@/data/utilities";
import { readLocal, writeLocal } from "@/lib/store";
import { cn } from "@/lib/utils";

export const utilityLook: Record<UtilityCategory, { Icon: typeof Type; colour: string }> = {
  text: { Icon: Type, colour: "#2563eb" }, creator: { Icon: Share2, colour: "#db2777" }, images: { Icon: ImageIcon, colour: "#ea580c" },
  pdf: { Icon: FileText, colour: "#dc2626" }, developer: { Icon: Braces, colour: "#047857" }, design: { Icon: Palette, colour: "#7c3aed" },
  student: { Icon: Calculator, colour: "#0f766e" }, "ai-helpers": { Icon: Sparkles, colour: "#4338ca" },
};

export function UtilityIcon({ category, className }: { category: UtilityCategory; className?: string }) {
  const { Icon, colour } = utilityLook[category];
  return <span aria-hidden className={cn("grid size-10 shrink-0 place-items-center rounded-xl text-white", className)} style={{ background: colour }}><Icon className="size-1/2" /></span>;
}

export function UtilityCard({ tool }: { tool: Utility }) {
  return (
    <Link href={`/free-tools/${tool.slug}`} className="lift flex items-start gap-3 rounded-card border border-line bg-solid p-4">
      <UtilityIcon category={tool.category} />
      <span className="min-w-0"><span className="block font-semibold">{tool.name}</span><span className="block text-sm text-muted">{tool.description}</span></span>
    </Link>
  );
}
export const UtilityGrid = ({ tools }: { tools: Utility[] }) => <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{tools.map((t) => <UtilityCard key={t.slug} tool={t} />)}</div>;

// Favourites and recently used tools are kept in this browser only.
export function useSlugs(key: "fav-tools" | "recent-tools") {
  const [slugs, setSlugs] = useState<string[] | null>(null);
  useEffect(() => {
    const load = () => setSlugs(readLocal<string[]>(key, []));
    load();
    window.addEventListener("aivault:change", load);
    return () => window.removeEventListener("aivault:change", load);
  }, [key]);
  return slugs;
}

export function SavedTools({ list, empty, limit }: { list: "fav-tools" | "recent-tools"; empty: string; limit?: number }) {
  const slugs = useSlugs(list);
  if (!slugs) return null;
  const tools = slugs.flatMap((s) => utilityBySlug(s) ?? []).slice(0, limit);
  return tools.length ? <UtilityGrid tools={tools} /> : <p className="rounded-card border border-dashed border-line p-6 text-center text-muted">{empty}</p>;
}

/** Star button, and remembers that this tool was opened. */
export function ToolMemory({ slug }: { slug: string }) {
  const favs = useSlugs("fav-tools");
  const on = favs?.includes(slug) ?? false;
  useEffect(() => {
    writeLocal("recent-tools", [slug, ...readLocal<string[]>("recent-tools", []).filter((s) => s !== slug)].slice(0, 12));
  }, [slug]);
  function toggle() {
    writeLocal("fav-tools", on ? favs!.filter((s) => s !== slug) : [slug, ...(favs ?? [])]);
    window.dispatchEvent(new Event("aivault:change"));
  }
  return (
    <button type="button" onClick={toggle} aria-pressed={on} className="chip gap-2">
      <Star className={cn("size-4", on && "fill-current")} aria-hidden />{on ? "In favorites" : "Add to favorites"}
    </button>
  );
}
