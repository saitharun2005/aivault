"use client";
// Shows the real icon of a tool's website, taken from Google's icon service.
// If there is no icon, nothing is drawn and the lettered tile behind stays visible.
import { useEffect, useRef, useState } from "react";

export function SiteIcon({ website }: { website: string }) {
  const [state, setState] = useState<"loading" | "ok" | "none">("loading");
  const img = useRef<HTMLImageElement>(null);

  // Google answers with a tiny 16px globe when it has no icon.
  const check = () => setState((img.current?.naturalWidth ?? 0) > 16 ? "ok" : "none");
  useEffect(() => {
    if (img.current?.complete) check();
  }, []);

  let url: URL;
  try { url = new URL(website); } catch { return null; }
  // For a GitHub project, show the owner's avatar rather than the GitHub logo.
  const [owner, repo] = url.pathname.split("/").filter(Boolean);
  const src = url.hostname === "github.com" && repo && owner !== "features"
    ? `https://github.com/${owner}.png?size=128`
    : `https://www.google.com/s2/favicons?domain=${encodeURIComponent(url.hostname)}&sz=128`;
  if (state === "none") return null;

  return (
    // A plain <img>: the icon is tiny, so image optimisation is not needed.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={img}
      src={src}
      alt=""
      loading="lazy"
      referrerPolicy="no-referrer"
      onLoad={check}
      onError={() => setState("none")}
      className={`absolute inset-0 size-full object-contain p-[14%] ${state === "ok" ? "bg-white" : "opacity-0"}`}
    />
  );
}
