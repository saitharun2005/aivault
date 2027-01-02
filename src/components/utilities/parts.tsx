"use client";
import { useState } from "react";
import { Button } from "../ui";
import { CopyButton } from "../actions";

export function Area({ label, value, onChange, readOnly, rows = 10 }: { label: string; value: string; onChange?: (v: string) => void; readOnly?: boolean; rows?: number }) {
  return (
    <label className="block min-w-0">
      <span className="mb-1.5 block text-sm font-semibold">{label}</span>
      <textarea className="field font-mono !text-sm" rows={rows} value={value} readOnly={readOnly} onChange={(e) => onChange?.(e.target.value)} />
    </label>
  );
}
export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block min-w-0"><span className="mb-1.5 block text-sm font-semibold">{label}</span>{children}</label>;
}
export function Result({ text, label = "Result" }: { text: string; label?: string }) {
  return (
    <div className="space-y-2">
      <Area label={label} value={text} readOnly rows={8} />
      {text && <CopyButton text={text} />}
    </div>
  );
}
export function Stat({ n, label }: { n: string | number; label: string }) {
  return <div className="rounded-card border border-line bg-solid p-4"><div className="font-display text-2xl font-bold break-words">{n}</div><div className="text-sm text-muted">{label}</div></div>;
}
export function save(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
export function FilePick({ accept, multiple, onFiles, label = "Choose file" }: { accept: string; multiple?: boolean; onFiles: (f: File[]) => void; label?: string }) {
  const [names, setNames] = useState("");
  return (
    <div className="rounded-card border-2 border-dashed border-line bg-solid p-8 text-center"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => { e.preventDefault(); const f = [...e.dataTransfer.files]; setNames(f.map((x) => x.name).join(", ")); onFiles(multiple ? f : f.slice(0, 1)); }}>
      <Button asChild variant="primary"><label className="cursor-pointer">{label}
        <input type="file" className="sr-only" accept={accept} multiple={multiple} onChange={(e) => { const f = [...(e.target.files ?? [])]; setNames(f.map((x) => x.name).join(", ")); if (f.length) onFiles(f); }} />
      </label></Button>
      <p className="mt-2 text-sm text-muted break-words">{names || "or drop it here. The file stays on your device."}</p>
    </div>
  );
}
