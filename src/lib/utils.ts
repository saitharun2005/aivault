import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Join Tailwind classes; later classes win. */
export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

/** Only allow normal web links that came from users. */
export const isWebUrl = (value: string) => /^https?:\/\/[^\s]+\.[^\s]+$/i.test(value);
