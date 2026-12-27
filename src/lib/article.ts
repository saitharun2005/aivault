// Turns the admin's plain lines into blog blocks. The rules:
//   ## Heading            a section
//   1. Tool name: text    a numbered entry (shows the tool's card if AIVault lists it)
//   - text                a bullet
//   Tip: text             a highlighted box
//   Q: question  /  A: answer     an FAQ
//   [words](https://link) a link
//   anything else         a paragraph
import type { Tool } from "./types";

export type Block =
  | { type: "heading"; text: string; id: string }
  | { type: "entry"; number: string; title: string; text: string; id: string; tool?: Tool }
  | { type: "list"; items: string[] }
  | { type: "tip"; text: string }
  | { type: "text"; text: string };

export function parseArticle(lines: string[], tools: Tool[]) {
  const blocks: Block[] = [];
  const faqs: { q: string; a: string }[] = [];
  // Longest names first, so "GitHub Copilot" wins over a shorter match.
  const byName = [...tools].sort((a, b) => b.name.length - a.name.length);

  lines.forEach((line, i) => {
    const id = `part-${i}`;
    const entry = line.match(/^(\d{1,2})\.\s+([^:]{2,80}):\s*(.*)$/);
    const last = blocks[blocks.length - 1];
    if (line.startsWith("## ")) blocks.push({ type: "heading", text: line.slice(3), id });
    else if (entry) {
      const [, number, title, text] = entry;
      const tool = byName.find((t) => title.toLowerCase().startsWith(t.name.toLowerCase()));
      blocks.push({ type: "entry", number, title, text, id, tool });
    } else if (line.startsWith("- ")) {
      if (last?.type === "list") last.items.push(line.slice(2));
      else blocks.push({ type: "list", items: [line.slice(2)] });
    } else if (line.startsWith("Q: ")) faqs.push({ q: line.slice(3), a: "" });
    else if (line.startsWith("A: ") && faqs.length) faqs[faqs.length - 1].a = line.slice(3);
    else if (line.startsWith("Tip: ")) blocks.push({ type: "tip", text: line.slice(5) });
    else blocks.push({ type: "text", text: line });
  });
  return { blocks, faqs };
}

export const readingMinutes = (lines: string[]) => Math.max(1, Math.round(lines.join(" ").split(/\s+/).length / 200));

export const niceDate = (date: string) => {
  const d = new Date(`${date}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? date : d.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
};
