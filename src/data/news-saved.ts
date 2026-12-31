// Shown only when the live news feeds cannot be reached. Checked on 31 Dec 2026.
import type { Headline } from "@/lib/news";

const tc = (date: string, path: string, title: string): Headline => ({
  title, source: "TechCrunch", time: Date.parse(`${date}T12:00:00Z`), url: `https://techcrunch.com/${date.replace(/-/g, "/")}/${path}/`,
});

export const savedNews: Headline[] = [
  tc("2026-12-30", "how-to-turn-off-ai-in-your-google-docs", "How to get the AI pop-ups in your Google Docs to go away"),
  tc("2026-12-29", "ai-will-get-cheaper-to-use-and-pricier-to-build-in-2027", "AI will get cheaper to use, and pricier to build, in 2027"),
  tc("2026-12-29", "nvidias-ai-empire-a-look-at-its-top-startup-investments", "Nvidia's biggest startup bets since 2023, from AI labs to robots"),
  tc("2026-12-29", "xpeng-ceo-says-humanoid-robots-could-become-more-profitable-than-its-cars", "XPeng CEO says humanoid robots could become more profitable than its cars"),
  tc("2026-12-28", "ais-gift-to-workers-in-2027-could-be-more-security-holes-to-patch", "AI's gift to workers in 2027 could be more security holes to patch"),
  tc("2026-12-27", "google-says-its-adding-guardrails-to-prevent-gemini-from-weakening-cryptography", "Google says it's adding guardrails to prevent Gemini from weakening cryptography"),
];
