"use client";
// One editor used for tools, categories, prompts, pages of content and so on.
// You describe the fields; it builds the form and saves to Firestore.
import { useState } from "react";
import { useToast } from "./providers";
import { Button, Card, Empty } from "./ui";
import { slugify } from "@/data/categories";
import { useList } from "@/hooks/use-data";
import { fbStorage, firebaseEnabled } from "@/lib/firebase";
import { publishChange } from "@/lib/publish";
import { save } from "@/lib/store";
import { isWebUrl } from "@/lib/utils";

export interface Field {
  key: string;
  label: string;
  type?: "text" | "url" | "textarea" | "select" | "check" | "number" | "csv" | "lines" | "pairs" | "steps" | "image";
  options?: [value: string, label: string][];
  required?: boolean;
  help?: string;
}
type Item = Record<string, unknown> & { slug: string };

// Stored value -> text shown in the form.
function toText(value: unknown, type?: Field["type"]): string {
  if (value === undefined || value === null) return "";
  if (type === "csv") return (value as string[]).join(", ");
  if (type === "lines") return (value as string[]).join("\n");
  if (type === "pairs") return (value as { title: string; url: string }[]).map((x) => `${x.title} | ${x.url}`).join("\n");
  if (type === "steps") return (value as { label: string; tool?: string; detail: string }[]).map((s) => `${s.label} | ${s.tool ?? ""} | ${s.detail}`).join("\n");
  return String(value);
}

// Form text -> stored value.
function fromText(text: string, type?: Field["type"]): unknown {
  const rows = text.split("\n").map((r) => r.trim()).filter(Boolean);
  if (type === "csv") return text.split(",").map((x) => x.trim()).filter(Boolean);
  if (type === "lines") return rows;
  if (type === "number") return Number(text) || 0;
  if (type === "pairs") return rows.map((r) => r.split("|").map((x) => x.trim())).filter(([, url]) => url && isWebUrl(url)).map(([title, url]) => ({ title, url }));
  if (type === "steps") return rows.map((r) => r.split("|").map((x) => x.trim())).map(([label, tool, ...rest]) => ({ label, ...(tool ? { tool } : {}), detail: rest.join(" | ") }));
  return text.trim();
}

// Images must be in the project's public folder or in Firebase Storage.
const okImage = (v: string) => v === "" || v.startsWith("/") || v.startsWith("https://firebasestorage.googleapis.com/");

export function Editor({ name, collection, items, fields, titleKey, onSaved, draft, onAdded }: {
  name: string; collection: string; items: Item[]; fields: Field[]; titleKey: string; onSaved: () => Promise<string>;
  draft?: Record<string, unknown>; // ready-filled values for a new item (from a submission)
  onAdded?: () => void; // called after that new item is saved
}) {
  const toast = useToast();
  const [editing, setEditing] = useState<Item | null>(null);
  const [formKey, setFormKey] = useState(0);
  const [filter, setFilter] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const stored = useList<{ id: string; hidden?: boolean }>(collection);
  const hidden = stored.rows.filter((r) => r.hidden);

  async function write(slug: string, data: Record<string, unknown>, message: string) {
    setBusy(true);
    setStatus("Saving...");
    const result = await publishChange(() => save(collection, slug, data), onSaved);
    setBusy(false);
    setStatus(result.message);
    toast(result.ok ? message : "Not saved");
    if (result.ok) stored.reload().catch(console.error);
    return result.ok;
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const slug = editing?.slug ?? slugify(String(form.get(titleKey)));
    if (!slug) return toast("The name needs at least one letter or number.");
    if (!editing && items.some((i) => i.slug === slug)) return toast("That name already exists. Edit the existing one.");

    const data: Record<string, unknown> = { slug, hidden: false };
    for (const f of fields) {
      let value = f.type === "check" ? form.get(f.key) === "on" : fromText(String(form.get(f.key) ?? ""), f.type);
      if (f.type === "url" && value && !isWebUrl(String(value))) return toast(`${f.label}: enter a full link starting with https://`);
      if (f.type === "image") {
        const file = form.get(`${f.key}-file`) as File | null;
        if (file?.size && firebaseEnabled) {
          try {
            const { storage, ref, uploadBytes, getDownloadURL } = await fbStorage();
            const target = ref(storage, `logos/${slug}`);
            await uploadBytes(target, file, { contentType: file.type });
            value = await getDownloadURL(target);
          } catch {
            return toast("Upload failed. Storage needs the Blaze plan; use a /public path instead.");
          }
        }
        if (!okImage(String(value))) return toast(`${f.label}: use a path like /logos/name.png`);
      }
      data[f.key] = value;
    }
    if (collection === "tools") data.screenshots = (data.screenshots as string[]).filter(okImage);
    if (await write(slug, data, "Saved")) {
      if (!editing) onAdded?.();
      setEditing(null);
      setFormKey((k) => k + 1);
    }
  }

  const shown = items.filter((i) => String(i[titleKey]).toLowerCase().includes(filter.toLowerCase()));

  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <Card>
        <h2 className="mb-3 text-lg font-semibold">{editing ? `Edit ${editing[titleKey]}` : `Add ${name}`}</h2>
        {/* The key resets the inputs when you pick another item. */}
        <form key={`${editing?.slug}-${formKey}`} onSubmit={submit} className="grid gap-3">
          {fields.map((f) => {
            const value = toText(editing ? editing[f.key] : draft?.[f.key], f.type);
            const props = { name: f.key, defaultValue: value, required: f.required, className: "field mt-1" };
            if (f.type === "check")
              return <label key={f.key} className="flex items-center gap-2 text-sm"><input type="checkbox" name={f.key} defaultChecked={value === "true"} className="size-4 accent-primary" />{f.label}</label>;
            return (
              <label key={f.key} className="text-sm">
                {f.label}
                {f.type === "select" ? <select {...props}>{f.options?.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
                  : ["textarea", "lines", "pairs", "steps"].includes(f.type ?? "") ? <textarea {...props} rows={f.key === "body" ? 14 : f.type === "textarea" ? 4 : 3} />
                  : <input {...props} type={f.type === "number" ? "number" : "text"} />}
                {f.type === "image" && firebaseEnabled && <input type="file" name={`${f.key}-file`} accept="image/png,image/jpeg,image/webp" aria-label={`${f.label} upload`} className="field mt-1" />}
                {f.help && <span className="mt-1 block text-xs text-muted">{f.help}</span>}
              </label>
            );
          })}
          <div className="flex gap-2">
            <Button type="submit" disabled={busy}>{editing ? "Save changes" : `Add ${name}`}</Button>
            {editing && <Button type="button" variant="ghost" onClick={() => setEditing(null)}>Cancel</Button>}
          </div>
          <p role="status" className="text-sm text-muted">{status}</p>
        </form>
      </Card>

      <div className="space-y-3">
        <input className="field" aria-label="Filter the list" placeholder="Filter the list" value={filter} onChange={(e) => setFilter(e.target.value)} />
        <Card className="max-h-[70vh] overflow-y-auto p-2">
          {shown.length === 0 && <Empty>Nothing here yet.</Empty>}
          <ul>
            {shown.map((i) => (
              <li key={i.slug} className="flex items-center justify-between gap-2 border-b border-line p-2 last:border-0">
                <span className="min-w-0 truncate">{String(i[titleKey])}</span>
                <span className="flex shrink-0">
                  <Button size="sm" variant="ghost" onClick={() => { setEditing(i); window.scrollTo({ top: 0 }); }}>Edit</Button>
                  <Button size="sm" variant="ghost" onClick={() => confirm(`Hide ${i[titleKey]} from the website?`) && write(i.slug, { hidden: true }, "Hidden")}>Hide</Button>
                </span>
              </li>
            ))}
          </ul>
        </Card>
        {hidden.length > 0 && (
          <Card>
            <h3 className="mb-2 font-semibold">Hidden</h3>
            {hidden.map((h) => <Button key={h.id} size="sm" variant="outline" className="mr-2 mb-2" onClick={() => write(h.id, { hidden: false }, "Restored")}>Restore {h.id}</Button>)}
          </Card>
        )}
      </div>
    </div>
  );
}
