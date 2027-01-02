import type { MetadataRoute } from "next";
import { getCategories, getCollections, getPosts, getPrompts, getTools, getWorkflows } from "@/lib/catalog";
import { utilities, utilityCategories } from "@/data/utilities";
import { siteUrl } from "@/lib/utils";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [tools, prompts, workflows, categories, collections, posts] = await Promise.all([
    getTools(), getPrompts(), getWorkflows(), getCategories(), getCollections(), getPosts(),
  ]);
  const paths = [
    "", "/tools", "/categories", "/prompts", "/workflows", "/compare", "/trending", "/collections", "/blog", "/docs", "/learn", "/news", "/sites", "/free-vs-paid", "/developers", "/submit", "/privacy", "/terms", "/free-tools", "/guides/dm-automation",
    ...utilityCategories.map((c) => `/free-tools/c/${c.slug}`),
    ...utilities.map((u) => `/free-tools/${u.slug}`),
    ...tools.map((t) => `/tools/${t.slug}`),
    ...categories.map((c) => `/categories/${c.slug}`),
    ...categories.filter((c) => tools.some((t) => t.category === c.slug)).map((c) => `/docs/${c.slug}`),
    ...prompts.map((p) => `/prompts/${p.slug}`),
    ...workflows.map((w) => `/workflows/${w.slug}`),
    ...collections.map((c) => `/collections/${c.slug}`),
    ...posts.map((p) => `/blog/${p.slug}`),
  ];
  return paths.map((path) => ({ url: siteUrl + path }));
}
