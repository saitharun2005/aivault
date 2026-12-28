"use client";
import { Award } from "lucide-react";
import { useTheme } from "next-themes";
import Link from "next/link";
import { useEffect, useState } from "react";
import { PromptCard, ToolCard } from "./cards";
import { DeleteAccount } from "./delete-account";
import { useAuth, useToast } from "./providers";
import { Button, Card, Empty, PageTitle } from "./ui";
import { useList } from "@/hooks/use-data";
import { readLocal, remove, save, writeLocal } from "@/lib/store";
import { useTools } from "@/hooks/use-tools";
import type { Prompt, Review, Tool } from "@/lib/types";

const tabs = ["Saved tools", "Saved prompts", "History", "Collections", "Reviews", "Profile and settings"] as const;
type Saved = { id: string; type: string; slug: string };
type MyCollection = { id: string; name: string; tools: string[] };

export function Dashboard({ prompts }: { prompts: Prompt[] }) {
  const tools = useTools(true);
  const { user, ready, logout } = useAuth();
  const toast = useToast();
  const { theme, setTheme } = useTheme();
  const [tab, setTab] = useState<(typeof tabs)[number]>("Saved tools");
  const [history, setHistory] = useState<string[]>([]);
  const base = user ? `users/${user.id}` : null;
  const saved = useList<Saved>(base && `${base}/bookmarks`);
  const collections = useList<MyCollection>(base && `${base}/collections`);
  const reviews = useList<Review & { id: string }>(user ? "reviews" : null, "userId", user?.id);
  const followers = useList(base && `${base}/followers`);
  const following = useList(base && `${base}/following`);

  useEffect(() => setHistory(readLocal<string[]>("recent", [])), []);

  if (!ready) return <div className="mt-10 h-64 animate-pulse rounded-card bg-primary/10" />;
  if (!user) return (
    <>
      <PageTitle title="My vault">Sign in to see your saved tools and prompts.</PageTitle>
      <Button asChild><Link href="/login">Sign in</Link></Button>
    </>
  );

  const bySlug = (slugs: string[]) => slugs.flatMap((s) => tools.filter((t) => t.slug === s));
  const savedTools = bySlug(saved.rows.filter((r) => r.type === "tool").map((r) => r.slug));
  const savedPrompts = prompts.filter((p) => saved.rows.some((r) => r.type === "prompt" && r.slug === p.slug));
  const badges = [
    { name: "First save", done: saved.rows.length >= 1 },
    { name: "Collector: 10 saves", done: saved.rows.length >= 10 },
    { name: "First review", done: reviews.rows.length >= 1 },
    { name: "Curator: first collection", done: collections.rows.length >= 1 },
    { name: "Explorer: 10 tools viewed", done: history.length >= 10 },
  ];
  const grid = "grid gap-4 sm:grid-cols-2 lg:grid-cols-4";
  const toolGrid = (items: Tool[], empty: string) => items.length
    ? <div className={grid}>{items.map((t) => <ToolCard key={t.slug} tool={t} />)}</div>
    : <Empty>{empty} <Link href="/tools" className="text-link underline">Browse tools</Link></Empty>;

  return (
    <>
      <PageTitle title={user.name}>{followers.rows.length} followers, {following.rows.length} following</PageTitle>
      <ul className="mb-6 flex flex-wrap gap-2" aria-label="Achievements">
        {badges.map((b) => (
          <li key={b.name} className={`glass flex items-center gap-2 rounded-full px-3 py-1.5 text-sm ${b.done ? "" : "text-muted"}`}>
            <Award className={`size-4 ${b.done ? "text-warning" : ""}`} aria-hidden /> {b.name}<span className="sr-only">{b.done ? " earned" : " locked"}</span>
          </li>
        ))}
      </ul>
      <div className="mb-6 flex gap-2 overflow-x-auto p-1" role="group" aria-label="Dashboard sections">
        {tabs.map((t) => <Button key={t} size="sm" variant={t === tab ? "primary" : "outline"} aria-pressed={t === tab} onClick={() => setTab(t)} className="shrink-0">{t}</Button>)}
      </div>

      {tab === "Saved tools" && toolGrid(savedTools, "Nothing saved yet.")}
      {tab === "History" && toolGrid(bySlug(history), "No history yet.")}
      {tab === "Saved prompts" && (savedPrompts.length
        ? <div className={grid}>{savedPrompts.map((p) => <PromptCard key={p.slug} prompt={p} />)}</div>
        : <Empty>No saved prompts. <Link href="/prompts" className="text-link underline">Open the library</Link></Empty>)}

      {tab === "Collections" && (
        <>
          <form className="mb-4 flex max-w-md gap-2" onSubmit={async (e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const name = String(new FormData(form).get("name")).trim();
            if (!name) return;
            await save(`${base}/collections`, crypto.randomUUID(), { name, tools: [] });
            form.reset();
            collections.reload();
          }}>
            <input name="name" required maxLength={50} aria-label="Collection name" placeholder="New collection name" className="field" />
            <Button type="submit">Create</Button>
          </form>
          {collections.rows.length === 0 && <Empty>Group your saved tools into collections.</Empty>}
          <div className="grid gap-4 md:grid-cols-2">
            {collections.rows.map((c) => (
              <Card key={c.id}>
                <h2 className="text-lg font-semibold">{c.name}</h2>
                <ul className="my-3 flex flex-wrap gap-2">{bySlug(c.tools ?? []).map((t) => <li key={t.slug}><Link className="text-link underline" href={`/tools/${t.slug}`}>{t.name}</Link></li>)}</ul>
                <select className="field" aria-label={`Add a saved tool to ${c.name}`} value="" onChange={async (e) => {
                  await save(`${base}/collections`, c.id, { tools: [...new Set([...(c.tools ?? []), e.target.value])] });
                  collections.reload();
                }}>
                  <option value="">Add a saved tool</option>
                  {savedTools.map((t) => <option key={t.slug} value={t.slug}>{t.name}</option>)}
                </select>
                <Button variant="ghost" size="sm" className="mt-2" onClick={async () => { await remove(`${base}/collections`, c.id); collections.reload(); }}>Delete collection</Button>
              </Card>
            ))}
          </div>
        </>
      )}

      {tab === "Reviews" && (reviews.rows.length ? (
        <ul className="space-y-3">{reviews.rows.map((r) => <li key={r.id}><Card><Link href={`/tools/${r.toolSlug}`} className="font-medium text-link">{r.toolSlug}</Link><p>{r.rating} of 5. {r.text}</p></Card></li>)}</ul>
      ) : <Empty>You have not reviewed a tool yet.</Empty>)}

      {tab === "Profile and settings" && (
        <Card className="max-w-lg space-y-4">
          <form className="space-y-3" onSubmit={async (e) => {
            e.preventDefault();
            const bio = String(new FormData(e.currentTarget).get("bio"));
            try {
              await save("users", user.id, { name: user.name, bio });
              writeLocal("bio", bio);
              toast("Profile saved");
            } catch { toast("Profile was not saved. Try again."); }
          }}>
            <label className="block text-sm">Short bio<textarea name="bio" maxLength={200} rows={3} defaultValue={readLocal("bio", "")} className="field mt-1" /></label>
            <Button type="submit">Save profile</Button>
          </form>
          <label className="block text-sm">Theme
            <select className="field mt-1" value={theme} onChange={(e) => setTheme(e.target.value)}>
              <option value="system">Match my device</option><option value="light">Light</option><option value="dark">Dark</option>
            </select>
          </label>
          <div className="flex gap-2">
            <Button variant="outline" asChild><Link href={`/u/${user.id}`}>View public profile</Link></Button>
            <Button variant="ghost" onClick={logout}>Sign out</Button>
          </div>
          <DeleteAccount />
        </Card>
      )}
    </>
  );
}
