import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Join Tailwind classes; later classes win. */
export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

/** Only allow normal web links that came from users. */
export const isWebUrl = (value: string) => /^https?:\/\/[^\s]+\.[^\s]+$/i.test(value);

/** "2026-12-29" -> "29 Dec 2026" (same text on server and browser). */
export function shortDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  const month = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ")[m - 1];
  return month ? `${d} ${month} ${y}` : iso;
}

export const whatsappUrl = (text: string, path: string) => `https://wa.me/?text=${encodeURIComponent(`${text}\n${siteUrl}${path}`)}`;
