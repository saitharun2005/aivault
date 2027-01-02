// Plain functions behind the text tools. Each takes the input and returns the output.
const lines = (s: string) => s.split(/\r?\n/);
const unique = (a: string[]) => [...new Set(a)];
const found = (s: string, re: RegExp) => unique(s.match(re) ?? []).join("\n");

// Maps A-Z, a-z and 0-9 to Unicode "styled" letters.
function styled(s: string, upper: number, lower: number, digit?: number, holes: Record<string, string> = {}) {
  return [...s].map((c) => {
    if (holes[c]) return holes[c];
    const n = c.charCodeAt(0);
    if (n >= 65 && n <= 90) return String.fromCodePoint(upper + n - 65);
    if (n >= 97 && n <= 122) return String.fromCodePoint(lower + n - 97);
    if (digit && n >= 48 && n <= 57) return String.fromCodePoint(digit + n - 48);
    return c;
  }).join("");
}
const toB64 = (s: string) => btoa(String.fromCharCode(...new TextEncoder().encode(s)));
const fromB64 = (s: string) => new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)));

export const textTools: Record<string, (s: string) => string> = {
  clean: (s) => unique(lines(s).map((l) => l.replace(/\s+/g, " ").trim()).filter(Boolean)).join("\n"),
  dedupe: (s) => unique(lines(s)).join("\n"),
  sort: (s) => lines(s).sort((a, b) => a.localeCompare(b, undefined, { numeric: true })).join("\n"),
  reverse: (s) => lines(s).reverse().join("\n"),
  upper: (s) => s.toUpperCase(),
  lower: (s) => s.toLowerCase(),
  title: (s) => s.toLowerCase().replace(/(^|\s)(\p{L})/gu, (_, a, b) => a + b.toUpperCase()),
  sentence: (s) => s.toLowerCase().replace(/(^\s*|[.!?]\s+|\n\s*)(\p{L})/gu, (_, a, b) => a + b.toUpperCase()),
  slug: (s) => s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, ""),
  urls: (s) => found(s, /https?:\/\/[^\s<>"')\]]+/g),
  emails: (s) => found(s, /[\w.+-]+@[\w-]+(\.[\w-]+)+/g),
  hashtags: (s) => found(s, /#[\p{L}\p{M}\p{N}_]+/gu),
  // Instagram drops empty lines; an invisible character keeps them.
  caption: (s) => lines(s).map((l) => (l.trim() ? l.trimEnd() : "\u2800")).join("\n"),
  bold: (s) => styled(s, 0x1d5d4, 0x1d5ee, 0x1d7ec),
  italic: (s) => styled(s, 0x1d608, 0x1d622),
  cursive: (s) => styled(s, 0x1d4d0, 0x1d4ea),
  json: (s) => JSON.stringify(JSON.parse(s), null, 2),
  jsonmin: (s) => JSON.stringify(JSON.parse(s)),
  b64e: toB64,
  b64d: (s) => fromB64(s.trim()),
  urle: (s) => encodeURIComponent(s),
  urld: (s) => decodeURIComponent(s),
  jwt: (s) => {
    const [head, body] = s.trim().split(".");
    if (!body) throw new Error("A token has three parts separated by dots.");
    const read = (p: string) => JSON.parse(fromB64(p.padEnd(p.length + ((4 - (p.length % 4)) % 4), "=")));
    return JSON.stringify({ header: read(head), payload: read(body) }, null, 2);
  },
  redact: (s) => s.replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, "[email]").replace(/\+?\d(?:[ -]?\d){7,18}/g, "[number]"),
};
