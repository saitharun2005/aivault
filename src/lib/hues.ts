// Each category has its own "shelf colour", used on card covers, menus and page headers.
const hues: Record<string, [string, string]> = {
  chatbots: ["#2563eb", "#06b6d4"], "image-generation": ["#c026d3", "#f97316"], "video-generation": ["#e11d48", "#f59e0b"],
  coding: ["#059669", "#0ea5e9"], writing: ["#7c3aed", "#ec4899"], productivity: ["#d97706", "#eab308"], research: ["#0f766e", "#3b82f6"],
  education: ["#4f46e5", "#22d3ee"], voice: ["#db2777", "#8b5cf6"], music: ["#9333ea", "#f43f5e"], automation: ["#0891b2", "#10b981"],
  agents: ["#4338ca", "#a855f7"], marketing: ["#ea580c", "#db2777"], finance: ["#15803d", "#84cc16"], healthcare: ["#0d9488", "#38bdf8"],
  legal: ["#475569", "#6366f1"], "open-source": ["#16a34a", "#14b8a6"], "developer-tools": ["#1e40af", "#7c3aed"],
  "dm-automation": ["#be185d", "#7c3aed"], "mobile-apps": ["#0284c7", "#a78bfa"], "chrome-extensions": ["#ca8a04", "#22c55e"],
};
export const hue = (category: string) => hues[category] ?? hues.chatbots;
export const gradient = (category: string) => `linear-gradient(135deg, ${hue(category)[0]}, ${hue(category)[1]})`;
