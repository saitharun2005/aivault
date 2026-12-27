"use client";
// Admin list of newsletter emails, with a CSV download for your email tool.
import { Button, Card, Empty } from "./ui";
import { useList } from "@/hooks/use-data";

export function Subscribers() {
  const { rows } = useList<{ id: string; email: string; createdAt: number }>("newsletter");
  if (!rows.length) return <Empty>No subscribers yet.</Empty>;

  function download() {
    // Quote each value, and stop spreadsheet apps from running it as a formula.
    const cell = (v: string) => `"${(/^[=+\-@]/.test(v) ? `'${v}` : v).replace(/"/g, '""')}"`;
    const lines = ["email,subscribed", ...rows.map((r) => `${cell(r.email)},${new Date(r.createdAt).toISOString().slice(0, 10)}`)];
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/csv" }));
    link.download = "aivault-subscribers.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  }

  return (
    <div className="max-w-2xl space-y-3">
      <Button onClick={download}>Download CSV ({rows.length})</Button>
      <Card className="p-2"><ul>{rows.map((r) => <li key={r.id} className="border-b border-line p-3 break-all last:border-0">{r.email}</li>)}</ul></Card>
    </div>
  );
}
