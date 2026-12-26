import type { Metadata } from "next";
import { Card, PageTitle } from "@/components/ui";

export const metadata: Metadata = { title: "Developer API", alternates: { canonical: "/developers" } };
const endpoints = [
  ["GET /api/v1/tools", "Search tools. Query: q, category, pricing, platform, free, open, api, nologin, page."],
  ["GET /api/v1/tools/{slug}", "One tool."],
  ["GET /api/v1/prompts", "All prompts."],
];
export default function Developers() {
  return (
    <>
      <PageTitle title="Developer API">Read-only JSON. No key needed.</PageTitle>
      <div className="space-y-3">{endpoints.map(([path, text]) => <Card key={path}><code className="font-semibold">{path}</code><p className="mt-1 text-muted">{text}</p></Card>)}</div>
    </>
  );
}
