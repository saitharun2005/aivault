import type { Category } from "@/lib/types";

// [name, icon key, one-line description]
const list: [string, string, string][] = [
  ["Chatbots", "chat", "Assistants you can talk to"],
  ["Image Generation", "image", "Pictures from text"],
  ["Video Generation", "video", "Clips, avatars and edits"],
  ["Coding", "code", "Write and review code"],
  ["Writing", "pen", "Drafting and editing"],
  ["Productivity", "zap", "Notes, meetings, planning"],
  ["Research", "search", "Find and check sources"],
  ["Education", "school", "Learn and teach"],
  ["Voice", "mic", "Speech and transcription"],
  ["Music", "music", "Songs and soundtracks"],
  ["Automation", "repeat", "Connect apps and tasks"],
  ["Agents", "bot", "Software that acts for you"],
  ["Marketing", "megaphone", "Campaigns and content"],
  ["Finance", "coins", "Analysis and money work"],
  ["Healthcare", "health", "Clinical and wellness tools"],
  ["Legal", "scale", "Contracts and case work"],
  ["Open Source", "open", "Run it yourself"],
  ["Developer Tools", "terminal", "SDKs, APIs and infrastructure"],
  ["Mobile Apps", "phone", "Built for your phone"],
  ["Chrome Extensions", "puzzle", "Works inside your browser"],
  ["DM Automation", "chat", "Send links when people comment"],
];

export const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export const categories: Category[] = list.map(([name, icon, blurb]) => ({ slug: slugify(name), name, icon, blurb }));
