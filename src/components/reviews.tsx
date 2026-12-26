"use client";
import { Star } from "lucide-react";
import Link from "next/link";
import { useAuth, useToast } from "./providers";
import { Button, Card, Empty, Section } from "./ui";
import { useList } from "@/hooks/use-data";
import { save } from "@/lib/store";
import type { Review } from "@/lib/types";

export const average = (list: number[]) => (list.length ? (list.reduce((a, b) => a + b, 0) / list.length).toFixed(1) : null);

export function Reviews({ toolSlug }: { toolSlug: string }) {
  const { user } = useAuth();
  const toast = useToast();
  const { rows, loading, error, reload } = useList<Review & { id: string }>("reviews", "toolSlug", toolSlug);
  const rating = average(rows.map((r) => r.rating));

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!user) return;
    const form = e.currentTarget;
    const data = new FormData(form);
    try {
      // One review per person per tool: the document id contains both.
      await save("reviews", `${toolSlug}_${user.id}`, {
        toolSlug, userId: user.id, userName: user.name,
        rating: Number(data.get("rating")), speed: Number(data.get("speed")), quality: Number(data.get("quality")),
        text: String(data.get("text")).trim(), createdAt: Date.now(),
      });
      form.reset();
      await reload();
      toast("Review published");
    } catch {
      toast("Your review was not saved. Try again.");
    }
  }

  return (
    <Section title="Ratings and reviews">
      <p className="mb-4 flex items-center gap-2 text-muted">
        <Star className="size-5 fill-warning text-warning" aria-hidden />
        {rating ? `${rating} out of 5 from ${rows.length} ${rows.length === 1 ? "review" : "reviews"}` : "Not rated yet"}
      </p>
      {user ? (
        <Card className="mb-4">
          <form onSubmit={submit} className="grid gap-3 sm:grid-cols-3">
            {(["rating", "speed", "quality"] as const).map((name) => (
              <label key={name} className="text-sm capitalize">
                {name === "rating" ? "Overall rating" : name}
                <select name={name} className="field mt-1" defaultValue="4">{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} of 5</option>)}</select>
              </label>
            ))}
            <label className="text-sm sm:col-span-3">Your review
              <textarea name="text" required minLength={10} maxLength={1000} rows={3} className="field mt-1" />
            </label>
            <Button type="submit" className="justify-self-start">Publish review</Button>
          </form>
        </Card>
      ) : (
        <p className="mb-4"><Link href="/login" className="text-link underline">Sign in</Link> to write a review.</p>
      )}
      {loading ? <div className="h-24 animate-pulse rounded-card bg-primary/10" /> :
        error ? <Empty>Reviews could not load. Refresh to try again.</Empty> :
        rows.length === 0 ? <Empty>No reviews yet. Yours would be the first.</Empty> : (
          <ul className="space-y-3">
            {rows.map((r) => (
              <li key={r.id}><Card>
                <p className="font-medium">{r.userName} <span className="text-sm text-muted">rated {r.rating} of 5</span></p>
                <p className="mt-1">{r.text}</p>
              </Card></li>
            ))}
          </ul>
        )}
    </Section>
  );
}
