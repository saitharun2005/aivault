import type { Metadata } from "next";
import { AdminPanel } from "@/components/admin-panel";
import { getCategories, getCollections, getNews, getPosts, getPrompts, getSettings, getTools, getWorkflows } from "@/lib/catalog";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };
export default async function Admin() {
  const [tools, prompts, categories, workflows, collections, posts, news, settings] = await Promise.all([
    getTools(), getPrompts(), getCategories(), getWorkflows(), getCollections(), getPosts(), getNews(), getSettings(),
  ]);
  return <AdminPanel {...{ tools, prompts, categories, workflows, collections, posts, news, settings }} />;
}
