import type { Metadata } from "next";
import { Dashboard } from "@/components/dashboard";
import { getPrompts } from "@/lib/catalog";

export const metadata: Metadata = { title: "My vault", robots: { index: false } };
export default async function Page() {
  const prompts = await getPrompts();
  return <Dashboard prompts={prompts} />;
}
