"use client";
// "Appearance" and "Pages" screens of the admin panel.
import { useState } from "react";
import { useToast } from "./providers";
import { Button, Card } from "./ui";
import { publishChange } from "@/lib/publish";
import { save } from "@/lib/store";
import { contrastWithWhite, CORNERS, FONTS, PAGE_KEYS, PALETTES, TEXT_SIZES, themeCss, type Settings } from "@/lib/settings";

// `busy` disables the button; `status` stays on screen until the next save.
function useSaveSettings(refresh: () => Promise<string>) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  async function saveSettings(data: Partial<Settings>) {
    setBusy(true);
    setStatus(null);
    const result = await publishChange(() => save("settings", "site", data), refresh);
    setStatus(result);
    setBusy(false);
    toast(result.ok ? "Saved" : "Not saved");
  }
  return { saveSettings, busy, status };
}

function Status({ status }: { status: { ok: boolean; message: string } | null }) {
  return <p role="status" className={`text-sm ${status?.ok === false ? "text-error" : "text-muted"}`}>{status?.message}</p>;
}

export function AppearanceForm({ settings, onSaved }: { settings: Settings; onSaved: () => Promise<string> }) {
  const [look, setLook] = useState(settings.appearance);
  const { saveSettings, busy, status } = useSaveSettings(onSaved);
  const set = (key: keyof Settings["appearance"], value: string) => setLook((old) => ({ ...old, [key]: value }));

  const select = (key: "font" | "textSize" | "corners" | "background", label: string, options: [string, string][]) => (
    <label className="text-sm">{label}
      <select className="field mt-1" value={look[key]} onChange={(e) => set(key, e.target.value)}>
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </label>
  );
  const names = (o: object) => Object.keys(o).map((k) => [k, k[0].toUpperCase() + k.slice(1)] as [string, string]);

  return (
    <Card className="max-w-2xl space-y-4">
      {/* Live preview: the chosen look is applied while you pick. */}
      <style>{themeCss(look)}</style>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Colour sets">
        {PALETTES.map((p) => (
          <Button key={p.name} variant="outline" size="sm" aria-pressed={look.primary === p.primary} onClick={() => setLook({ ...look, primary: p.primary, accent: p.accent })}>
            <span className="size-3 rounded-full" style={{ background: p.primary }} /> {p.name}
          </Button>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm">Main colour (buttons, links)<input type="color" className="field mt-1 h-11" value={look.primary} onChange={(e) => set("primary", e.target.value)} /></label>
        <label className="text-sm">Second colour (glows)<input type="color" className="field mt-1 h-11" value={look.accent} onChange={(e) => set("accent", e.target.value)} /></label>
        {select("font", "Fonts", Object.entries(FONTS).map(([k, f]) => [k, f.label]))}
        {select("textSize", "Text size", names(TEXT_SIZES))}
        {select("corners", "Corner style", names(CORNERS))}
        {select("background", "Background", [["glow", "Soft glow"], ["plain", "Plain"]])}
      </div>
      {contrastWithWhite(look.primary) < 4.5 && <p role="alert" className="text-sm text-warning">This main colour is light, so white button text will be hard to read. Pick a darker one.</p>}
      <Button disabled={busy} onClick={() => saveSettings({ appearance: look })}>{busy ? "Publishing..." : "Publish look"}</Button>
      <Status status={status} />
    </Card>
  );
}

const footerFields: [keyof Settings["footer"], string][] = [
  ["heading", "Footer heading"], ["message", "Footer message"], ["tagline", "Line under the logo"],
  ["email", "Contact email (public, leave empty to hide)"], ["github", "GitHub link"],
  ["instagram", "Instagram link"], ["youtube", "YouTube link"], ["linkedin", "LinkedIn link"],
];

const homeFields: [keyof Settings["home"], string][] = [
  ["headline", "Headline"], ["subtitle", "Text under the headline"], ["popular", "Popular searches (comma separated)"],
  ["featured", "Featured tools (short names, comma separated)"], ["discoveryTitle", "Daily card title"],
  ["newsletterTitle", "Newsletter title"], ["newsletterText", "Newsletter text"],
];

export function PagesForm({ settings, onSaved }: { settings: Settings; onSaved: () => Promise<string> }) {
  const { saveSettings, busy, status } = useSaveSettings(onSaved);
  return (
    <form
      className="grid max-w-2xl gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        const d = new FormData(e.currentTarget);
        const text = (k: string) => String(d.get(k) ?? "").trim();
        saveSettings({
          home: Object.fromEntries(homeFields.map(([k]) => [k, text(k)])) as Settings["home"],
          footer: Object.fromEntries(footerFields.map(([k]) => [k, text(k)])) as Settings["footer"],
          legal: { updated: text("legal-updated"), privacy: text("legal-privacy"), terms: text("legal-terms") },
          pages: Object.fromEntries(PAGE_KEYS.map((k) => [k, { title: text(`${k}-title`), intro: text(`${k}-intro`) }])) as Settings["pages"],
        });
      }}
    >
      <Card className="grid gap-3">
        <h2 className="text-lg font-semibold">Home page</h2>
        {homeFields.map(([key, label]) => (
          <label key={key} className="text-sm">{label}<textarea name={key} required rows={key === "subtitle" ? 3 : 1} defaultValue={settings.home[key]} className="field mt-1" /></label>
        ))}
      </Card>
      <Card className="grid gap-3">
        <h2 className="text-lg font-semibold">Footer</h2>
        {footerFields.map(([key, label]) => (
          <label key={key} className="text-sm">{label}<input name={key} defaultValue={settings.footer[key]} className="field mt-1" /></label>
        ))}
      </Card>
      <Card className="grid gap-3">
        <h2 className="text-lg font-semibold">Privacy and Terms text</h2>
        <p className="text-xs text-muted">Start a line with ## for a heading or - for a bullet. {"{contact}"} shows your contact email. Change the date when you change the text.</p>
        <label className="text-sm">Last updated<input name="legal-updated" required defaultValue={settings.legal.updated} className="field mt-1" /></label>
        <label className="text-sm">Privacy Policy<textarea name="legal-privacy" required rows={14} defaultValue={settings.legal.privacy} className="field mt-1" /></label>
        <label className="text-sm">Terms of Use<textarea name="legal-terms" required rows={14} defaultValue={settings.legal.terms} className="field mt-1" /></label>
      </Card>
      {PAGE_KEYS.map((key) => (
        <Card key={key} className="grid gap-3">
          <h2 className="text-lg font-semibold capitalize">{key} page</h2>
          <label className="text-sm">Title<input name={`${key}-title`} required defaultValue={settings.pages[key].title} className="field mt-1" /></label>
          <label className="text-sm">Introduction<textarea name={`${key}-intro`} rows={2} defaultValue={settings.pages[key].intro} className="field mt-1" /></label>
        </Card>
      ))}
      {/* A solid bar, so the button never sits on top of the text behind it. */}
      <div className="sticky bottom-20 z-10 flex flex-wrap items-center gap-3 rounded-card border border-line bg-solid p-3 shadow-lg md:bottom-4">
        <Button type="submit" disabled={busy}>{busy ? "Publishing..." : "Publish page text"}</Button>
        <Status status={status} />
      </div>
    </form>
  );
}
