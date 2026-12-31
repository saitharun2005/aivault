// AI headlines from publishers' public RSS feeds. Only the headline, source, date and link are shown.
// The result is kept for 30 minutes, so the news updates by itself with no work from you.
import { unstable_cache } from "next/cache";
import { savedNews } from "@/data/news-saved";

export interface Headline { title: string; url: string; source: string; time: number }

const feeds = [
  ["TechCrunch", "https://techcrunch.com/category/artificial-intelligence/feed/"],
  ["The Verge", "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml"],
  ["OpenAI", "https://openai.com/news/rss.xml"],
  ["Google DeepMind", "https://deepmind.google/blog/rss.xml"],
  ["MIT Technology Review", "https://www.technologyreview.com/topic/artificial-intelligence/feed"],
] as const;

const named: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
const decode = (s: string) =>
  s.replace(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/, "$1")
    .replace(/&#(x?)([0-9a-f]+);/gi, (_, x, n) => String.fromCodePoint(parseInt(n, x ? 16 : 10)))
    .replace(/&([a-z]+);/gi, (m, n) => named[n] ?? m)
    .trim();

export function parseFeed(xml: string, source: string): Headline[] {
  return (xml.match(/<(item|entry)[\s>][\s\S]*?<\/\1>/g) ?? []).slice(0, 20).flatMap((item) => {
    const tag = (name: string) => item.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`))?.[1] ?? "";
    const title = decode(tag("title"));
    const url = decode(tag("link")) || decode(item.match(/<link[^>]*href="([^"]+)"/)?.[1] ?? "");
    const time = Date.parse(decode(tag("pubDate") || tag("published") || tag("updated")));
    return title && url.startsWith("https://") && time ? [{ title, url, source, time }] : [];
  });
}

const load = unstable_cache(
  async () => {
    const results = await Promise.allSettled(feeds.map(async ([source, url]) => {
      const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(6000), headers: { "user-agent": "AIVault news reader" } });
      if (!response.ok) throw new Error(`${source}: ${response.status}`);
      return parseFeed(await response.text(), source);
    }));
    const weekAgo = Date.now() - 8 * 86400000;
    const all = results.flatMap((r) => (r.status === "fulfilled" ? r.value : [])).filter((h) => h.time > weekAgo).sort((a, b) => b.time - a.time);
    // Throwing means an empty result is not remembered for 30 minutes.
    if (!all.length) throw new Error("No news feeds answered");
    return all.slice(0, 60);
  },
  ["ai-news"],
  { revalidate: 1800 },
);

export const getAiNews = () => load().catch(() => savedNews);
