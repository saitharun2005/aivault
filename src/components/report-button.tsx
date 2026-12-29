"use client";
import { Flag } from "lucide-react";
import { useState } from "react";
import { Button, Card } from "./ui";

export function ReportButton({ slug, name }: { slug: string; name: string }) {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<"idle" | "busy" | "done" | "failed">("idle");

  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    setState("busy");
    try {
      const r = await fetch("/api/report", { method: "POST", body: JSON.stringify({ slug, reason: d.get("reason"), note: d.get("note") }) });
      setState(r.ok ? "done" : "failed");
    } catch {
      setState("failed");
    }
  }

  return (
    <>
      <Button variant="ghost" aria-expanded={open} onClick={() => setOpen(!open)}><Flag className="size-4" aria-hidden /> Report a problem</Button>
      {open && (
        <Card className="basis-full">
          {state === "done" ? <p role="status">Report sent. Thank you for helping keep {name} correct.</p> : (
            <form onSubmit={send} className="grid max-w-md gap-3">
              <fieldset className="grid gap-2 text-sm">
                <legend className="mb-1 font-semibold">What is wrong with {name}?</legend>
                {[["link", "Link is broken"], ["price", "Price or free plan is wrong"], ["closed", "Tool has shut down"], ["other", "Something else"]].map(([v, l], i) => (
                  <label key={v} className="flex items-center gap-2"><input type="radio" name="reason" value={v} defaultChecked={i === 0} className="size-4 accent-primary" />{l}</label>
                ))}
              </fieldset>
              <label className="text-sm">Details (optional)<textarea name="note" maxLength={300} rows={2} className="field mt-1" /></label>
              <Button type="submit" disabled={state === "busy"} className="justify-self-start">Send report</Button>
              {state === "failed" && <p role="alert" className="text-sm">The report did not send. Try again in a minute.</p>}
            </form>
          )}
        </Card>
      )}
    </>
  );
}
