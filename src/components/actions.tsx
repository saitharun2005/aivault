"use client";
// Buttons that act on an item: save, like, share, copy, visit, follow.
import { Bookmark, Check, Copy, ExternalLink, Heart, Share2, UserPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth, useToast } from "./providers";
import { Button } from "./ui";
import { useList } from "@/hooks/use-data";
import { readLocal, remove, save, track, writeLocal } from "@/lib/store";
import { cn } from "@/lib/utils";

/** Shared logic for "is this saved?" and toggling it. */
function useToggle(kind: "bookmarks" | "likes", type: "tool" | "prompt", slug: string) {
  const { user } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const { rows, reload } = useList(user ? `users/${user.id}/${kind}` : null);
  const id = `${type}_${slug}`;
  const on = rows.some((r) => r.id === id);

  async function toggle() {
    if (!user) return router.push("/login");
    try {
      if (on) await remove(`users/${user.id}/${kind}`, id);
      else {
        await save(`users/${user.id}/${kind}`, id, { type, slug, createdAt: Date.now() });
        if (kind === "bookmarks" && type === "tool") track(slug, "saves");
      }
      await reload();
      toast(on ? "Removed" : kind === "likes" ? "Liked" : "Saved");
    } catch {
      toast("That did not save. Check your connection and try again.");
    }
  }
  return { on, toggle };
}

export function SaveButton({ type, slug, name, compact }: { type: "tool" | "prompt"; slug: string; name: string; compact?: boolean }) {
  const { on, toggle } = useToggle("bookmarks", type, slug);
  const [burst, setBurst] = useState(false);
  return (
    <span className="pop inline-block">
    {burst && Array.from({ length: 14 }, (_, i) => <i key={i} aria-hidden style={{ background: ["#2563eb", "#06b6d4", "#f59e0b", "#e11d48"][i % 4], "--x": `${Math.cos(i * 0.45) * 46}px`, "--y": `${Math.sin(i * 0.45) * 46}px` } as React.CSSProperties} />)}
    <Button variant="soft" size={compact ? "sm" : "md"} onClick={() => { if (!on) { setBurst(true); setTimeout(() => setBurst(false), 700); } toggle(); }} aria-pressed={on} aria-label={`${on ? "Saved" : "Save"} ${name}`}>
      <Bookmark className={cn("size-4", on && "fill-current")} aria-hidden />
      {on ? "Saved" : "Save"}
    </Button>
    </span>
  );
}

export function LikeButton({ slug }: { slug: string }) {
  const { on, toggle } = useToggle("likes", "prompt", slug);
  return (
    <Button variant="outline" onClick={toggle} aria-pressed={on}>
      <Heart className={cn("size-4", on && "fill-error text-error")} aria-hidden />
      {on ? "Liked" : "Like"}
    </Button>
  );
}

export function ShareButton({ title }: { title: string }) {
  const toast = useToast();
  return (
    <Button
      variant="outline"
      onClick={async () => {
        try {
          if (navigator.share) await navigator.share({ title, url: location.href });
          else {
            await navigator.clipboard.writeText(location.href);
            toast("Link copied");
          }
        } catch {
          /* user closed the share sheet */
        }
      }}
    >
      <Share2 className="size-4" aria-hidden /> Share
    </Button>
  );
}

export function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  const toast = useToast();
  return (
    <Button
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setDone(true);
          setTimeout(() => setDone(false), 2000);
        } catch {
          toast("Copying is blocked. Select the text and copy it.");
        }
      }}
    >
      {done ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
      {done ? "Copied" : "Copy prompt"}
    </Button>
  );
}

export function VisitButton({ slug, href }: { slug: string; href: string }) {
  return (
    <Button asChild>
      <a href={href} target="_blank" rel="noopener noreferrer" onClick={() => track(slug, "visits")}>
        Visit website <ExternalLink className="size-4" aria-hidden />
      </a>
    </Button>
  );
}

export function FollowButton({ targetId }: { targetId: string }) {
  const { user } = useAuth();
  const router = useRouter();
  const toast = useToast();
  const { rows, reload } = useList(user ? `users/${user.id}/following` : null);
  const on = rows.some((r) => r.id === targetId);
  if (user?.id === targetId) return null;
  return (
    <Button
      variant={on ? "outline" : "primary"}
      onClick={async () => {
        if (!user) return router.push("/login");
        try {
          if (on) {
            await remove(`users/${user.id}/following`, targetId);
            await remove(`users/${targetId}/followers`, user.id);
          } else {
            await save(`users/${user.id}/following`, targetId, { createdAt: Date.now() });
            await save(`users/${targetId}/followers`, user.id, { createdAt: Date.now() });
          }
          await reload();
        } catch {
          toast("Could not update follow. Try again.");
        }
      }}
    >
      <UserPlus className="size-4" aria-hidden /> {on ? "Following" : "Follow"}
    </Button>
  );
}

/** Invisible: remembers the visit for "Recently viewed" and Trending. */
export function RecordView({ slug }: { slug: string }) {
  useEffect(() => {
    const recent = readLocal<string[]>("recent", []);
    writeLocal("recent", [slug, ...recent.filter((s) => s !== slug)].slice(0, 12));
    track(slug, "views");
  }, [slug]);
  return null;
}
