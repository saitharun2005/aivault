import type { Metadata } from "next";
import { AdminPanel } from "@/components/admin-panel";
import { getPrompts, getTools } from "@/lib/catalog";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };
export default async function Admin() {
  const [tools, prompts] = await Promise.all([getTools(), getPrompts()]);
  return <AdminPanel tools={tools} prompts={prompts} />;
}
