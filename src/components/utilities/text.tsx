"use client";
import { useEffect, useState } from "react";
import { textTools } from "@/lib/text-tools";
import { takeFile } from "@/lib/handoff";
import { Area, Field, Result, Stat } from "./parts";
import { Button } from "../ui";
import { CopyButton } from "../actions";

// Starts with the text of a file dropped on the home page, if there is one.
function useText() {
  const [text, setText] = useState("");
  useEffect(() => { takeFile()?.text().then(setText); }, []);
  return [text, setText] as const;
}

export function TextTool({ option }: { option: string }) {
  const [input, setInput] = useText();
  let output = "", error = "";
  if (input) {
    try { output = textTools[option](input); }
    catch (e) { error = e instanceof Error ? e.message : "That input could not be read."; }
  }
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Area label="Your text" value={input} onChange={setInput} />
      <div>
        <Result text={output} />
        {error && <p role="alert" className="mt-2 text-sm text-error">{error}</p>}
      </div>
    </div>
  );
}

export function Counter() {
  const [t, setT] = useText();
  const words = t.match(/[\p{L}\p{M}\p{N}'’-]+/gu)?.length ?? 0;
  const sentences = t.split(/[.!?।]+/).filter((s) => s.trim()).length;
  return (
    <div className="space-y-4">
      <Area label="Your text" value={t} onChange={setT} />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        <Stat n={words} label="Words" />
        <Stat n={[...t].length} label="Characters" />
        <Stat n={sentences} label="Sentences" />
        <Stat n={t ? t.split(/\n+/).filter((p) => p.trim()).length : 0} label="Paragraphs" />
        <Stat n={`${Math.ceil(words / 200)} min`} label="To read" />
        <Stat n={`${Math.round((words / 140) * 60)} sec`} label="To speak aloud" />
      </div>
    </div>
  );
}

export function Diff() {
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const left = a.split("\n"), right = b.split("\n");
  const small = left.length * right.length <= 1_000_000;
  const out: [string, string][] = [];
  if ((a || b) && small) {
    // Longest common subsequence of lines.
    const m = Array.from({ length: left.length + 1 }, () => new Array<number>(right.length + 1).fill(0));
    for (let i = left.length - 1; i >= 0; i--) for (let j = right.length - 1; j >= 0; j--) m[i][j] = left[i] === right[j] ? m[i + 1][j + 1] + 1 : Math.max(m[i + 1][j], m[i][j + 1]);
    let i = 0, j = 0;
    while (i < left.length || j < right.length) {
      if (i < left.length && j < right.length && left[i] === right[j]) { out.push([" ", left[i]]); i++; j++; }
      else if (j < right.length && (i === left.length || m[i][j + 1] >= m[i + 1][j])) out.push(["+", right[j++]]);
      else out.push(["-", left[i++]]);
    }
  }
  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2"><Area label="Original" value={a} onChange={setA} /><Area label="Changed" value={b} onChange={setB} /></div>
      {!small && <p className="text-sm text-error">That is too long to compare here. Try a smaller part.</p>}
      {out.length > 0 && (
        <pre className="overflow-x-auto rounded-card border border-line bg-solid p-4 text-sm" aria-label="Differences">
          {out.map(([mark, line], i) => <div key={i} className={mark === "+" ? "bg-success/15" : mark === "-" ? "bg-error/15" : ""}>{mark} {line}</div>)}
        </pre>
      )}
    </div>
  );
}

export function Regex() {
  const [pattern, setPattern] = useState("");
  const [flags, setFlags] = useState("g");
  const [text, setText] = useState("");
  const [result, setResult] = useState("");
  // Runs on a button press, so a slow pattern cannot freeze typing.
  function run() {
    try {
      const re = new RegExp(pattern, flags.includes("g") ? flags : flags + "g");
      const hits = [...text.matchAll(re)].slice(0, 500);
      setResult(hits.length ? hits.map((h, i) => `${i + 1}. "${h[0]}" at ${h.index}`).join("\n") : "No matches.");
    } catch (e) { setResult(e instanceof Error ? e.message : "Invalid pattern."); }
  }
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-[1fr_6rem] gap-3">
        <Field label="Pattern"><input className="field font-mono" value={pattern} onChange={(e) => setPattern(e.target.value)} /></Field>
        <Field label="Flags"><input className="field font-mono" value={flags} onChange={(e) => setFlags(e.target.value)} /></Field>
      </div>
      <Area label="Test text" value={text} onChange={setText} rows={6} />
      <Button onClick={run}>Find matches</Button>
      {result && <Result text={result} label="Matches" />}
    </div>
  );
}

export function Tokens() {
  const [t, setT] = useText();
  // A common rule of thumb for English: about four characters per token.
  const latin = (t.match(/[\x00-\x7f]/g) ?? []).length;
  const tokens = Math.ceil(latin / 4 + ([...t].length - latin));
  return (
    <div className="space-y-4">
      <Area label="Your prompt" value={t} onChange={setT} />
      <div className="grid grid-cols-2 gap-3"><Stat n={`about ${tokens}`} label="Tokens" /><Stat n={[...t].length} label="Characters" /></div>
      <p className="text-sm text-muted">This is an estimate. Each AI model splits text differently.</p>
    </div>
  );
}

export function PromptBuilder() {
  const fields = [["role", "Who should the AI be?", "a patient maths tutor"], ["task", "What do you want?", "explain integration by parts"], ["context", "What should it know?", "I am a first-year student with an exam on Friday"], ["format", "What should the answer look like?", "five short steps and one example"]] as const;
  const [v, setV] = useState<Record<string, string>>({});
  const text = [v.role && `Act as ${v.role}.`, v.task && `Task: ${v.task}`, v.context && `Context: ${v.context}`, v.format && `Answer format: ${v.format}`, v.task && "If something is unclear, ask me before answering."].filter(Boolean).join("\n");
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="space-y-3">{fields.map(([k, label, eg]) => <Field key={k} label={label}><textarea className="field" rows={2} placeholder={eg} value={v[k] ?? ""} onChange={(e) => setV({ ...v, [k]: e.target.value })} /></Field>)}</div>
      <div><Result text={text} label="Your prompt" /></div>
    </div>
  );
}

const stamp = (ms: number) => {
  const t = Math.max(0, ms), p = (n: number, l = 2) => String(Math.floor(n)).padStart(l, "0");
  return `${p(t / 3600000)}:${p((t / 60000) % 60)}:${p((t / 1000) % 60)},${p(t % 1000, 3)}`;
};
export function Srt() {
  const [t, setT] = useText();
  const [shift, setShift] = useState(1);
  const out = t.replace(/(\d{1,2}):(\d\d):(\d\d)[,.](\d{3})/g, (_, h, m, s, ms) => stamp(+h * 3600000 + +m * 60000 + +s * 1000 + +ms + shift * 1000));
  return (
    <div className="space-y-4">
      <Field label="Shift in seconds (negative moves earlier)"><input type="number" step="0.1" className="field" value={shift} onChange={(e) => setShift(Number(e.target.value))} /></Field>
      <div className="grid gap-4 lg:grid-cols-2"><Area label="Your SRT file" value={t} onChange={setT} /><div><Area label="Shifted" value={t ? out : ""} readOnly />{t && <div className="mt-2"><CopyButton text={out} /></div>}</div></div>
    </div>
  );
}
