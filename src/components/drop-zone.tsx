"use client";
// Drop a file and see which free tools can open it.
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Upload } from "lucide-react";
import { utilityBySlug } from "@/data/utilities";
import { holdFile } from "@/lib/handoff";
import { Button } from "./ui";

function toolsFor(f: File) {
  const name = f.name.toLowerCase();
  if (f.type.startsWith("image/")) return ["image-compressor", "image-converter", "image-resizer", "social-image-resizer", "remove-photo-data", "images-to-pdf"];
  if (f.type.startsWith("video/")) return ["video-frame"];
  if (f.type === "application/pdf") return ["merge-pdf", "split-pdf", "rotate-pdf"];
  if (name.endsWith(".srt")) return ["subtitle-shifter"];
  if (name.endsWith(".json")) return ["json-formatter", "json-minify"];
  if (f.type.startsWith("text/") || /\.(txt|md|csv)$/.test(name)) return ["word-counter", "text-cleaner", "remove-duplicate-lines", "text-redactor"];
  return [];
}

export function DropZone() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [over, setOver] = useState(false);
  const matches = file ? toolsFor(file).flatMap((s) => utilityBySlug(s) ?? []) : [];
  return (
    <div className={`rounded-card border-2 border-dashed bg-solid p-6 text-center ${over ? "border-primary" : "border-line"}`}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); setFile(e.dataTransfer.files[0] ?? null); }}>
      <Upload className="mx-auto size-8 text-link" aria-hidden />
      <p className="mt-2 text-lg font-semibold">Drop a file to see what you can do with it</p>
      <p className="text-sm text-muted">Image, video, PDF, text, JSON or subtitles. It stays on your device.</p>
      <Button asChild className="mt-3"><label className="cursor-pointer">Choose file<input type="file" className="sr-only" onChange={(e) => setFile(e.target.files?.[0] ?? null)} /></label></Button>
      {file && (
        <div className="mt-4" role="status">
          <p className="text-sm break-all">{matches.length ? `Open ${file.name} with` : `No free tool opens ${file.name} yet.`}</p>
          <div className="mt-2 flex flex-wrap justify-center gap-2">
            {matches.map((t) => <button key={t.slug} type="button" className="chip" onClick={() => { holdFile(file); router.push(`/free-tools/${t.slug}`); }}>{t.name}</button>)}
          </div>
        </div>
      )}
    </div>
  );
}
