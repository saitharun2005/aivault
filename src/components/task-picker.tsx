"use client";
// Pick a task, get a few tools and one line on how to use each.
import Link from "next/link";
import { useEffect, useState } from "react";
import { ToolIcon } from "./cards";
import { WhatsAppShare } from "./whatsapp";
import { cn } from "@/lib/utils";

export interface PickerTask {
  slug: string;
  label: string;
  picks: { slug: string; name: string; website: string; logoUrl?: string; how: string; checked: boolean }[];
}

export function TaskPicker({ tasks }: { tasks: PickerTask[] }) {
  const [current, setCurrent] = useState(tasks[0]?.slug);
  useEffect(() => {
    const wanted = new URLSearchParams(location.search).get("task");
    if (tasks.some((t) => t.slug === wanted)) setCurrent(wanted!);
  }, [tasks]);
  const task = tasks.find((t) => t.slug === current);

  return (
    <div>
      <div role="group" aria-label="Choose a task" className="flex flex-wrap gap-2">
        {tasks.map((t) => (
          <button key={t.slug} type="button" aria-pressed={t.slug === current}
            onClick={() => { setCurrent(t.slug); history.replaceState(null, "", `?task=${t.slug}`); }}
            className={cn("min-h-11 cursor-pointer rounded-full border px-4 text-sm font-medium transition-colors", t.slug === current ? "border-primary bg-primary text-white" : "border-line bg-solid hover:border-primary")}>
            {t.label}
          </button>
        ))}
      </div>
      {task && (
        <div className="glass mt-4 rounded-card p-3 sm:p-5" aria-live="polite">
          <h2 className="sr-only">Tools to {task.label.toLowerCase()}</h2>
          <ol>
            {task.picks.map((p) => (
              <li key={p.slug} className="relative flex items-center gap-4 border-b border-line p-3 last:border-0 hover:bg-primary/5">
                <ToolIcon tool={p} className="size-12 text-base" />
                <div className="min-w-0">
                  <Link href={`/tools/${p.slug}`} className="font-semibold after:absolute after:inset-0">{p.name}</Link>
                  {p.checked && <span className="ml-2 text-xs text-link">Free plan checked</span>}
                  <p className="text-sm text-muted">{p.how}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-3"><WhatsAppShare text={`AI tools to ${task.label.toLowerCase()}:`} path={`/?task=${task.slug}`} /></div>
        </div>
      )}
    </div>
  );
}
