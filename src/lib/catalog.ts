// Server-side data access. Pages only call these functions, so you can change
// where data comes from without touching the UI.
import { unstable_cache } from "next/cache";
import { cache } from "react";
import { categories as seedCategories } from "@/data/categories";
import { collections as seedCollections, newsSources, prompts as seedPrompts, workflows as seedWorkflows } from "@/data/content";
import { posts as seedPosts } from "@/data/blog";
import { tools as seedTools } from "@/data/tools";
import { sites as seedSites, type Site } from "@/data/sites";
import { adminDb } from "./firebase-admin";
import { withSheet } from "./sheet";
import { withDefaults } from "./settings";
import type { Category, Collection, NewsLink, Post, Prompt, Tool, Workflow } from "./types";

// Seed data plus what the admin saved in Firestore (same slug overrides seed).
// `blank` fills any field an admin-created document does not have.
async function merged<T extends { slug: string }>(name: string, seed: T[], blank: Partial<T>): Promise<T[]> {
  const db = adminDb();
  if (!db) return seed;
  try {
    const docs = await unstable_cache(
      async () => (await db.collection(name).get()).docs.map((d) => ({ id: d.id, data: JSON.parse(JSON.stringify(d.data())) })),
      ["collection", name],
      { revalidate: 300 },
    )();
    const map = new Map(seed.map((x) => [x.slug, x]));
    docs.forEach((d) => {
      const data = d.data as T & { hidden?: boolean };
      if (data.hidden) map.delete(d.id);
      else map.set(d.id, { ...blank, ...map.get(d.id), ...data, slug: d.id });
    });
    return [...map.values()];
  } catch (error) {
    console.error(`Could not read "${name}" from Firestore, using seed data.`, error);
    return seed;
  }
}

const blankTool: Partial<Tool> = { name: "", description: "", website: "", pricing: "Freemium", subcategory: "", tags: [], platforms: ["Web"], developer: "", launched: "", screenshots: [], tutorials: [], pros: [], cons: [], privacy: "", languages: "", useCases: "" };

// Built-in list, then your Google Sheet, then changes saved in the admin panel.
export const getTools = cache(async () => merged<Tool>("tools", await withSheet(seedTools, blankTool), blankTool));
export const getSites = cache(() => merged<Site>("sites", seedSites, { group: "More", description: "" }));
export const getPrompts = cache(() => merged<Prompt>("prompts", seedPrompts, { tags: [], difficulty: "Beginner", minutes: 5, language: "English", author: "AIVault team" }));
export const getWorkflows = cache(() => merged<Workflow>("workflows", seedWorkflows, { steps: [] }));
export const getCategories = cache(() => merged<Category>("categories", seedCategories, { icon: "zap", blurb: "" }));
export const getCollections = cache(() => merged<Collection>("collections", seedCollections, { tools: [] }));
export const getPosts = cache(() => merged<Post>("posts", seedPosts, { body: [], date: "" }));
export const getNews = cache(() => merged<NewsLink>("news", newsSources, {}));
export const getTool = async (slug: string) => (await getTools()).find((t) => t.slug === slug);

export const getSettings = cache(async () => {
  try {
    const doc = await adminDb()?.doc("settings/site").get();
    return withDefaults(doc?.data());
  } catch (error) {
    console.error("Could not read settings, using defaults.", error);
    return withDefaults();
  }
});

// A smaller copy for components that run in the browser, so pages stay light.
export const lite = (tools: Tool[]): Tool[] =>
  tools.map((t) => ({ ...t, pros: [], cons: [], tutorials: [], screenshots: [], privacy: "", languages: "", license: undefined, github: undefined, docs: undefined, videoUrl: undefined }));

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
