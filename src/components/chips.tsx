"use client";
// A row of buttons to pick one option. Used instead of dropdowns.
import { cn } from "@/lib/utils";

export function Chips({ label, options, value, onChange, className }: {
  label: string; options: [value: string, label: string][]; value: string; onChange: (value: string) => void; className?: string;
}) {
  return (
    <div role="group" aria-label={label} className={cn("flex flex-wrap items-center gap-2", className)}>
      <span className="w-full text-xs text-muted sm:w-20 sm:shrink-0">{label}</span>
      {options.map(([v, text]) => (
        <button key={v} type="button" aria-pressed={value === v} onClick={() => onChange(v)} className="chip">{text}</button>
      ))}
    </div>
  );
}
