import type { MetadataRoute } from "next";
import { categories } from "@/data/categories";
import { collections, posts } from "@/data/content";
import { getPrompts, getTools, getWorkflows } from "@/lib/catalog";
import { siteUrl } from "@/lib/utils";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [tools, prompts, workflows] = await Promise.all([getTools(), getPrompts(), getWorkflows()]);
  const paths = [
    "", "/tools", "/categories", "/prompts", "/workflows", "/compare", "/trending", "/collections", "/blog", "/developers", "/submit",
    ...tools.map((t) => `/tools/${t.slug}`),
    ...categories.map((c) => `/categories/${c.slug}`),
    ...prompts.map((p) => `/prompts/${p.slug}`),
    ...workflows.map((w) => `/workflows/${w.slug}`),
    ...collections.map((c) => `/collections/${c.slug}`),
    ...posts.map((p) => `/blog/${p.slug}`),
  ];
  return paths.map((path) => ({ url: siteUrl + path }));
}
