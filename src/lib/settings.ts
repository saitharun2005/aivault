// Everything an admin can change about the look and the page text.
// It is stored in one Firestore document: settings/site.

import { privacyText, termsText } from "@/data/legal";

export const FONTS = {
  modern: { label: "Modern (Plus Jakarta Sans + Inter)", head: "Plus Jakarta Sans Variable", body: "Inter Variable" },
  geometric: { label: "Geometric (Space Grotesk + Inter)", head: "Space Grotesk Variable", body: "Inter Variable" },
  friendly: { label: "Friendly (Outfit + DM Sans)", head: "Outfit Variable", body: "DM Sans Variable" },
  editorial: { label: "Editorial (Fraunces + Inter)", head: "Fraunces Variable", body: "Inter Variable" },
  clean: { label: "Clean (Manrope)", head: "Manrope Variable", body: "Manrope Variable" },
};

export const PALETTES = [
  { name: "AIVault blue", primary: "#2563eb", accent: "#06b6d4" },
  { name: "Indigo", primary: "#4f46e5", accent: "#8b5cf6" },
  { name: "Emerald", primary: "#047857", accent: "#14b8a6" },
  { name: "Violet", primary: "#7c3aed", accent: "#db2777" },
  { name: "Crimson", primary: "#be123c", accent: "#f59e0b" },
  { name: "Graphite", primary: "#334155", accent: "#64748b" },
];

export const TEXT_SIZES = { small: 14, normal: 15, large: 16 };
export const CORNERS = { sharp: 8, soft: 16, round: 24 };

export const PAGE_KEYS = ["tools", "categories", "prompts", "workflows", "compare", "trending", "collections", "blog", "submit", "developers", "privacy", "terms"] as const;
export type PageKey = (typeof PAGE_KEYS)[number];

export const defaults = {
  appearance: {
    font: "modern" as keyof typeof FONTS,
    textSize: "normal" as keyof typeof TEXT_SIZES,
    corners: "soft" as keyof typeof CORNERS,
    background: "glow" as "glow" | "plain",
    primary: "#2563eb",
    accent: "#06b6d4",
  },
  home: {
    question: "What do you need to get done?",
    questionHint: "Pick a task or search. You get a few good tools and how to use them.",
    headline: "Discover the Best AI Tools in One Place",
    subtitle: "Explore AI tools, prompts, workflows, models and resources curated for developers, creators, businesses, students and professionals.",
    popular: "coding, video, research, voiceover, open source, automation",
    featured: "claude, perplexity, cursor, elevenlabs, runway, n8n, notebooklm, ollama",
    discoveryTitle: "Today's discovery",
    newsletterTitle: "Get new AI tools by email",
    newsletterText: "A short round-up of new listings and prompts.",
  },
  legal: { updated: "27 December 2026", privacy: privacyText, terms: termsText },
  footer: {
    heading: "Found an AI tool that saves you time?",
    message: "Tell the community. An admin checks every submission before it goes live.",
    tagline: "The Play Store for AI. Check pricing and policies on each vendor's site.",
    email: "", github: "", instagram: "", youtube: "", linkedin: "",
  },
  pages: {
    tools: { title: "All AI tools", intro: "Search by name, category, tag, price or platform." },
    categories: { title: "Categories", intro: "Pick the kind of work you want help with." },
    prompts: { title: "Prompt library", intro: "Copy a prompt, replace the bracketed parts, and run it." },
    workflows: { title: "Workflows", intro: "Chains of tools that get one job done." },
    compare: { title: "Compare tools", intro: "Put up to four side by side. Speed and quality come from member reviews." },
    trending: { title: "Trending", intro: "Ranked by real activity on AIVault." },
    collections: { title: "Starter kits", intro: "A few tools that work together, chosen for one job." },
    blog: { title: "Blog", intro: "Practical notes on using AI tools." },
    submit: { title: "Share with the community", intro: "Submit a tool, prompt or workflow, or report a problem. An admin reviews each one." },
    developers: { title: "Developer API", intro: "Read-only JSON. No key needed." },
    privacy: { title: "Privacy Policy", intro: "What AIVault stores about you, and why." },
    terms: { title: "Terms of Use", intro: "The rules for using AIVault." },
  } as Record<PageKey, { title: string; intro: string }>,
};
export type Settings = typeof defaults;

const hex = /^#[0-9a-f]{6}$/i;

/** Fill gaps with defaults and reject values that are not allowed (they end up in CSS). */
export function withDefaults(data: Partial<Settings> = {}): Settings {
  const a = { ...defaults.appearance, ...data.appearance };
  if (!(a.font in FONTS)) a.font = defaults.appearance.font;
  if (!(a.textSize in TEXT_SIZES)) a.textSize = defaults.appearance.textSize;
  if (!(a.corners in CORNERS)) a.corners = defaults.appearance.corners;
  if (!hex.test(a.primary)) a.primary = defaults.appearance.primary;
  if (!hex.test(a.accent)) a.accent = defaults.appearance.accent;
  const pages = { ...defaults.pages };
  for (const key of PAGE_KEYS) pages[key] = { ...pages[key], ...data.pages?.[key] };
  return { appearance: a, home: { ...defaults.home, ...data.home }, footer: { ...defaults.footer, ...data.footer }, legal: { ...defaults.legal, ...data.legal }, pages };
}

/** CSS variables for the chosen look. */
export function themeCss({ font, textSize, corners, background, primary, accent }: Settings["appearance"]) {
  const f = FONTS[font];
  return `:root{--primary:${primary};--accent:${accent};--radius:${CORNERS[corners]}px;--font-head:"${f.head}";--font-body:"${f.body}";font-size:${TEXT_SIZES[textSize]}px}${background === "plain" ? "body{background-image:none}" : ""}`;
}

/** How readable white text is on a colour (4.5 or more is good). */
export function contrastWithWhite(colour: string) {
  if (!hex.test(colour)) return 0;
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(colour.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05);
}
