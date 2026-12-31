"use client";
import { useState } from "react";
import { Chips } from "./chips";
import { ToolIcon } from "./cards";
import { CoverArt } from "./cover-art";
import type { Site } from "@/data/sites";

export function SitesList({ sites }: { sites: Site[] }) {
  const groups = [...new Set(sites.map((s) => s.group))];
  const [group, setGroup] = useState("");
  return (
    <>
      <Chips label="Type" options={[["", "All"], ...groups.map((g) => [g, g] as [string, string])]} value={group} onChange={setGroup} />
      {groups.filter((g) => !group || g === group).map((g) => (
        <section key={g} className="mt-8">
          <CoverArt name={g} className="h-20 rounded-card" />
          <h2 className="mt-4 mb-3 text-xl font-semibold">{g}</h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {sites.filter((s) => s.group === g).map((s) => (
              <li key={s.slug}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="glass lift flex h-full items-center gap-3 rounded-card p-4">
                  <ToolIcon tool={{ name: s.name, website: s.url }} className="size-12 text-base" />
                  <span><span className="block font-semibold">{s.name}</span><span className="block text-sm text-muted">{s.description}</span></span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
