"use client";
import { X } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { ToolIcon } from "./cards";
import { average } from "./reviews";
import { Card, Empty } from "./ui";
import { useList } from "@/hooks/use-data";
import type { Review, Tool } from "@/lib/types";

export function CompareTable({ tools }: { tools: Tool[] }) {
  const params = useSearchParams();
  const [find, setFind] = useState("");
  const slugs = (params.get("tools") ?? "chatgpt,claude").split(",");
  const chosen = slugs.flatMap((s) => tools.filter((t) => t.slug === s)).slice(0, 4);
  const { rows: reviews } = useList<Review & { id: string }>("reviews");

  const setChosen = (next: string[]) => window.history.replaceState(null, "", `?tools=${next.join(",")}`);
  const score = (slug: string, key: "speed" | "quality" | "rating") => {
    const value = average(reviews.filter((r) => r.toolSlug === slug).map((r) => r[key]));
    return value ? `${value} of 5` : "Not rated yet";
  };

  const fields: [string, (t: Tool) => string][] = [
    ["Pricing", (t) => t.pricing],
    ["Free tier", (t) => (t.freeTier ? "Yes" : "No")],
    ["Features", (t) => t.tags.join(", ")],
    ["Platforms", (t) => t.platforms.join(", ")],
    ["API", (t) => (t.api ? "Yes" : "Not listed")],
    ["Speed", (t) => score(t.slug, "speed")],
    ["Quality", (t) => score(t.slug, "quality")],
    ["Overall", (t) => score(t.slug, "rating")],
    ["Privacy", (t) => t.privacy],
    ["Languages", (t) => t.languages],
    ["Best use cases", (t) => t.useCases],
  ];

  return (
    <>
      <input className="field max-w-sm" aria-label="Find a tool to compare" disabled={chosen.length >= 4} value={find}
        placeholder={chosen.length >= 4 ? "Four is the maximum" : "Type a tool name to add it"} onChange={(e) => setFind(e.target.value)} />
      <div className="mt-2 mb-4 flex flex-wrap gap-2">
        {chosen.length < 4 && tools.filter((t) => !slugs.includes(t.slug) && t.name.toLowerCase().includes(find.trim().toLowerCase())).slice(0, 8).map((t) => (
          <button key={t.slug} type="button" className="chip" onClick={() => { setChosen([...chosen.map((c) => c.slug), t.slug]); setFind(""); }}>+ {t.name}</button>
        ))}
      </div>
      {chosen.length === 0 ? <Empty>Add a tool to start comparing.</Empty> : (
        <Card className="overflow-x-auto p-0" tabIndex={0} role="region" aria-label="Comparison table">
          <table className="w-full min-w-[36rem] text-left text-sm">
            <thead>
              <tr>
                <th className="w-36 p-4"><span className="sr-only">Attribute</span></th>
                {chosen.map((t) => (
                  <th key={t.slug} scope="col" className="p-4 align-top">
                    <div className="flex items-center gap-2">
                      <ToolIcon tool={t} className="size-10 text-sm" />
                      <Link href={`/tools/${t.slug}`} className="text-base">{t.name}</Link>
                      <button aria-label={`Remove ${t.name}`} className="ml-auto cursor-pointer text-muted" onClick={() => setChosen(chosen.filter((x) => x !== t).map((x) => x.slug))}><X className="size-4" /></button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {fields.map(([label, get]) => (
                <tr key={label} className="border-t border-line">
                  <th scope="row" className="p-4 font-medium text-muted">{label}</th>
                  {chosen.map((t) => <td key={t.slug} className="p-4 align-top">{get(t)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </>
  );
}
