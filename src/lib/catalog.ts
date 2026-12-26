// Server-side data access. Pages only call these functions, so you can change
// where data comes from without touching the UI.
import { cache } from "react";
import { tools as seedTools } from "@/data/tools";
import { prompts as seedPrompts, workflows as seedWorkflows } from "@/data/content";
import { adminDb } from "./firebase-admin";
import type { Prompt, Tool, Workflow } from "./types";

// Seed data plus anything an admin published to Firestore (same slug overrides seed).
async function merged<T extends { slug: string }>(name: string, seed: T[]): Promise<T[]> {
  const db = adminDb();
  if (!db) return seed;
  try {
    const snap = await db.collection(name).get();
    const map = new Map(seed.map((x) => [x.slug, x]));
    snap.forEach((d) => {
      const data = d.data() as T & { hidden?: boolean };
      if (data.hidden) map.delete(d.id);
      else map.set(d.id, { ...map.get(d.id), ...data, slug: d.id });
    });
    return [...map.values()];
  } catch (error) {
    console.error(`Could not read "${name}" from Firestore, using seed data.`, error);
    return seed;
  }
}

export const getTools = cache(() => merged<Tool>("tools", seedTools));
export const getPrompts = cache(() => merged<Prompt>("prompts", seedPrompts));
export const getWorkflows = cache(() => merged<Workflow>("workflows", seedWorkflows));
export const getTool = async (slug: string) => (await getTools()).find((t) => t.slug === slug);

// Tools that share a category or tags score higher.
export function relatedTools(tool: Tool, all: Tool[], limit = 4) {
  return all
    .filter((t) => t.slug !== tool.slug)
    .map((t) => ({ t, score: (t.category === tool.category ? 3 : 0) + t.tags.filter((x) => tool.tags.includes(x)).length }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.t);
}
