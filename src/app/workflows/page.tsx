import type { Metadata } from "next";
import { WorkflowCard } from "@/components/cards";
import { PageTitle } from "@/components/ui";
import { getWorkflows } from "@/lib/catalog";

export const metadata: Metadata = { title: "AI workflows", alternates: { canonical: "/workflows" } };

export default async function Workflows() {
  return (
    <>
      <PageTitle title="Workflows">Chains of tools that get one job done.</PageTitle>
      <div className="grid gap-4 md:grid-cols-3">{(await getWorkflows()).map((w) => <WorkflowCard key={w.slug} workflow={w} />)}</div>
    </>
  );
}
