"use client";
// Loads the tool list once and shares it between search, trending and history.
import { useEffect, useState } from "react";
import type { Tool } from "@/lib/types";

let request: Promise<Tool[]> | null = null;
const load = () =>
  (request ??= fetch("/api/index")
    .then((r) => (r.ok ? r.json() : Promise.reject()))
    .catch(() => { request = null; return []; }));

export function useTools(wanted: boolean): Tool[] {
  const [tools, setTools] = useState<Tool[]>([]);
  useEffect(() => { if (wanted) load().then(setTools); }, [wanted]);
  return tools;
}
