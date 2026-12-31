"use client";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ExternalLink } from "lucide-react";
import { CoverArt } from "./cover-art";
import type { Headline } from "@/lib/news";

// News banners that slide. Swipe on a phone or use the arrows. Clicking a banner opens the original story.
export function NewsCarousel({ items }: { items: Headline[] }) {
  const track = useRef<HTMLUListElement>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const go = (i: number) => {
    const el = track.current;
    if (el) el.scrollTo({ left: el.clientWidth * ((i + items.length) % items.length), behavior: "smooth" });
  };

  // Move to the next banner every 6 seconds, unless the person is using it or has asked for less motion.
  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(() => go(index + 1), 6000);
    return () => clearTimeout(timer);
  });

  return (
    <div className="relative" aria-roledescription="carousel" aria-label="AI news"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)} onBlur={() => setPaused(false)} onTouchStart={() => setPaused(true)}>
      <ul ref={track} className="flex snap-x snap-mandatory overflow-x-auto rounded-card [scrollbar-width:none]"
        onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
        {items.map((h) => (
          <li key={h.url} className="w-full shrink-0 snap-start">
            <a href={h.url} target="_blank" rel="noopener noreferrer" className="group relative block h-56 overflow-hidden rounded-card text-white sm:h-72">
              <CoverArt name={h.title} className="absolute inset-0 h-full" />
              <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent" />
              <span className="absolute inset-x-0 bottom-0 block p-5 pb-12">
                <span className="line-clamp-3 text-xl font-semibold group-hover:underline sm:text-2xl">{h.title}</span>
                <span className="mt-2 flex items-center gap-1.5 text-sm">
                  {h.source}, {new Date(h.time).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" })}
                  <ExternalLink size={14} aria-hidden />
                </span>
              </span>
            </a>
          </li>
        ))}
      </ul>
      <div className="absolute inset-x-4 bottom-3 flex items-center justify-between text-white">
        <span className="flex gap-1.5" aria-hidden>
          {items.map((h, i) => <span key={h.url} className={`h-1.5 rounded-full bg-white transition-all ${i === index ? "w-5" : "w-1.5 opacity-50"}`} />)}
        </span>
        <span className="flex gap-2">
          <button type="button" aria-label="Previous story" onClick={() => go(index - 1)} className="rounded-full bg-black/40 p-1.5 hover:bg-black/70"><ChevronLeft size={16} /></button>
          <button type="button" aria-label="Next story" onClick={() => go(index + 1)} className="rounded-full bg-black/40 p-1.5 hover:bg-black/70"><ChevronRight size={16} /></button>
        </span>
      </div>
    </div>
  );
}
