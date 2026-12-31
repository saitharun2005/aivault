import Image from "next/image";
import { SiteIcon } from "./site-icon";
import type { Tool } from "@/lib/types";
import { cn } from "@/lib/utils";

// Dark enough that white letters stay readable on every icon.
const tints = ["from-[#4f46e5] to-[#6d28d9]", "from-[#0e7490] to-[#4338ca]", "from-[#7c3aed] to-[#a21caf]", "from-[#047857] to-[#0e7490]", "from-[#1e293b] to-[#4f46e5]"];

/** App-store style icon: your uploaded logo, else the website's own icon, else two letters. */
export function ToolIcon({ tool, className }: { tool: Pick<Tool, "name" | "logoUrl" | "website">; className?: string }) {
  const tint = tints[[...tool.name].reduce((n, c) => n + c.charCodeAt(0), 0) % tints.length];
  return (
    <div aria-hidden className={cn("relative grid size-14 shrink-0 place-items-center overflow-hidden rounded-[28%] bg-gradient-to-br font-display text-xl font-bold text-white shadow-md", tint, className)}>
      {tool.logoUrl ? (
        <Image src={tool.logoUrl} alt="" fill sizes="96px" className="object-cover" />
      ) : (
        <>
          {tool.name.slice(0, 2)}
          <SiteIcon website={tool.website} />
        </>
      )}
    </div>
  );
}

