"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useAuth, useToast } from "./providers";
import { Button, Card } from "./ui";
import { save } from "@/lib/store";
import { isWebUrl } from "@/lib/utils";

export function SubmitForm() {
  const params = useSearchParams();
  const { user } = useAuth();
  const toast = useToast();
  const [kind, setKind] = useState(params.get("kind") ?? "tool");
  const [error, setError] = useState("");

  if (!user) return <Card><Link href="/login" className="text-link underline">Sign in</Link> to submit.</Card>;

  return (
    <Card>
      <form className="grid gap-4" onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const d = new FormData(form);
        const url = String(d.get("url")).trim();
        if (url && !isWebUrl(url)) return setError("Enter a full link that starts with https://");
        setError("");
        try {
          await save("submissions", crypto.randomUUID(), {
            kind, url, title: String(d.get("title")).trim(), details: String(d.get("details")).trim(),
            userId: user.id, status: "pending", createdAt: Date.now(),
          });
          form.reset();
          toast("Submitted for review");
        } catch {
          setError("Submission failed. Try again.");
        }
      }}>
        <label className="text-sm">What are you sending?
          <select className="field mt-1" value={kind} onChange={(e) => setKind(e.target.value)}>
            <option value="tool">AI tool</option><option value="prompt">Prompt</option><option value="workflow">Workflow</option><option value="report">Report or feedback</option>
          </select>
        </label>
        <label className="text-sm">Title<input name="title" required maxLength={100} defaultValue={params.get("title") ?? ""} className="field mt-1" /></label>
        <label className="text-sm">Link {kind === "tool" ? "" : "(optional)"}<input name="url" type="url" required={kind === "tool"} maxLength={300} defaultValue={params.get("url") ?? ""} className="field mt-1" /></label>
        <label className="text-sm">{kind === "prompt" ? "Prompt text" : kind === "workflow" ? "Steps, one per line" : "Details"}
          <textarea name="details" required maxLength={3000} rows={6} className="field mt-1" />
        </label>
        {error && <p role="alert" className="text-sm text-error">{error}</p>}
        <Button type="submit" className="justify-self-start">Submit for review</Button>
      </form>
    </Card>
  );
}
