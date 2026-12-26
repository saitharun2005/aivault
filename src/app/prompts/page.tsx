import type { Metadata } from "next";
import { PromptLibrary } from "@/components/prompt-parts";
import { PageTitle } from "@/components/ui";
import { getPrompts } from "@/lib/catalog";

export const metadata: Metadata = { title: "Prompt library", description: "Copy-ready prompts for coding, writing, research and more.", alternates: { canonical: "/prompts" } };

export default async function Prompts() {
  return (
    <>
      <PageTitle title="Prompt library">Copy a prompt, replace the bracketed parts, and run it.</PageTitle>
      <PromptLibrary prompts={await getPrompts()} />
    </>
  );
}
