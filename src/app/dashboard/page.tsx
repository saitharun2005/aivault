import type { Metadata } from "next";
import { Dashboard } from "@/components/dashboard";
import { getPrompts, getTools, lite } from "@/lib/catalog";

export const metadata: Metadata = { title: "My vault", robots: { index: false } };
export default async function Page() {
  const [tools, prompts] = await Promise.all([getTools(), getPrompts()]);
  return <Dashboard tools={lite(tools)} prompts={prompts} />;
}
