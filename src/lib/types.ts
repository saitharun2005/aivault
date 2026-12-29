// Every shape of data used in the app lives here.

export type Pricing = "Free" | "Freemium" | "Paid" | "Open source";
export const PLATFORMS = ["Web", "Windows", "Mac", "Linux", "Mobile", "Chrome"] as const;
export type Platform = (typeof PLATFORMS)[number];

export interface Tool {
  slug: string;
  name: string;
  description: string;
  website: string;
  pricing: Pricing;
  freeTier: boolean;
  category: string; // category slug
  subcategory: string;
  tags: string[];
  platforms: Platform[];
  developer: string;
  launched: string; // year
  api: boolean;
  noLogin: boolean;
  github?: string;
  license?: string;
  unchecked?: boolean; // imported from a list, details not yet verified
  docs?: string;
  logoUrl?: string;
  checkedOn?: string; // YYYY-MM-DD the free plan was confirmed
  freeNote?: string;
  checkSource?: string;
  screenshots: string[];
  videoUrl?: string; // YouTube embed URL
  tutorials: { title: string; url: string }[];
  pros: string[];
  cons: string[];
  privacy: string;
  languages: string;
  useCases: string;
}

export interface NewsLink { slug: string; name: string; url: string }
export interface Category { slug: string; name: string; icon: string; blurb: string }

export interface Prompt {
  slug: string;
  title: string;
  prompt: string;
  author: string;
  category: string;
  tags: string[];
  tool: string; // tool slug
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  minutes: number;
  language: string;
  preview: string;
}

export interface Workflow {
  slug: string;
  title: string;
  summary: string;
  steps: { label: string; tool?: string; detail: string }[];
}

export interface Collection { slug: string; title: string; summary: string; tools: string[] }
export interface Post { topic?: string; slug: string; title: string; summary: string; date: string; body: string[] }

export interface Review {
  id: string;
  toolSlug: string;
  userId: string;
  userName: string;
  rating: number; // 1 to 5
  speed: number; // 1 to 5
  quality: number; // 1 to 5
  text: string;
  createdAt: number;
}

export interface Comment { id: string; promptSlug: string; userId: string; userName: string; text: string; createdAt: number }

export interface Submission {
  id: string;
  kind: "tool" | "prompt" | "workflow" | "report";
  title: string;
  url: string;
  details: string;
  userId: string;
  status: "pending" | "approved" | "rejected";
  createdAt: number;
}

export interface UserProfile {
  id: string;
  name: string;
  email?: string;
  photo?: string;
  bio?: string;
  isAdmin?: boolean;
}
