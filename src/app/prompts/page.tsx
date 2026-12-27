import type { Metadata } from "next";
import { PromptLibrary } from "@/components/prompt-parts";
import { PageTitle } from "@/components/ui";
import { getPrompts, getSettings } from "@/lib/catalog";

export const metadata: Metadata = { title: "Prompt library", description: "Copy-ready prompts for coding, writing, research and more.", alternates: { canonical: "/prompts" } };

export default async function Prompts() {
  const page = (await getSettings()).pages.prompts;
  return (
    <>
      <PageTitle title={page.title}>{page.intro}</PageTitle>
      <PromptLibrary prompts={await getPrompts()} />
    </>
  );
}
