"use client";
import { Clock, Mic, Search, TrendingUp } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { ToolIcon } from "./cards";
import { searchTools } from "@/lib/search";
import { readLocal, writeLocal } from "@/lib/store";
import { useTools } from "@/hooks/use-tools";

const popular = ["resume", "video", "presentation", "coding", "image", "notes"];
const chips = [["Chatbots", "chatbots"], ["Images", "image-generation"], ["Video", "video-generation"], ["Coding", "coding"], ["Agents", "agents"]];

/** Search with instant results, recent and popular searches, and voice input. */
export function SearchBox() {
  const router = useRouter();
  const id = useId();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [wanted, setWanted] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);
  const [voice, setVoice] = useState(false);
  const [listening, setListening] = useState(false);
  const tools = useTools(wanted);
  const hits = q.trim() ? searchTools(tools, { q }).slice(0, 6) : [];

  useEffect(() => {
    setRecent(readLocal<string[]>("searches", []));
    setVoice("webkitSpeechRecognition" in window || "SpeechRecognition" in window);
  }, []);

  function search(term: string) {
    const t = term.trim();
    if (t) {
      const next = [t, ...recent.filter((r) => r !== t)].slice(0, 5);
      setRecent(next);
      writeLocal("searches", next);
    }
    setOpen(false);
    router.push(`/tools?q=${encodeURIComponent(t)}`);
  }

  function speak() {
    const w = window as unknown as Record<string, new () => { lang: string; start(): void; onresult: (e: { results: { transcript: string }[][] }) => void; onend: () => void; onerror: () => void }>;
    const Recognition = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    const r = new Recognition();
    r.lang = "en-IN";
    r.onresult = (e) => search(e.results[0][0].transcript);
    r.onend = r.onerror = () => setListening(false);
    setListening(true);
    r.start();
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, hits.length - 1)); }
    if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, -1)); }
    if (e.key === "Escape") setOpen(false);
  }

  const term = (label: string, Icon: typeof Clock) => (
    <button key={label} type="button" onClick={() => search(label)} className="chip gap-1.5"><Icon className="size-3.5" aria-hidden />{label}</button>
  );

  return (
    <form role="search" className="relative text-left" onSubmit={(e) => { e.preventDefault(); if (active >= 0 && hits[active]) router.push(`/tools/${hits[active].slug}`); else search(q); }}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
      <Search className="pointer-events-none absolute top-8 left-5 z-10 size-5 -translate-y-1/2 opacity-70" aria-hidden />
      <input data-search role="combobox" aria-label="Search AI tools" aria-expanded={open} aria-controls={id} autoComplete="off"
        aria-activedescendant={active >= 0 ? `${id}-${active}` : undefined} value={q}
        onFocus={() => { setWanted(true); setOpen(true); }} onChange={(e) => { setQ(e.target.value); setOpen(true); setActive(-1); }} onKeyDown={onKeyDown}
        placeholder={listening ? "Listening..." : "Search AI tools"} className="glass h-16 w-full rounded-full pr-28 pl-14 text-lg" />
      <span className="absolute top-8 right-4 flex -translate-y-1/2 items-center gap-2">
        {voice && <button type="button" onClick={speak} aria-label="Search by voice" aria-pressed={listening} className="grid size-10 place-items-center rounded-full hover:bg-primary/20 aria-pressed:animate-pulse"><Mic className="size-5" aria-hidden /></button>}
        <kbd className="hidden rounded-md border border-current/30 px-2 text-sm opacity-60 sm:block">/</kbd>
      </span>

      {open && (
        <div className="absolute inset-x-0 top-[4.5rem] z-30 rounded-card border border-line bg-solid p-3 text-fg shadow-2xl">
          {!q.trim() ? (
            <>
              {recent.length > 0 && <><p className="mb-2 text-xs text-muted">Recent searches</p><div className="mb-3 flex flex-wrap gap-2">{recent.map((r) => term(r, Clock))}</div></>}
              <p className="mb-2 text-xs text-muted">Popular searches</p>
              <div className="mb-3 flex flex-wrap gap-2">{popular.map((p) => term(p, TrendingUp))}</div>
              <p className="mb-2 text-xs text-muted">Browse a category</p>
              <div className="flex flex-wrap gap-2">{chips.map(([label, slug]) => <button key={slug} type="button" className="chip" onClick={() => router.push(`/categories/${slug}`)}>{label}</button>)}</div>
            </>
          ) : !tools.length ? (
            <div className="space-y-2" aria-label="Loading results">{[0, 1, 2].map((i) => <div key={i} className="shimmer h-12" />)}</div>
          ) : hits.length === 0 ? (
            <p className="p-3 text-muted">Nothing matches. Try a shorter word.</p>
          ) : null}
          <ul id={id} role="listbox">
            {hits.map((t, i) => (
              <li key={t.slug} id={`${id}-${i}`} role="option" aria-selected={i === active} onMouseDown={() => router.push(`/tools/${t.slug}`)}
                className="flex cursor-pointer items-center gap-3 rounded-xl p-2 hover:bg-primary/10 aria-selected:bg-primary/10">
                <ToolIcon tool={t} className="size-10 text-sm" />
                <span className="min-w-0"><span className="block font-medium">{t.name}</span><span className="block truncate text-sm text-muted">{t.description}</span></span>
                <span className="ml-auto shrink-0 text-xs text-muted">{t.pricing}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </form>
  );
}
