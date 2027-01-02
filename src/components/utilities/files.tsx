"use client";
import { useEffect, useRef, useState } from "react";
import { takeFile } from "@/lib/handoff";
import { Button } from "../ui";
import { Field, FilePick, save } from "./parts";

const sizes = { "Instagram post 1080 x 1080": [1080, 1080], "Instagram portrait 1080 x 1350": [1080, 1350], "Reel or Story 1080 x 1920": [1080, 1920], "YouTube thumbnail 1280 x 720": [1280, 720], "LinkedIn post 1200 x 627": [1200, 627], "Profile picture 400 x 400": [400, 400] } as const;
const kb = (n: number) => (n > 1048576 ? `${(n / 1048576).toFixed(2)} MB` : `${Math.ceil(n / 1024)} KB`);

export function ImageTool({ mode }: { mode: string }) {
  const [file, setFile] = useState<File | null>(null);
  const [type, setType] = useState("image/jpeg");
  const [quality, setQuality] = useState(0.8);
  const [width, setWidth] = useState(1080);
  const [size, setSize] = useState<keyof typeof sizes>("Instagram post 1080 x 1080");
  const [out, setOut] = useState<{ blob: Blob; url: string; w: number; h: number } | null>(null);
  const [error, setError] = useState("");
  useEffect(() => { const f = takeFile(); if (f) setFile(f); }, []);

  useEffect(() => {
    if (!file) return;
    let stale = false, url = "";
    (async () => {
      try {
        const img = await createImageBitmap(file, { imageOrientation: "from-image" });
        let w = img.width, h = img.height, sx = 0, sy = 0, sw = img.width, sh = img.height;
        if (mode === "resize") { w = Math.min(Math.max(1, width), 8000); h = Math.max(1, Math.round((img.height * w) / img.width)); }
        if (mode === "social") {
          [w, h] = sizes[size];
          // Centre crop to the target shape.
          const s = Math.max(w / img.width, h / img.height);
          sw = w / s; sh = h / s; sx = (img.width - sw) / 2; sy = (img.height - sh) / 2;
        }
        const c = document.createElement("canvas");
        c.width = w; c.height = h;
        const g = c.getContext("2d")!;
        const outType = mode === "strip" ? (file.type === "image/png" ? "image/png" : "image/jpeg") : type;
        if (outType === "image/jpeg") { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); }
        g.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
        c.toBlob((blob) => {
          if (stale || !blob) return;
          url = URL.createObjectURL(blob);
          setOut({ blob, url, w, h }); setError("");
        }, outType, mode === "strip" ? 0.95 : quality);
      } catch { setOut(null); setError("This file could not be opened as an image. Try a JPG, PNG or WebP."); }
    })();
    return () => { stale = true; if (url) URL.revokeObjectURL(url); };
  }, [file, type, quality, width, size, mode]);

  const ext = out?.blob.type.split("/")[1].replace("jpeg", "jpg");
  return (
    <div className="space-y-4">
      <FilePick accept="image/*" onFiles={(f) => setFile(f[0])} label="Choose image" />
      <div className="grid gap-3 sm:grid-cols-2">
        {mode === "social" && <Field label="Size"><select className="field" value={size} onChange={(e) => setSize(e.target.value as keyof typeof sizes)}>{Object.keys(sizes).map((s) => <option key={s}>{s}</option>)}</select></Field>}
        {mode === "resize" && <Field label="New width in pixels"><input type="number" min={1} max={8000} className="field" value={width} onChange={(e) => setWidth(Number(e.target.value))} /></Field>}
        {mode !== "strip" && <Field label="Save as"><select className="field" value={type} onChange={(e) => setType(e.target.value)}><option value="image/jpeg">JPG</option><option value="image/png">PNG</option><option value="image/webp">WebP</option></select></Field>}
        {mode !== "strip" && type !== "image/png" && <Field label={`Quality ${Math.round(quality * 100)}%`}><input type="range" min={0.2} max={1} step={0.05} className="w-full" value={quality} onChange={(e) => setQuality(Number(e.target.value))} /></Field>}
      </div>
      {error && <p role="alert" className="text-sm text-error">{error}</p>}
      {out && file && (
        <div className="space-y-3">
          <p className="text-sm text-muted">{out.w} x {out.h}. Original {kb(file.size)}, result {kb(out.blob.size)}.</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={out.url} alt="Result preview" className="max-h-96 rounded-card border border-line" />
          <Button onClick={() => save(out.blob, `${file.name.replace(/\.[^.]+$/, "")}-aivault.${ext}`)}>Download</Button>
        </div>
      )}
    </div>
  );
}

export function VideoFrame() {
  const [src, setSrc] = useState("");
  const video = useRef<HTMLVideoElement>(null);
  const load = (f: File) => setSrc(URL.createObjectURL(f));
  useEffect(() => { const f = takeFile(); if (f) load(f); }, []);
  useEffect(() => () => { if (src) URL.revokeObjectURL(src); }, [src]);
  function grab() {
    const v = video.current;
    if (!v?.videoWidth) return;
    const c = document.createElement("canvas");
    c.width = v.videoWidth; c.height = v.videoHeight;
    c.getContext("2d")!.drawImage(v, 0, 0);
    c.toBlob((b) => b && save(b, `frame-${v.currentTime.toFixed(1)}s.png`), "image/png");
  }
  return (
    <div className="space-y-4">
      <FilePick accept="video/*" onFiles={(f) => load(f[0])} label="Choose video" />
      {src && <><video ref={video} src={src} controls playsInline className="max-h-[28rem] w-full rounded-card bg-black" /><Button onClick={grab}>Save this frame</Button></>}
    </div>
  );
}

// "1-3, 5" becomes [0, 1, 2, 4]
export function parsePages(text: string, total: number) {
  const out: number[] = [];
  for (const part of text.split(",")) {
    const m = part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    if (!m) continue;
    const a = Number(m[1]), b = Math.min(Number(m[2] ?? m[1]), total);
    for (let p = a; p <= b; p++) if (p >= 1) out.push(p - 1);
  }
  return out;
}

export function PdfTool({ mode }: { mode: string }) {
  const [files, setFiles] = useState<File[]>([]);
  const [pages, setPages] = useState("1");
  const [turn, setTurn] = useState(90);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  useEffect(() => { const f = takeFile(); if (f) setFiles([f]); }, []);

  async function run() {
    setBusy(true); setNote("");
    try {
      const { PDFDocument, degrees } = await import("pdf-lib");
      const out = await PDFDocument.create();
      for (const f of files) {
        const bytes = await f.arrayBuffer();
        if (mode === "images") {
          let data = bytes, png = f.type === "image/png";
          if (!png && f.type !== "image/jpeg") {
            // Other formats are redrawn as PNG first.
            const img = await createImageBitmap(f);
            const c = document.createElement("canvas");
            c.width = img.width; c.height = img.height; c.getContext("2d")!.drawImage(img, 0, 0);
            data = await (await new Promise<Blob>((ok) => c.toBlob((b) => ok(b!), "image/png"))).arrayBuffer();
            png = true;
          }
          const image = png ? await out.embedPng(data) : await out.embedJpg(data);
          out.addPage([image.width, image.height]).drawImage(image, { x: 0, y: 0, width: image.width, height: image.height });
        } else {
          const doc = await PDFDocument.load(bytes);
          const wanted = mode === "split" ? parsePages(pages, doc.getPageCount()) : doc.getPageIndices();
          if (!wanted.length) throw new Error(`Enter page numbers between 1 and ${doc.getPageCount()}.`);
          for (const page of await out.copyPages(doc, wanted)) {
            if (mode === "rotate") page.setRotation(degrees((page.getRotation().angle + turn) % 360));
            out.addPage(page);
          }
        }
      }
      save(new Blob([new Uint8Array(await out.save())], { type: "application/pdf" }), "aivault.pdf");
      setNote(`Done. ${out.getPageCount()} pages saved.`);
    } catch (e) {
      const m = e instanceof Error ? e.message : "";
      setNote(m.startsWith("Enter") ? m : "Could not read that file. Password-protected PDFs are not supported.");
    }
    setBusy(false);
  }

  const many = mode === "merge" || mode === "images";
  return (
    <div className="space-y-4">
      <FilePick accept={mode === "images" ? "image/*" : "application/pdf"} multiple={many} onFiles={setFiles} label={many ? "Choose files" : "Choose PDF"} />
      {files.length > 0 && <ol className="list-decimal pl-6 text-sm text-muted">{files.map((f, i) => <li key={i} className="break-all">{f.name}</li>)}</ol>}
      {mode === "split" && <Field label="Pages to keep, for example 1-3, 5"><input className="field" value={pages} onChange={(e) => setPages(e.target.value)} /></Field>}
      {mode === "rotate" && <Field label="Turn clockwise"><select className="field" value={turn} onChange={(e) => setTurn(Number(e.target.value))}>{[90, 180, 270].map((n) => <option key={n} value={n}>{n} degrees</option>)}</select></Field>}
      <Button onClick={run} disabled={busy || files.length < (mode === "merge" ? 2 : 1)}>{busy ? "Working..." : "Create PDF"}</Button>
      <p role="status" className="text-sm text-muted">{note}</p>
    </div>
  );
}
