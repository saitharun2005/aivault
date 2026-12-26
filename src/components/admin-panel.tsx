"use client";
// Admin screens. The real protection is in firestore.rules: hiding buttons is not security.
import { useState } from "react";
import { useAuth, useToast } from "./providers";
import { Button, Card, Empty, PageTitle } from "./ui";
import { categories, slugify } from "@/data/categories";
import { useList } from "@/hooks/use-data";
import { fbStorage, firebaseEnabled } from "@/lib/firebase";
import { remove, save, type Row } from "@/lib/store";
import type { Prompt, Review, Submission, Tool } from "@/lib/types";
import { isWebUrl } from "@/lib/utils";

const tabs = ["Dashboard", "Tools", "Prompts", "Categories", "Users", "Reviews", "Submissions", "Reports", "Analytics"] as const;

export function AdminPanel({ tools, prompts }: { tools: Tool[]; prompts: Prompt[] }) {
  const { user, ready } = useAuth();
  const toast = useToast();
  const [tab, setTab] = useState<(typeof tabs)[number]>("Dashboard");
  const [editing, setEditing] = useState("");
  const on = Boolean(user?.isAdmin);
  const users = useList<Row>(on ? "users" : null);
  const reviews = useList<Review & { id: string }>(on ? "reviews" : null);
  const submissions = useList<Submission & { id: string }>(on ? "submissions" : null);
  const stats = useList<Row>(on ? "stats" : null);

  if (!ready) return <div className="mt-10 h-64 animate-pulse rounded-card bg-primary/10" />;
  if (!on) return <PageTitle title="Admin only">Sign in with an admin account to open this page.</PageTitle>;

  async function act(job: () => Promise<unknown>, done: string) {
    try { await job(); toast(done); } catch { toast("Action failed. Check your admin permission."); }
  }

  async function saveTool(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const text = (k: string) => String(d.get(k) ?? "").trim();
    const name = text("name");
    const slug = editing || slugify(name);
    const old = tools.find((t) => t.slug === slug);
    if (!slug || !isWebUrl(text("website"))) return toast("Add a name and a full website link.");
    await act(async () => {
      let logoUrl = old?.logoUrl;
      const file = d.get("logo") as File | null;
      if (file?.size && firebaseEnabled) {
        const { storage, ref, uploadBytes, getDownloadURL } = await fbStorage();
        const target = ref(storage, `logos/${slug}`);
        await uploadBytes(target, file, { contentType: file.type });
        logoUrl = await getDownloadURL(target);
      }
      const blank = { subcategory: "General", tags: [], platforms: ["Web"], developer: "Unknown", launched: "", api: false, noLogin: false, screenshots: [], tutorials: [], pros: [], cons: [], privacy: "Read the vendor's policy", languages: "See vendor documentation", useCases: "" };
      await save("tools", slug, {
        ...blank, ...old, slug, name, website: text("website"), description: text("description"),
        category: text("category"), pricing: text("pricing"), freeTier: text("pricing") !== "Paid", hidden: false,
        ...(logoUrl ? { logoUrl } : {}),
      });
    }, "Tool saved. Public pages refresh within 5 minutes.");
  }

  const reports = submissions.rows.filter((s) => s.kind === "report");
  const queue = submissions.rows.filter((s) => s.kind !== "report");
  const editTool = tools.find((t) => t.slug === editing);
  const totals = (k: string) => stats.rows.reduce((n, r) => n + Number(r[k] ?? 0), 0);

  const moderation = (items: typeof queue) => items.length === 0 ? <Empty>Nothing to review.</Empty> : (
    <ul className="space-y-3">{items.map((s) => (
      <li key={s.id}><Card>
        <p className="font-medium">{s.title} <span className="text-sm text-muted">({s.kind}, {s.status})</span></p>
        {isWebUrl(s.url) && <a href={s.url} target="_blank" rel="noopener noreferrer nofollow" className="text-sm break-all text-link underline">{s.url}</a>}
        <p className="my-2 whitespace-pre-wrap text-sm">{s.details}</p>
        <div className="flex gap-2">
          {(["approved", "rejected"] as const).map((status) => (
            <Button key={status} size="sm" variant="outline" onClick={() => act(async () => { await save("submissions", s.id, { status }); await submissions.reload(); }, `Marked ${status}`)}>
              {status === "approved" ? "Approve" : "Reject"}
            </Button>
          ))}
        </div>
      </Card></li>
    ))}</ul>
  );

  const rows = (items: { key: string; label: string; actions?: React.ReactNode }[]) => (
    <Card className="p-2"><ul>{items.map((i) => <li key={i.key} className="flex items-center justify-between gap-3 border-b border-line p-3 last:border-0"><span>{i.label}</span><span className="flex gap-1">{i.actions}</span></li>)}</ul></Card>
  );

  const numbers = (list: [string, number][]) => (
    <dl className="grid grid-cols-2 gap-4 md:grid-cols-4">{list.map(([k, v]) => <Card key={k}><dt className="text-sm text-muted">{k}</dt><dd className="font-display text-3xl font-bold">{v}</dd></Card>)}</dl>
  );

  return (
    <>
      <PageTitle title="Admin">{firebaseEnabled ? "Changes are written to Firestore." : "Demo mode: changes stay in this browser and do not change public pages."}</PageTitle>
      <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Admin sections">
        {tabs.map((t) => <Button key={t} size="sm" variant={t === tab ? "primary" : "outline"} aria-pressed={t === tab} onClick={() => setTab(t)}>{t}</Button>)}
      </div>

      {tab === "Dashboard" && numbers([["Tools", tools.length], ["Prompts", prompts.length], ["Members", users.rows.length], ["Waiting for review", submissions.rows.filter((s) => s.status === "pending").length]])}
      {tab === "Analytics" && numbers([["Listing views", totals("views")], ["Saves", totals("saves")], ["Website visits", totals("visits")], ["Reviews", reviews.rows.length]])}

      {tab === "Tools" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card className="self-start">
            <h2 className="mb-3 text-lg font-semibold">{editing ? `Edit ${editTool?.name}` : "Add a tool"}</h2>
            {/* key resets the fields when you pick another tool */}
            <form key={editing} onSubmit={saveTool} className="grid gap-3">
              <input name="name" required aria-label="Name" placeholder="Name" defaultValue={editTool?.name} className="field" />
              <input name="website" type="url" required aria-label="Website" placeholder="https://" defaultValue={editTool?.website} className="field" />
              <textarea name="description" required aria-label="Description" placeholder="Description" defaultValue={editTool?.description} className="field" />
              <select name="category" aria-label="Category" defaultValue={editTool?.category} className="field">{categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select>
              <select name="pricing" aria-label="Pricing" defaultValue={editTool?.pricing} className="field">{["Free", "Freemium", "Paid", "Open source"].map((p) => <option key={p}>{p}</option>)}</select>
              <label className="text-sm">Logo, under 2 MB{firebaseEnabled ? "" : " (needs Firebase)"}<input name="logo" type="file" accept="image/png,image/jpeg,image/webp" className="field mt-1" /></label>
              <div className="flex gap-2"><Button type="submit">Save tool</Button>{editing && <Button type="button" variant="ghost" onClick={() => setEditing("")}>Cancel</Button>}</div>
            </form>
          </Card>
          {rows(tools.map((t) => ({ key: t.slug, label: t.name, actions: <>
            <Button size="sm" variant="ghost" onClick={() => setEditing(t.slug)}>Edit</Button>
            <Button size="sm" variant="ghost" onClick={() => confirm(`Hide ${t.name}?`) && act(() => save("tools", t.slug, { hidden: true }), "Tool hidden")}>Hide</Button>
          </> })))}
        </div>
      )}
      {tab === "Prompts" && rows(prompts.map((p) => ({ key: p.slug, label: p.title, actions: <Button size="sm" variant="ghost" onClick={() => confirm(`Hide ${p.title}?`) && act(() => save("prompts", p.slug, { hidden: true }), "Prompt hidden")}>Hide</Button> })))}
      {tab === "Categories" && <>{rows(categories.map((c) => ({ key: c.slug, label: `${c.name}: ${tools.filter((t) => t.category === c.slug).length} tools` })))}<p className="mt-3 text-sm text-muted">Edit category names in src/data/categories.ts.</p></>}
      {tab === "Users" && (users.rows.length ? rows(users.rows.map((u) => ({ key: u.id, label: String(u.name), actions: <a className="text-link underline" href={`/u/${u.id}`}>Profile</a> }))) : <Empty>No members yet.</Empty>)}
      {tab === "Reviews" && (reviews.rows.length ? rows(reviews.rows.map((r) => ({ key: r.id, label: `${r.toolSlug}, ${r.rating}/5, ${r.userName}: ${r.text}`, actions: <Button size="sm" variant="ghost" onClick={() => confirm("Delete this review?") && act(async () => { await remove("reviews", r.id); await reviews.reload(); }, "Review deleted")}>Delete</Button> }))) : <Empty>No reviews yet.</Empty>)}
      {tab === "Submissions" && moderation(queue)}
      {tab === "Reports" && moderation(reports)}
    </>
  );
}
