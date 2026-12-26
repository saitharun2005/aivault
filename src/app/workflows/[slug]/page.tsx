import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FlowDiagram } from "@/components/flow-diagram";
import { PageTitle } from "@/components/ui";
import { getWorkflows } from "@/lib/catalog";

type Props = { params: Promise<{ slug: string }> };
const find = async (slug: string) => (await getWorkflows()).find((w) => w.slug === slug);

export async function generateStaticParams() {
  return (await getWorkflows()).map((w) => ({ slug: w.slug }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const w = await find((await params).slug);
  return w ? { title: `${w.title} workflow`, description: w.summary, alternates: { canonical: `/workflows/${w.slug}` } } : {};
}

export default async function WorkflowPage({ params }: Props) {
  const workflow = await find((await params).slug);
  if (!workflow) notFound();
  return (
    <>
      <PageTitle title={workflow.title}>{workflow.summary} Select a step to see what to do there.</PageTitle>
      <FlowDiagram steps={workflow.steps} />
    </>
  );
}
