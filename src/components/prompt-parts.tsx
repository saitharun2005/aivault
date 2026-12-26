"use client";
import Link from "next/link";
import { useState } from "react";
import { PromptCard } from "./cards";
import { useAuth, useToast } from "./providers";
import { Button, Card, Empty, Section } from "./ui";
import { useList } from "@/hooks/use-data";
import { save } from "@/lib/store";
import type { Comment, Prompt } from "@/lib/types";

export function PromptLibrary({ prompts }: { prompts: Prompt[] }) {
  const [q, setQ] = useState("");
  const [level, setLevel] = useState("");
  const shown = prompts.filter(
    (p) => (!level || p.difficulty === level) && `${p.title} ${p.category} ${p.tags.join(" ")}`.toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <input data-search className="field" aria-label="Search prompts" placeholder="Search prompts" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="field sm:w-56" aria-label="Difficulty" value={level} onChange={(e) => setLevel(e.target.value)}>
          <option value="">Any difficulty</option><option>Beginner</option><option>Intermediate</option><option>Advanced</option>
        </select>
      </div>
      {shown.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{shown.map((p) => <PromptCard key={p.slug} prompt={p} />)}</div> : <Empty>No prompts match. Try another word.</Empty>}
    </>
  );
}

export function Comments({ promptSlug }: { promptSlug: string }) {
  const { user } = useAuth();
  const toast = useToast();
  const { rows, reload } = useList<Comment & { id: string }>("comments", "promptSlug", promptSlug);

  return (
    <Section title="Comments">
      {user ? (
        <form
          className="mb-4 flex flex-col items-start gap-2"
          onSubmit={async (e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const text = String(new FormData(form).get("text")).trim();
            if (!text) return;
            try {
              await save("comments", crypto.randomUUID(), { promptSlug, userId: user.id, userName: user.name, text, createdAt: Date.now() });
              form.reset();
              await reload();
            } catch {
              toast("Comment was not posted. Try again.");
            }
          }}
        >
          <textarea name="text" required maxLength={500} rows={2} aria-label="Comment" placeholder="Share a result or an improvement" className="field" />
          <Button type="submit" size="sm">Post comment</Button>
        </form>
      ) : <p className="mb-4"><Link href="/login" className="text-link underline">Sign in</Link> to comment.</p>}
      {rows.length === 0 ? <Empty>No comments yet.</Empty> : (
        <ul className="space-y-3">
          {[...rows].sort((a, b) => b.createdAt - a.createdAt).map((c) => (
            <li key={c.id}><Card><p className="text-sm font-medium">{c.userName}</p><p>{c.text}</p></Card></li>
          ))}
        </ul>
      )}
    </Section>
  );
}
