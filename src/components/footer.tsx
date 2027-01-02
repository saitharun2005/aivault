// Site footer. The wording, email and social links are edited in Admin -> Pages.
import Link from "next/link";
import { FaGithub, FaInstagram, FaLinkedin, FaYoutube } from "react-icons/fa6";
import { Logo } from "./logo";
import type { Settings } from "@/lib/settings";
import { isWebUrl } from "@/lib/utils";

const columns = [
  ["Free tools", [["All free tools", "/free-tools"], ["Text", "/free-tools/c/text"], ["Images", "/free-tools/c/images"], ["PDF", "/free-tools/c/pdf"], ["Creator", "/free-tools/c/creator"]]],
  ["Popular categories", [["Chatbots", "/categories/chatbots"], ["Image generation", "/categories/image-generation"], ["Video generation", "/categories/video-generation"], ["Coding", "/categories/coding"], ["Agents", "/categories/agents"]]],
  ["Popular tools", [["ChatGPT", "/tools/chatgpt"], ["Claude", "/tools/claude"], ["Gemini", "/tools/gemini"], ["Perplexity", "/tools/perplexity"], ["NotebookLM", "/tools/notebooklm"]]],
  ["Discover", [["All tools", "/tools"], ["Categories", "/categories"], ["Free vs paid", "/free-vs-paid"], ["AI news", "/news"], ["Useful websites", "/sites"], ["Prompts", "/prompts"], ["Workflows", "/workflows"]]],
  ["Choose", [["Compare tools", "/compare"], ["Starter kits", "/collections"], ["DM automation", "/guides/dm-automation"], ["Blog", "/blog"], ["Handbook", "/docs"]]],
  ["Take part", [["Submit or report", "/submit"], ["Your dashboard", "/dashboard"], ["Developer API", "/developers"], ["Admin", "/admin"]]],
] as const;

export function Footer({ footer, stats }: { footer: Settings["footer"]; stats: (string | number)[][] }) {
  const socials = [
    ["GitHub", footer.github, FaGithub],
    ["Instagram", footer.instagram, FaInstagram],
    ["YouTube", footer.youtube, FaYoutube],
    ["LinkedIn", footer.linkedin, FaLinkedin],
  ] as const;
  const button = "inline-flex min-h-11 items-center rounded-full px-5 font-semibold";

  return (
    <footer className="border-t border-line pb-28 text-sm md:pb-0">
      <div className="mx-auto max-w-6xl px-4 py-14">
        <dl className="mb-10 grid grid-cols-2 gap-6 md:grid-cols-4">
          {stats.map(([n, label]) => <div key={label}><dd className="type-page">{n}</dd><dt className="text-muted">{label}</dt></div>)}
        </dl>
        {/* Invite visitors to do something */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-8">
          <div className="max-w-xl">
            <h2 className="text-xl font-semibold">{footer.heading}</h2>
            <p className="mt-1 text-muted">{footer.message}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/submit" className={`${button} bg-primary text-white`}>Share a tool or prompt</Link>
            {/.+@.+\..+/.test(footer.email) && <a href={`mailto:${footer.email}`} className={`${button} border border-line`}>Email us</a>}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 pt-8 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-[1.4fr_1fr_1fr_1fr_1fr_1fr_1fr]">
          <div className="col-span-2 max-w-xs text-muted md:col-span-3 lg:col-span-4 xl:col-span-1">
            <Logo className="mb-3 h-7 w-auto" />
            <p>{footer.tagline}</p>
            <ul className="mt-3 flex gap-1">
              {socials.map(([label, url, Icon]) => url && isWebUrl(url) && (
                <li key={label}><a href={url} target="_blank" rel="noopener noreferrer" aria-label={label} className="grid size-11 place-items-center rounded-full border border-line hover:text-fg"><Icon className="size-4" aria-hidden /></a></li>
              ))}
            </ul>
          </div>
          {columns.map(([title, links]) => (
            <nav key={title} aria-label={title}>
              <p className="font-semibold">{title}</p>
              <ul className="mt-2 text-muted">
                {links.map(([label, href]) => <li key={href}><Link href={href} className="foot-link inline-block py-1">{label}</Link></li>)}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap items-center gap-x-4 text-xs text-muted">
          <p>© {new Date().getFullYear()} AIVault. Tool names belong to their owners.</p>
          <Link href="/privacy" className="inline-block py-2 underline hover:text-fg">Privacy Policy</Link>
          <Link href="/terms" className="inline-block py-2 underline hover:text-fg">Terms of Use</Link>
        </div>
      </div>
    </footer>
  );
}
