"use client";
// Shows the real icon of a tool's website, fetched through /api/icon.
// If there is no icon, nothing is drawn and the lettered tile behind stays visible.
import { useEffect, useRef, useState } from "react";

export function SiteIcon({ website }: { website: string }) {
  const [state, setState] = useState<"loading" | "ok" | "none">("loading");
  const img = useRef<HTMLImageElement>(null);

  // A missing icon arrives as an error, with no width.
  const check = () => setState((img.current?.naturalWidth ?? 0) > 0 ? "ok" : "none");
  useEffect(() => {
    if (img.current?.complete) check();
  }, []);

  let url: URL;
  try { url = new URL(website); } catch { return null; }
  // For a GitHub project, show the owner's avatar rather than the GitHub logo.
  const [owner, repo] = url.pathname.split("/").filter(Boolean);
  const src = url.hostname === "github.com" && repo && owner !== "features"
    ? `/api/icon?owner=${encodeURIComponent(owner)}`
    : `/api/icon?host=${encodeURIComponent(url.hostname)}`;
  if (state === "none") return null;

  return (
    // A plain <img>: the icon is tiny, so image optimisation is not needed.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={img}
      src={src}
      alt=""
      loading="lazy"
      onLoad={check}
      onError={() => setState("none")}
      className={`absolute inset-0 size-full object-contain p-[14%] ${state === "ok" ? "bg-white" : "opacity-0"}`}
    />
  );
}
