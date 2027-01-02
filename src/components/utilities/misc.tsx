"use client";
import { useEffect, useState } from "react";
import { CopyButton } from "../actions";
import { Button } from "../ui";
import { Area, Field, Result, Stat, save } from "./parts";

const num = (v?: string) => (v?.trim() ? Number(v) : NaN);

export function Uuid() {
  const make = () => Array.from({ length: 5 }, () => crypto.randomUUID()).join("\n");
  const [ids, setIds] = useState("");
  useEffect(() => setIds(make()), []);
  return <div className="space-y-3"><Result text={ids} label="Five new IDs" /><Button variant="outline" onClick={() => setIds(make())}>New set</Button></div>;
}

export function Hash() {
  const [t, setT] = useState("");
  const [out, setOut] = useState("");
  useEffect(() => {
    let stale = false;
    if (!t) { setOut(""); return; }
    Promise.all(["SHA-1", "SHA-256", "SHA-512"].map(async (a) => `${a}: ${[...new Uint8Array(await crypto.subtle.digest(a, new TextEncoder().encode(t)))].map((b) => b.toString(16).padStart(2, "0")).join("")}`))
      .then((r) => { if (!stale) setOut(r.join("\n\n")); });
    return () => { stale = true; };
  }, [t]);
  return <div className="grid gap-4 lg:grid-cols-2"><Area label="Your text" value={t} onChange={setT} /><div><Result text={out} label="Hashes" /></div></div>;
}

export function Time() {
  const [unix, setUnix] = useState("");
  const [date, setDate] = useState("");
  useEffect(() => setUnix(String(Math.floor(Date.now() / 1000))), []);
  const n = num(unix);
  const d = Number.isFinite(n) ? new Date(n > 1e11 ? n : n * 1000) : null;
  const picked = date ? Math.floor(new Date(date).getTime() / 1000) : null;
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="space-y-3"><Field label="Unix timestamp"><input className="field" value={unix} onChange={(e) => setUnix(e.target.value)} /></Field>
        {d && !Number.isNaN(d.getTime()) && <><Stat n={d.toLocaleString()} label="Your local time" /><Stat n={d.toISOString()} label="UTC" /></>}</div>
      <div className="space-y-3"><Field label="Date and time"><input type="datetime-local" className="field" value={date} onChange={(e) => setDate(e.target.value)} /></Field>
        {picked !== null && <><Stat n={picked} label="Unix seconds" /><CopyButton text={String(picked)} /></>}</div>
    </div>
  );
}

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const toHex = (c: number[]) => "#" + c.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
const hsl = (hex: string) => {
  const [r, g, b] = rgb(hex).map((v) => v / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
  const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
  const h = !d ? 0 : max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return `hsl(${Math.round(h * 60)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%)`;
};
const Colour = ({ label, value, set }: { label: string; value: string; set: (v: string) => void }) => (
  <Field label={label}><input type="color" className="h-12 w-full cursor-pointer rounded-xl border border-line bg-solid" value={value} onChange={(e) => set(e.target.value)} /></Field>
);
const Code = ({ text }: { text: string }) => (
  <div className="flex flex-wrap items-center gap-2 rounded-card border border-line bg-solid p-3"><code className="min-w-0 flex-1 break-all text-sm">{text}</code><CopyButton text={text} /></div>
);

export function ColorPick() {
  const [c, setC] = useState("#2563eb");
  return <div className="space-y-3"><Colour label="Colour" value={c} set={setC} /><Code text={c} /><Code text={`rgb(${rgb(c).join(", ")})`} /><Code text={hsl(c)} /></div>;
}
export function Gradient() {
  const [a, setA] = useState("#2563eb");
  const [b, setB] = useState("#f97316");
  const [angle, setAngle] = useState(135);
  const css = `linear-gradient(${angle}deg, ${a}, ${b})`;
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3"><Colour label="From" value={a} set={setA} /><Colour label="To" value={b} set={setB} /></div>
      <Field label={`Angle ${angle} degrees`}><input type="range" min={0} max={360} className="w-full" value={angle} onChange={(e) => setAngle(Number(e.target.value))} /></Field>
      <div className="h-48 rounded-card border border-line" style={{ background: css }} />
      <Code text={`background: ${css};`} />
    </div>
  );
}
export function Palette() {
  const [c, setC] = useState("#2563eb");
  const mix = (to: number, t: number) => toHex(rgb(c).map((v) => v + (to - v) * t));
  const shades = [mix(255, 0.7), mix(255, 0.4), c, mix(0, 0.3), mix(0, 0.6)];
  return (
    <div className="space-y-3">
      <Colour label="Base colour" value={c} set={setC} />
      <div className="grid grid-cols-5 overflow-hidden rounded-card">{shades.map((s, i) => <div key={i} className="h-28" style={{ background: s }} />)}</div>
      <Code text={shades.join(", ")} />
    </div>
  );
}
const lum = (hex: string) => {
  const [r, g, b] = rgb(hex).map((v) => { const x = v / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export function Contrast() {
  const [fg, setFg] = useState("#1f2937");
  const [bg, setBg] = useState("#fbf7f0");
  const [hi, lo] = [lum(fg), lum(bg)].sort((x, y) => y - x);
  const ratio = (hi + 0.05) / (lo + 0.05);
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3"><Colour label="Text" value={fg} set={setFg} /><Colour label="Background" value={bg} set={setBg} /></div>
      <div className="rounded-card border border-line p-8 text-xl" style={{ color: fg, background: bg }}>The quick brown fox jumps over the lazy dog.</div>
      <div className="grid grid-cols-3 gap-3"><Stat n={`${ratio.toFixed(2)}:1`} label="Contrast" /><Stat n={ratio >= 4.5 ? "Pass" : "Fail"} label="Normal text (AA)" /><Stat n={ratio >= 3 ? "Pass" : "Fail"} label="Large text (AA)" /></div>
    </div>
  );
}

const calcs: Record<string, { fields: [string, string, string][]; run: (v: Record<string, string>) => [string | number, string][] }> = {
  cgpa: { fields: [["cgpa", "CGPA", "number"], ["m", "Multiplier (ask your college; 9.5 is common)", "number"]], run: (v) => { const p = num(v.cgpa) * num(v.m || "9.5"); return p >= 0 ? [[`${p.toFixed(2)}%`, "Percentage"]] : []; } },
  percent: { fields: [["got", "Marks scored", "number"], ["total", "Total marks", "number"]], run: (v) => { const p = (num(v.got) / num(v.total)) * 100; return Number.isFinite(p) ? [[`${p.toFixed(2)}%`, "Percentage"]] : []; } },
  attendance: { fields: [["a", "Classes attended", "number"], ["t", "Classes held", "number"], ["r", "Required percentage (default 75)", "number"]], run: (v) => {
    const a = num(v.a), t = num(v.t), r = num(v.r || "75") / 100;
    if (!(t > 0 && a >= 0 && a <= t && r > 0 && r < 1)) return [];
    const now: [string, string] = [`${((a / t) * 100).toFixed(1)}%`, "Attendance now"];
    return a / t >= r ? [now, [Math.floor(a / r - t + 1e-9), "Classes you can miss"]] : [now, [Math.ceil((r * t - a) / (1 - r) - 1e-9), "Classes to attend in a row"]];
  } },
  emi: { fields: [["p", "Loan amount", "number"], ["r", "Yearly interest %", "number"], ["n", "Months", "number"]], run: (v) => {
    const p = num(v.p), r = num(v.r) / 1200, n = num(v.n);
    if (!(p > 0 && r >= 0 && n > 0)) return [];
    const e = r ? (p * r * (1 + r) ** n) / ((1 + r) ** n - 1) : p / n;
    const f = (x: number) => Math.round(x).toLocaleString("en-IN");
    return [[f(e), "Monthly EMI"], [f(e * n), "Total paid"], [f(e * n - p), "Interest"]];
  } },
  age: { fields: [["d", "Date of birth", "date"]], run: (v) => {
    if (!v.d) return [];
    const [y, m, d] = v.d.split("-").map(Number), now = new Date();
    let years = now.getFullYear() - y, months = now.getMonth() + 1 - m, days = now.getDate() - d;
    if (days < 0) { months--; days += new Date(now.getFullYear(), now.getMonth(), 0).getDate(); }
    if (months < 0) { years--; months += 12; }
    return years >= 0 ? [[years, "Years"], [months, "Months"], [Math.max(0, days), "Days"]] : [];
  } },
};
export function Calc({ option }: { option: string }) {
  const calc = calcs[option];
  const [v, setV] = useState<Record<string, string>>({});
  const out = calc.run(v);
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">{calc.fields.map(([k, label, type]) => <Field key={k} label={label}><input type={type} inputMode={type === "number" ? "decimal" : undefined} className="field" value={v[k] ?? ""} onChange={(e) => setV({ ...v, [k]: e.target.value })} /></Field>)}</div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3" role="status">{out.map(([n, label]) => <Stat key={label} n={n} label={label} />)}</div>
    </div>
  );
}

// Each unit as a multiple of the first one in its group.
const units: Record<string, Record<string, number>> = {
  Length: { metre: 1, kilometre: 1000, centimetre: 0.01, mile: 1609.344, foot: 0.3048, inch: 0.0254 },
  Weight: { kilogram: 1, gram: 0.001, pound: 0.45359237, ounce: 0.028349523125 },
  Temperature: { Celsius: 1, Fahrenheit: 1, Kelvin: 1 },
};
export function Units() {
  const [group, setGroup] = useState("Length");
  const names = Object.keys(units[group]);
  const [from, setFrom] = useState("metre");
  const [to, setTo] = useState("foot");
  const [v, setV] = useState("1");
  const toC = (x: number) => (from === "Fahrenheit" ? ((x - 32) * 5) / 9 : from === "Kelvin" ? x - 273.15 : x);
  const fromC = (c: number) => (to === "Fahrenheit" ? (c * 9) / 5 + 32 : to === "Kelvin" ? c + 273.15 : c);
  const out = group === "Temperature" ? fromC(toC(num(v))) : (num(v) * units[group][from]) / units[group][to];
  const pick = (value: string, set: (s: string) => void) => <select className="field" value={value} onChange={(e) => set(e.target.value)}>{names.map((n) => <option key={n}>{n}</option>)}</select>;
  return (
    <div className="space-y-4">
      <Field label="Measure"><select className="field" value={group} onChange={(e) => { const g = e.target.value, n = Object.keys(units[g]); setGroup(g); setFrom(n[0]); setTo(n[1]); }}>{Object.keys(units).map((g) => <option key={g}>{g}</option>)}</select></Field>
      <div className="grid gap-3 sm:grid-cols-3"><Field label="Value"><input type="number" className="field" value={v} onChange={(e) => setV(e.target.value)} /></Field><Field label="From">{pick(from, setFrom)}</Field><Field label="To">{pick(to, setTo)}</Field></div>
      {Number.isFinite(out) && <Stat n={Number(out.toPrecision(8))} label={to} />}
    </div>
  );
}

export function Password() {
  const [length, setLength] = useState(16);
  const [symbols, setSymbols] = useState(true);
  const [value, setValue] = useState("");
  const [round, setRound] = useState(0);
  useEffect(() => {
    const set = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789" + (symbols ? "!@#$%^&*-_=+?" : "");
    // Throw away values that would favour some characters.
    const limit = 256 - (256 % set.length);
    let out = "";
    while (out.length < length) for (const b of crypto.getRandomValues(new Uint8Array(length))) if (b < limit && out.length < length) out += set[b % set.length];
    setValue(out);
  }, [length, symbols, round]);
  return (
    <div className="space-y-4">
      <Code text={value} />
      <Field label={`Length ${length}`}><input type="range" min={8} max={48} className="w-full" value={length} onChange={(e) => setLength(Number(e.target.value))} /></Field>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={symbols} onChange={(e) => setSymbols(e.target.checked)} /> Include symbols</label>
      <Button variant="outline" onClick={() => setRound(round + 1)}>New password</Button>
    </div>
  );
}

export function Qr() {
  const [text, setText] = useState("");
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    let stale = false;
    setError("");
    if (!text) { setUrl(""); return; }
    import("qrcode").then((q) => q.toDataURL(text, { width: 768, margin: 2 }))
      .then((u) => { if (!stale) setUrl(u); }).catch(() => { if (!stale) { setUrl(""); setError("That is too long for a QR code."); } });
    return () => { stale = true; };
  }, [text]);
  return (
    <div className="space-y-4">
      <Area label="Link or text" value={text} onChange={setText} rows={3} />
      {error && <p className="text-sm text-error">{error}</p>}
      {url && <>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={url} alt="QR code" className="size-64 rounded-card border border-line bg-white" />
        <Button onClick={async () => save(await (await fetch(url)).blob(), "qr-code.png")}>Download PNG</Button>
      </>}
    </div>
  );
}
