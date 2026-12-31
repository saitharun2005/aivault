"use client";
// Admin screens. The real protection is in firestore.rules: hiding buttons is not security.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Editor, type Field } from "./admin-editor";
import { AppearanceForm, PagesForm } from "./admin-settings";
import { Subscribers } from "./subscribers";
import { useAuth, useToast } from "./providers";
import { Button, Card, Empty, PageTitle } from "./ui";
import { useList } from "@/hooks/use-data";
import { fbAuth, firebaseEnabled } from "@/lib/firebase";
import type { Site } from "@/data/sites";
import type { Settings } from "@/lib/settings";
import { remove, save, type Row } from "@/lib/store";
import { PLATFORMS, type Category, type Collection, type NewsLink, type Post, type Prompt, type Review, type Submission, type Tool, type Workflow } from "@/lib/types";
import { isWebUrl } from "@/lib/utils";

const tabs = ["Dashboard", "Appearance", "Pages", "Tools", "Categories", "Prompts", "Workflows", "Collections", "Blog", "News", "Sites", "Testimonials", "Members", "Subscribers", "Reviews", "Submissions", "Reports"] as const;
const icons = ["chat", "image", "video", "code", "pen", "zap", "search", "school", "mic", "music", "repeat", "bot", "megaphone", "coins", "health", "scale", "open", "terminal", "phone", "puzzle"];
const same = (list: string[]) => list.map((x) => [x, x] as [string, string]);

interface Props {
  tools: Tool[]; prompts: Prompt[]; categories: Category[]; workflows: Workflow[];
  collections: Collection[]; posts: Post[]; news: NewsLink[]; sites: Site[]; settings: Settings;
}

export function AdminPanel({ tools, prompts, categories, workflows, collections, posts, news, sites, settings }: Props) {
  const { user, ready } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const [tab, setTab] = useState<(typeof tabs)[number]>("Dashboard");
  // A submission being turned into a real listing.
  const [draft, setDraft] = useState<{ tab: string; id: string; values: Record<string, unknown> } | null>(null);
  const on = Boolean(user?.isAdmin);
  const users = useList<Row>(on && (tab === "Members" || tab === "Dashboard") ? "users" : null);
  const reviews = useList<Review & { id: string }>(on && tab === "Reviews" ? "reviews" : null);
  const submissions = useList<Submission & { id: string }>(on ? "submissions" : null);
  const stats = useList<Row>(on && tab === "Dashboard" ? "stats" : null);
  const testimonials = useList<{ id: string; quote: string; name: string; hidden?: boolean }>(on && tab === "Testimonials" ? "testimonials" : null);

  if (!ready) return <div className="mt-10 h-64 animate-pulse rounded-card bg-primary/10" />;
  if (!on) return <PageTitle title="Admin only">Sign in with an admin account to open this page.</PageTitle>;

  async function act(job: () => Promise<unknown>, done: string) {
    try { await job(); toast(done); } catch { toast("Action failed. Check your admin permission."); }
  }

  // Ask the server to rebuild pages, then reload the data shown here.
  // Returns a warning to show, or "" when everything worked.
  async function publish() {
    let warning = "";
    if (firebaseEnabled) {
      const { auth } = await fbAuth();
      const token = await auth.currentUser?.getIdToken();
      const response = await fetch("/api/revalidate", { method: "POST", headers: { authorization: `Bearer ${token}` } });
      if (response.status === 503) warning = "Saved, but public pages will not change: add FIREBASE_SERVICE_ACCOUNT_KEY in Vercel and redeploy.";
      else if (!response.ok) warning = `Saved, but the website did not refresh (error ${response.status}). Sign out and in again.`;
    }
    router.refresh();
    return warning;
  }

  const categoryOptions = categories.map((c) => [c.slug, c.name] as [string, string]);
  const toolOptions = tools.map((t) => [t.slug, t.name] as [string, string]);

  const toolFields: Field[] = [
    { key: "name", label: "Name", required: true },
    { key: "website", label: "Website", type: "url", required: true },
    { key: "description", label: "Description", type: "textarea", required: true },
    { key: "category", label: "Category", type: "select", options: categoryOptions },
    { key: "subcategory", label: "Subcategory" },
    { key: "pricing", label: "Pricing", type: "select", options: same(["Free", "Freemium", "Paid", "Open source"]) },
    { key: "freeTier", label: "Has a free tier", type: "check" },
    { key: "api", label: "API available", type: "check" },
    { key: "noLogin", label: "Works without login", type: "check" },
    { key: "platforms", label: "Platforms", type: "csv", help: `Choose from: ${PLATFORMS.join(", ")}` },
    { key: "tags", label: "Tags", type: "csv" },
    { key: "developer", label: "Developer" },
    { key: "launched", label: "Launch year" },
    { key: "logoUrl", label: "Logo", type: "image", help: "Path such as /logos/name.png (file in public/logos), or upload with Firebase Storage." },
    { key: "screenshots", label: "Screenshots, one path per line", type: "lines" },
    { key: "videoUrl", label: "YouTube embed link", type: "url", help: "https://www.youtube.com/embed/VIDEO_ID" },
    { key: "docs", label: "Documentation link", type: "url" },
    { key: "github", label: "GitHub link", type: "url" },
    { key: "tutorials", label: "Tutorials", type: "pairs", help: "One per line: Title | https://link" },
    { key: "pros", label: "Pros, one per line", type: "lines" },
    { key: "cons", label: "Cons, one per line", type: "lines" },
    { key: "useCases", label: "Best use cases" },
    { key: "checkedOn", label: "Free plan checked on (YYYY-MM-DD)", help: "Fill only after opening the official page." },
    { key: "freeNote", label: "What the free plan gives" },
    { key: "checkSource", label: "Page you checked", type: "url" },
    { key: "privacy", label: "Privacy" },
    { key: "languages", label: "Languages" },
  ];
  // The editor for each content tab.
  const editors: Partial<Record<(typeof tabs)[number], { name: string; collection: string; titleKey: string; items: object[]; fields: Field[] }>> = {
    Tools: { name: "tool", collection: "tools", titleKey: "name", items: tools, fields: toolFields },
    Categories: { name: "category", collection: "categories", titleKey: "name", items: categories, fields: [
      { key: "name", label: "Name", required: true },
      { key: "blurb", label: "Short description" },
      { key: "icon", label: "Icon", type: "select", options: same(icons) },
    ] },
    Prompts: { name: "prompt", collection: "prompts", titleKey: "title", items: prompts, fields: [
      { key: "title", label: "Title", required: true },
      { key: "preview", label: "Short preview", required: true },
      { key: "prompt", label: "Prompt", type: "textarea", required: true },
      { key: "category", label: "Category", type: "select", options: categoryOptions },
      { key: "tool", label: "Tool", type: "select", options: toolOptions },
      { key: "difficulty", label: "Difficulty", type: "select", options: same(["Beginner", "Intermediate", "Advanced"]) },
      { key: "minutes", label: "Minutes", type: "number" },
      { key: "language", label: "Language" },
      { key: "author", label: "Author" },
      { key: "tags", label: "Tags", type: "csv" },
    ] },
    Workflows: { name: "workflow", collection: "workflows", titleKey: "title", items: workflows, fields: [
      { key: "title", label: "Title", required: true },
      { key: "summary", label: "Summary" },
      { key: "steps", label: "Steps", type: "steps", required: true, help: "One per line: Step name | tool short name (or empty) | What to do" },
    ] },
    Collections: { name: "collection", collection: "collections", titleKey: "title", items: collections, fields: [
      { key: "title", label: "Title", required: true },
      { key: "summary", label: "Summary" },
      { key: "tools", label: "Tool short names", type: "csv", help: "For example: claude, cursor, ollama" },
    ] },
    Blog: { name: "post", collection: "posts", titleKey: "title", items: posts, fields: [
      { key: "title", label: "Title", required: true },
      { key: "topic", label: "Topic (Prompting, Students, Safety, Creators or Buying)", type: "text" },
      { key: "date", label: "Date (YYYY-MM-DD)" },
      { key: "summary", label: "Summary" },
      { key: "body", label: "Article, one paragraph per line", type: "lines", help: "## Heading | 1. Tool name: text (shows the tool card) | - bullet | Tip: text | Q: question, then A: answer | [words](https://link)" },
    ] },
    Sites: { name: "website", collection: "sites", titleKey: "name", items: sites, fields: [
      { key: "name", label: "Name", required: true },
      { key: "url", label: "Link", type: "url", required: true },
      { key: "group", label: "Type (Learn, Practise, Jobs...)", required: true },
      { key: "description", label: "One line about it" },
    ] },
    News: { name: "news link", collection: "news", titleKey: "name", items: news, fields: [
      { key: "name", label: "Name", required: true },
      { key: "url", label: "Link", type: "url", required: true },
    ] },
  };
  const editor = editors[tab];

  function addToSite(s: Submission & { id: string }) {
    const target = s.kind === "prompt" ? "Prompts" : s.kind === "workflow" ? "Workflows" : "Tools";
    const values =
      s.kind === "prompt" ? { title: s.title, prompt: s.details, preview: s.details.slice(0, 100) }
      : s.kind === "workflow" ? { title: s.title, steps: s.details.split("\n").filter(Boolean).map((line) => ({ label: line.slice(0, 60), detail: line })) }
      : { name: s.title, website: s.url, description: s.details };
    setDraft({ tab: target, id: s.id, values });
    setTab(target);
    window.scrollTo({ top: 0 });
  }

  async function markPublished() {
    if (!draft) return;
    const { id } = draft;
    setDraft(null);
    await act(async () => { await save("submissions", id, { status: "approved" }); await submissions.reload(); }, "Published and marked approved");
  }

  const reports = submissions.rows.filter((s) => s.kind === "report");
  const queue = submissions.rows.filter((s) => s.kind !== "report");
  const total = (k: string) => stats.rows.reduce((n, r) => n + Number(r[k] ?? 0), 0);

  const moderation = (items: typeof queue) => items.length === 0 ? <Empty>Nothing to review.</Empty> : (
    <ul className="space-y-3">{items.map((s) => (
      <li key={s.id}><Card>
        <p className="font-medium">{s.title} <span className="text-sm text-muted">({s.kind}, {s.status})</span></p>
        {isWebUrl(s.url) && <a href={s.url} target="_blank" rel="noopener noreferrer nofollow" className="text-sm break-all text-link underline">{s.url}</a>}
        <p className="my-2 whitespace-pre-wrap text-sm">{s.details}</p>
        <div className="flex flex-wrap gap-2">
          {s.kind !== "report" && s.status === "pending" && <Button size="sm" onClick={() => addToSite(s)}>Add to site</Button>}
          {(s.kind === "report" ? ["approved", "rejected"] : ["rejected"]).map((status) => (
            <Button key={status} size="sm" variant="outline" onClick={() => act(async () => { await save("submissions", s.id, { status }); await submissions.reload(); }, `Marked ${status}`)}>
              {status === "approved" ? "Mark fixed" : "Reject"}
            </Button>
          ))}
        </div>
      </Card></li>
    ))}</ul>
  );

  const rows = (items: { key: string; label: string; actions?: React.ReactNode }[]) => (
    <Card className="p-2"><ul>{items.map((i) => <li key={i.key} className="flex items-center justify-between gap-3 border-b border-line p-3 last:border-0"><span>{i.label}</span><span className="flex gap-1">{i.actions}</span></li>)}</ul></Card>
  );

  const numbers: [string, number][] = [
    ["Tools", tools.length], ["Categories", categories.length], ["Prompts", prompts.length], ["Members", users.rows.length],
    ["Listing views", total("views")], ["Saves", total("saves")], ["Website visits", total("visits")], ["Waiting for review", submissions.rows.filter((s) => s.status === "pending").length],
  ];

  return (
    <>
      <PageTitle title="Admin">{firebaseEnabled ? "Changes appear on the website as soon as you save." : "Demo mode: changes stay in this browser and do not change public pages."}</PageTitle>
      <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Admin sections">
        {tabs.map((t) => <Button key={t} size="sm" variant={t === tab ? "primary" : "outline"} aria-pressed={t === tab} onClick={() => { setDraft(null); setTab(t); }}>{t}</Button>)}
      </div>

      {tab === "Dashboard" && (
        <dl className="grid grid-cols-2 gap-4 md:grid-cols-4">{numbers.map(([k, v]) => <Card key={k}><dt className="text-sm text-muted">{k}</dt><dd className="font-display text-2xl font-bold">{v}</dd></Card>)}</dl>
      )}
      {tab === "Appearance" && <AppearanceForm settings={settings} onSaved={publish} />}
      {tab === "Pages" && <PagesForm settings={settings} onSaved={publish} />}
      {draft?.tab === tab && <p className="mb-4 text-sm">Filled from a submission. Check every field, choose the details, then select Add.</p>}
      {editor && <Editor key={`${tab}-${draft?.id}`} draft={draft?.tab === tab ? draft.values : undefined} onAdded={markPublished} {...editor} items={editor.items as (Record<string, unknown> & { slug: string })[]} onSaved={publish} />}

      {tab === "Testimonials" && (
        <div className="max-w-2xl space-y-3">
          <Card>
            <form className="grid gap-3" onSubmit={(e) => {
              e.preventDefault();
              const form = e.currentTarget;
              const d = new FormData(form);
              act(async () => { await save("testimonials", crypto.randomUUID(), { quote: String(d.get("quote")), name: String(d.get("name")) }); form.reset(); await testimonials.reload(); }, "Added");
            }}>
              <label className="text-sm">What they said<textarea name="quote" required maxLength={300} className="field mt-1" /></label>
              <label className="text-sm">Their name<input name="name" required maxLength={60} className="field mt-1" /></label>
              <p className="text-xs text-muted">Only add real quotes, with the person&apos;s permission.</p>
              <Button type="submit" className="justify-self-start">Add testimonial</Button>
            </form>
          </Card>
          {rows(testimonials.rows.map((t) => ({ key: t.id, label: `${t.name}: ${t.quote}`, actions: <Button size="sm" variant="ghost" onClick={() => act(async () => { await remove("testimonials", t.id); await testimonials.reload(); }, "Deleted")}>Delete</Button> })))}
        </div>
      )}
      {tab === "Members" && (users.rows.length ? rows(users.rows.map((u) => ({ key: u.id, label: String(u.name), actions: <Link className="text-link underline" href={`/u/${u.id}`}>Profile</Link> }))) : users.loading ? <div className="h-40 animate-pulse rounded-card bg-primary/10" /> : <Empty>No members yet.</Empty>)}
      {tab === "Reviews" && (reviews.rows.length ? rows(reviews.rows.map((r) => ({ key: r.id, label: `${r.toolSlug}, ${r.rating}/5, ${r.userName}: ${r.text}`, actions: <Button size="sm" variant="ghost" onClick={() => confirm("Delete this review?") && act(async () => { await remove("reviews", r.id); await reviews.reload(); }, "Review deleted")}>Delete</Button> }))) : <Empty>No reviews yet.</Empty>)}
      {tab === "Subscribers" && <Subscribers />}
      {tab === "Submissions" && moderation(queue)}
      {tab === "Reports" && moderation(reports)}
    </>
  );
}
