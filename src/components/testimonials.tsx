"use client";
import Link from "next/link";
import { Card, Empty } from "./ui";
import { useList } from "@/hooks/use-data";

// Only real quotes, added by an admin to the "testimonials" collection
// with the person's permission. Nothing is invented.
export function Testimonials() {
  const { rows } = useList<{ id: string; quote: string; name: string }>("testimonials");
  if (!rows.length)
    return <Empty>Member stories will appear here. <Link href="/submit?kind=report" className="text-link underline">Send us your feedback</Link>.</Empty>;
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {rows.map((t) => (
        <Card key={t.id}><blockquote>{t.quote}</blockquote><p className="mt-3 text-sm text-muted">{t.name}</p></Card>
      ))}
    </div>
  );
}
