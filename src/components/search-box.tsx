"use client";
import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { ToolIcon } from "./cards";
import { searchTools } from "@/lib/search";
import { useTools } from "@/hooks/use-tools";

/** Search with suggestions (an accessible "combobox"). */
export function SearchBox() {
  const router = useRouter();
  const id = useId();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [wanted, setWanted] = useState(false);
  const tools = useTools(wanted);
  const hits = q.trim() ? searchTools(tools, { q }).slice(0, 6) : [];
  const expanded = open && hits.length > 0;

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, hits.length - 1)); }
    if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, -1)); }
    if (e.key === "Escape") setOpen(false);
  }

  return (
    <form
      role="search"
      className="relative"
      onSubmit={(e) => {
        e.preventDefault();
        router.push(expanded && active >= 0 ? `/tools/${hits[active].slug}` : `/tools?q=${encodeURIComponent(q)}`);
      }}
    >
      <Search className="pointer-events-none absolute top-1/2 left-5 z-10 size-5 -translate-y-1/2 text-muted" aria-hidden />
      <input
        data-search
        role="combobox"
        aria-label="Search AI tools"
        aria-expanded={expanded}
        aria-controls={id}
        aria-activedescendant={active >= 0 && expanded ? `${id}-${active}` : undefined}
        value={q}
        onFocus={() => setWanted(true)}
        onChange={(e) => { setWanted(true); setQ(e.target.value); setOpen(true); setActive(-1); }}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={onKeyDown}
        placeholder="Search AI tools"
        className="glass h-16 w-full rounded-full pr-5 pl-14 text-lg"
      />
      <ul id={id} role="listbox" className={expanded ? "absolute inset-x-0 top-[4.5rem] z-30 rounded-card border border-line bg-solid p-2 shadow-2xl" : "hidden"}>
        {hits.map((t, i) => (
          <li
            key={t.slug}
            id={`${id}-${i}`}
            role="option"
            aria-selected={i === active}
            onMouseDown={() => router.push(`/tools/${t.slug}`)}
            className="flex cursor-pointer items-center gap-3 rounded-xl p-2 hover:bg-primary/10 aria-selected:bg-primary/10"
          >
            <ToolIcon tool={t} className="size-9 text-sm" />
            <span className="font-medium">{t.name}</span>
            <span className="ml-auto text-sm text-muted">{t.subcategory}</span>
          </li>
        ))}
      </ul>
    </form>
  );
}
