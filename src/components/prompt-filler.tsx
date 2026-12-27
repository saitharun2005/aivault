"use client";
// Turns every [BLANK] in a prompt into an input, then copies the finished prompt.
import { useState } from "react";
import { CopyButton } from "./actions";
import { Card } from "./ui";

const BLANK = /(\[[^\]\n]{2,40}\])/g;

export function PromptFiller({ prompt }: { prompt: string }) {
  const [values, setValues] = useState<Record<string, string>>({});
  const parts = prompt.split(BLANK); // odd positions are the blanks
  const blanks = [...new Set(parts.filter((_, i) => i % 2))];
  const filled = parts.map((p, i) => (i % 2 && values[p]?.trim() ? values[p] : p)).join("");

  return (
    <>
      {blanks.length > 0 && (
        <Card className="mb-4 grid gap-3 sm:grid-cols-2">
          <h2 className="text-lg font-semibold sm:col-span-2">Fill in the blanks</h2>
          {blanks.map((b) => (
            <label key={b} className="text-sm">{b.slice(1, -1)}
              <textarea rows={2} className="field mt-1" value={values[b] ?? ""} onChange={(e) => setValues({ ...values, [b]: e.target.value })} />
            </label>
          ))}
        </Card>
      )}
      <Card><pre className="font-sans whitespace-pre-wrap break-words">{filled}</pre></Card>
      <div className="mt-4"><CopyButton text={filled} /></div>
    </>
  );
}
