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

  let host = "";
  try { host = new URL(website).hostname; } catch { return null; }
  if (state === "none") return null;

  return (
    // A plain <img>: the icon is tiny, so image optimisation is not needed.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={img}
      src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=128`}
      alt=""
      loading="lazy"
      referrerPolicy="no-referrer"
      onLoad={check}
      onError={() => setState("none")}
      className={`absolute inset-0 size-full object-contain p-[14%] ${state === "ok" ? "bg-white" : "opacity-0"}`}
    />
  );
}
