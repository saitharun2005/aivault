"use client";
import Link from "next/link";
import { Eye, Scale, Share2, X, Check } from "lucide-react";
import { useRef, useState } from "react";
import { SaveButton } from "./actions";
import { ToolIcon } from "./tool-icon";
import { useToast } from "./providers";
import { gradient, hue } from "@/lib/hues";
import type { Tool } from "@/lib/types";
import { shortDate } from "@/lib/utils";

const iconButton = "grid size-9 place-items-center rounded-full border border-line text-muted transition hover:scale-110 hover:border-primary hover:text-link";

/** One tool in the store: coloured cover, icon, facts and quick actions. */
export function ToolCard({ tool }: { tool: Tool }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [preview, setPreview] = useState(false);
  const toast = useToast();

  async function share() {
    const url = `${location.origin}/tools/${tool.slug}`;
    try {
      if (navigator.share) await navigator.share({ title: tool.name, url });
      else { await navigator.clipboard.writeText(url); toast("Link copied"); }
    } catch { /* share sheet closed */ }
  }

  return (
    <div className="tool-card" style={{ "--hue": hue(tool.category)[0] } as React.CSSProperties}
      onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`); e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`); }}>
      <div className="h-24 overflow-hidden rounded-t-[calc(var(--radius)-1px)]">
        <div aria-hidden className="tool-cover relative h-full" style={{ background: gradient(tool.category) }}>
          <span className="absolute -top-10 -right-6 size-32 rounded-full border border-white/30" />
          <span className="absolute -top-4 right-4 size-20 rounded-full bg-white/15" />
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4 pt-0">
        <div className="relative -mt-8 flex items-end justify-between">
          <ToolIcon tool={tool} className="size-16 border-4 border-solid" />
          <span className="rounded-full px-3 py-1 text-xs font-semibold" style={{ background: `color-mix(in srgb, ${hue(tool.category)[0]} 13%, transparent)` }}>{tool.pricing}</span>
        </div>
        <div>
          <h3 className="truncate text-lg font-bold"><Link href={`/tools/${tool.slug}`} className="after:absolute after:inset-0">{tool.name}</Link></h3>
          <p className="truncate text-xs text-muted">{tool.subcategory}</p>
        </div>
        <p className="line-clamp-2 flex-1 text-sm text-muted">{tool.description}</p>
        <ul className="flex flex-wrap gap-1.5 text-xs text-muted">
          {tool.freeTier && <li className="rounded-full bg-success/10 px-2 py-0.5 font-medium text-success">Free to start</li>}
          {tool.tags.slice(0, 2).map((t) => <li key={t} className="rounded-full border border-line px-2 py-0.5">{t}</li>)}
        </ul>
        {tool.checkedOn && <p className="flex items-center gap-1 text-xs text-link"><Check className="size-3.5" aria-hidden />Free plan checked {shortDate(tool.checkedOn)}</p>}
        <div className="relative z-10 flex items-center gap-1.5 border-t border-line pt-3">
          <SaveButton type="tool" slug={tool.slug} name={tool.name} compact />
          <span className="ml-auto" />
          <button type="button" className={iconButton} onClick={() => { setPreview(true); dialog.current?.showModal(); }} aria-label={`Quick preview of ${tool.name}`}><Eye className="size-4" /></button>
          <Link className={iconButton} href={`/compare?tools=${tool.slug}`} aria-label={`Compare ${tool.name}`}><Scale className="size-4" /></Link>
          <button type="button" className={iconButton} onClick={share} aria-label={`Share ${tool.name}`}><Share2 className="size-4" /></button>
        </div>
      </div>
      <dialog ref={dialog} onClose={() => setPreview(false)} onClick={(e) => e.target === dialog.current && dialog.current?.close()}
        className="relative z-20 w-[min(34rem,92vw)] rounded-card border border-line bg-solid p-0 text-fg shadow-2xl">
        {preview && (
          <div>
            <div className="flex items-center gap-4 p-6 text-white" style={{ background: gradient(tool.category) }}>
              <ToolIcon tool={tool} className="size-16 border-2 border-white/40" />
              <div><h2 className="text-2xl font-bold">{tool.name}</h2><p className="text-sm">{tool.developer}</p></div>
              <button type="button" aria-label="Close preview" onClick={() => dialog.current?.close()} className="ml-auto self-start rounded-full bg-black/30 p-1.5"><X className="size-4" /></button>
            </div>
            <div className="space-y-3 p-6 text-sm">
              <p>{tool.description}</p>
              <p><strong>Good for:</strong> {tool.useCases}</p>
              <p><strong>Plus:</strong> {tool.pros.join(", ")}</p>
              <p><strong>Minus:</strong> {tool.cons.join(", ")}</p>
              <Link href={`/tools/${tool.slug}`} className="inline-flex rounded-full bg-primary px-5 py-2.5 font-semibold text-white">Open full page</Link>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
