"use client";
import Link from "next/link";
import { FollowButton } from "./actions";
import { Card, Empty, PageTitle } from "./ui";
import { useList } from "@/hooks/use-data";
import type { Review } from "@/lib/types";

export function PublicProfile({ id }: { id: string }) {
  const users = useList<{ id: string; name: string; bio?: string }>("users");
  const reviews = useList<Review & { id: string }>("reviews", "userId", id);
  const followers = useList(`users/${id}/followers`);
  const user = users.rows.find((u) => u.id === id);

  if (users.loading) return <div className="mt-10 h-40 animate-pulse rounded-card bg-primary/10" />;
  if (!user) return <PageTitle title="Profile not found">This member does not exist or has no public profile yet.</PageTitle>;
  return (
    <>
      <PageTitle title={user.name}>{user.bio}</PageTitle>
      <div className="mb-8 flex items-center gap-4"><FollowButton targetId={id} /><span className="text-muted">{followers.rows.length} followers</span></div>
      {reviews.rows.length === 0 ? <Empty>No reviews yet.</Empty> : (
        <ul className="space-y-3">{reviews.rows.map((r) => <li key={r.id}><Card><Link href={`/tools/${r.toolSlug}`} className="font-medium text-link">{r.toolSlug}</Link><p>{r.rating} of 5. {r.text}</p></Card></li>)}</ul>
      )}
    </>
  );
}
