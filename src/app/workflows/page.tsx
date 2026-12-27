import type { Metadata } from "next";
import { WorkflowCard } from "@/components/cards";
import { PageTitle } from "@/components/ui";
import { getWorkflows, getSettings } from "@/lib/catalog";

export const metadata: Metadata = { title: "AI workflows", alternates: { canonical: "/workflows" } };

export default async function Workflows() {
  const page = (await getSettings()).pages.workflows;
  return (
    <>
      <PageTitle title={page.title}>{page.intro}</PageTitle>
      <div className="grid gap-4 md:grid-cols-3">{(await getWorkflows()).map((w) => <WorkflowCard key={w.slug} workflow={w} />)}</div>
    </>
  );
}
