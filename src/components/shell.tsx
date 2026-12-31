"use client";
// Header, mobile tab bar, command palette, shortcuts and notifications.
import { Command } from "cmdk";
import { Bell, Bookmark, BookOpen, ChevronDown, Compass, Globe, LayoutGrid, Moon, Newspaper, Wallet, Package, Search, Sparkles, Sun, User } from "lucide-react";
import { useTheme } from "next-themes";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "./providers";
import { Button } from "./ui";
import { Logo } from "./logo";
import { useList } from "@/hooks/use-data";
import { useTools } from "@/hooks/use-tools";
import { firebaseEnabled } from "@/lib/firebase";
import { readLocal, writeLocal } from "@/lib/store";
import { cn } from "@/lib/utils";
import { categories } from "@/data/categories";
import { gradient } from "@/lib/hues";
import type { Headline } from "@/lib/news";

const nav = [
  { href: "/tools", label: "Tools", icon: LayoutGrid, also: [] as string[] },
  { href: "/collections", label: "Kits", icon: Package, also: [] },
  { href: "/free-vs-paid", label: "Free vs Paid", icon: Wallet, also: [] },
  { href: "/news", label: "News", icon: Newspaper, also: [] },
  { href: "/sites", label: "Websites", icon: Globe, also: [] },
  { href: "/prompts", label: "Prompts", icon: Sparkles, also: ["/workflows"] },
  { href: "/learn", label: "Learn", icon: BookOpen, also: ["/docs", "/blog"] },
];
const inSection = (path: string, n: (typeof nav)[number]) => [n.href, ...n.also].some((p) => path.startsWith(p));
// Press "g" then a letter to jump.
const jumps: Record<string, string> = { h: "/", t: "/tools", p: "/prompts", w: "/workflows", c: "/compare", r: "/trending", d: "/dashboard" };

export interface PaletteItem { label: string; href: string; group: string }

// Desktop menu: opens on hover, click or keyboard.
function Menu({ label, active, children, wide }: { label: string; active?: boolean; wide?: boolean; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  useEffect(() => setOpen(false), [path]);
  return (
    <div className="hidden lg:block" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }} onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      <button type="button" aria-expanded={open} onClick={() => setOpen(true)}
        className={cn("nav-link flex items-center gap-1 rounded-full px-3 py-1.5 text-sm whitespace-nowrap text-muted", active && "bg-primary/10 text-link")}>
        {label}<ChevronDown className={cn("size-3.5 transition-transform", open && "rotate-180")} aria-hidden />
      </button>
      {open && (
        <div className={cn("absolute top-full pt-2", wide ? "inset-x-3 mx-auto max-w-6xl" : "w-96")}>
          <div className="rounded-card border border-line bg-solid p-4 shadow-2xl">{children}</div>
        </div>
      )}
    </div>
  );
}

const menuRow = "row-hover block rounded-xl px-3 py-2 text-sm";

export function Shell({ items, news }: { items: PaletteItem[]; news: Headline[] }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const router = useRouter();
  const path = usePathname();
  const { user } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [palette, setPalette] = useState(false);
  const lastG = useRef(0);
  const tools = useTools(palette);
  const all = [...items, ...tools.map((t) => ({ label: t.name, href: `/tools/${t.slug}`, group: "Tools" }))];

  useEffect(() => {
    setMounted(true);
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") navigator.serviceWorker.register("/sw.js");
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPalette((o) => !o); return; }
      const target = e.target as HTMLElement;
      if (e.metaKey || e.ctrlKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(target.tagName)) return;
      if (e.key === "/") {
        e.preventDefault();
        const box = document.querySelector<HTMLInputElement>("[data-search]");
        if (box) box.focus(); else setPalette(true);
      } else if (e.key === "g") lastG.current = Date.now();
      else if (Date.now() - lastG.current < 1000 && jumps[e.key]) router.push(jumps[e.key]);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router]);

  const go = (href: string) => { setPalette(false); router.push(href); };

  return (
    <>
      <header className={cn("sticky top-0 z-40 px-3 transition-[padding] duration-300", scrolled ? "pt-1" : "pt-3")}>
        <nav aria-label="Main" className={cn("glass mx-auto flex max-w-6xl items-center gap-0.5 rounded-full px-3 transition-all duration-300", scrolled ? "h-12 !bg-solid/85 shadow-xl backdrop-blur-xl" : "h-16")}>
          <Link href="/" className="mr-2 flex shrink-0 items-center">
            <Logo className="h-7 w-auto" />
          </Link>
          <Menu label="Categories" wide active={path.startsWith("/categories") || path.startsWith("/tools")}>
            <div className="grid grid-cols-4 gap-1">
              {categories.map((c) => (
                <Link key={c.slug} href={`/categories/${c.slug}`} className="row-hover flex items-center gap-3 rounded-xl p-2">
                  <span aria-hidden className="size-9 shrink-0 rounded-xl" style={{ background: gradient(c.slug) }} />
                  <span className="min-w-0"><span className="block truncate text-sm font-semibold">{c.name}</span><span className="block truncate text-xs text-muted">{c.blurb}</span></span>
                </Link>
              ))}
            </div>
            <Link href="/tools" className="mt-2 inline-block px-2 text-sm font-medium text-link">All tools</Link>
          </Menu>
          <Menu label="Trending" active={path.startsWith("/trending")}>
            {[["/trending", "Trending today", "What people are opening and saving"], ["/free-vs-paid", "Free vs paid", "Free options beside paid tools"], ["/prompts", "Popular prompts", "Copy and use them"], ["/workflows", "Workflows", "Step-by-step tool chains"]].map(([href, title, text]) => (
              <Link key={href} href={href} className={menuRow}><span className="block font-semibold">{title}</span><span className="text-xs text-muted">{text}</span></Link>
            ))}
          </Menu>
          <Menu label="News" active={path.startsWith("/news")}>
            {news.map((h) => (
              <a key={h.url} href={h.url} target="_blank" rel="noopener noreferrer" className={menuRow}><span className="line-clamp-2 font-medium">{h.title}</span><span className="text-xs text-muted">{h.source}</span></a>
            ))}
            <Link href="/news" className="mt-1 inline-block px-3 text-sm font-medium text-link">All news</Link>
          </Menu>
          {[["/compare", "Compare"], ["/collections", "Collections"]].map(([href, label]) => (
            <Link key={href} href={href} aria-current={path.startsWith(href) ? "page" : undefined}
              className="nav-link hidden rounded-full px-3 py-1.5 text-sm text-muted aria-[current=page]:bg-primary/10 aria-[current=page]:text-link lg:block">{label}</Link>
          ))}
          <div className="ml-auto flex items-center">
            <button type="button" onClick={() => setPalette(true)} aria-label="Search (Ctrl or Command K)" className="nav-link flex h-9 items-center gap-2 rounded-full border border-line px-3 text-sm text-muted">
              <Search className="size-4" aria-hidden /><span className="hidden xl:inline">Search</span><kbd className="hidden text-xs xl:inline">Ctrl K</kbd>
            </button>
            <Button asChild variant="ghost" size="icon" className="hidden sm:inline-flex"><Link href="/dashboard" aria-label="Bookmarks"><Bookmark className="size-4" /></Link></Button>
            <Notifications />
            <Button variant="ghost" size="icon" aria-label="Switch light or dark mode" onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}>
              {mounted && resolvedTheme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </Button>
            <Button asChild size="sm" variant="outline" className="ml-1 hidden md:inline-flex"><Link href="/submit">Submit tool</Link></Button>
            <Button asChild size="sm" variant="gradient" className="ml-1">
              <Link href={user ? "/dashboard" : "/login"}>{user ? "My vault" : "Sign in"}</Link>
            </Button>
          </div>
        </nav>
        {/* Smaller screens: every section in one scrolling row */}
        <nav aria-label="All sections" className="mx-auto mt-2 flex max-w-6xl gap-2 overflow-x-auto pb-1 lg:hidden [scrollbar-width:none]">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} aria-current={inSection(path, n) ? "page" : undefined}
              className="chip shrink-0 aria-[current=page]:!border-primary aria-[current=page]:text-link">{n.label}</Link>
          ))}
        </nav>
      </header>

      <nav aria-label="Sections" className="glass fixed inset-x-3 bottom-3 z-40 flex justify-around rounded-full !bg-solid py-2 md:hidden">
        {[{ href: "/", label: "Home", icon: Compass }, nav[0], nav[1], { ...nav[2], label: "Free" }, { href: "/dashboard", label: "Me", icon: User }].map((n) => (
          <Link key={n.href} href={n.href} className={cn("flex flex-col items-center px-2 text-xs", path === n.href ? "text-link" : "text-muted")}>
            <n.icon className="size-5" aria-hidden /> {n.label}
          </Link>
        ))}
      </nav>

      <Command.Dialog open={palette} onOpenChange={setPalette} label="Command palette"
        overlayClassName="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
        contentClassName="fixed top-[12vh] left-1/2 z-50 w-[min(36rem,92vw)] -translate-x-1/2 overflow-hidden rounded-card border border-line bg-solid shadow-2xl">
        <Command.Input placeholder="Search tools, prompts and pages" className="w-full border-b border-line bg-transparent p-4 outline-none" />
        <Command.List className="max-h-80 overflow-y-auto p-2">
          <Command.Empty className="p-4 text-muted">Nothing matches. Try a shorter word.</Command.Empty>
          {["Pages", "Tools", "Prompts"].map((group) => (
            <Command.Group key={group} heading={group} className="text-sm text-muted [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-2">
              {all.filter((i) => i.group === group).map((i) => (
                <Command.Item key={i.href} value={`${i.label} ${i.href}`} onSelect={() => go(i.href)} className="cursor-pointer rounded-xl px-3 py-2 text-fg data-[selected=true]:bg-primary/15">
                  {i.label}
                </Command.Item>
              ))}
            </Command.Group>
          ))}
        </Command.List>
        <p className="border-t border-line px-4 py-2 text-xs text-muted">Shortcuts: / search, g then t tools, g p prompts, g r trending, g d dashboard</p>
      </Command.Dialog>
    </>
  );
}

function Notifications() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = useState(true);
  const { rows } = useList<{ id: string; text: string }>(user && firebaseEnabled ? `users/${user.id}/notifications` : null);
  const items = [{ id: "welcome", text: "Welcome to AIVault. Press Ctrl or Command K to jump anywhere." }, ...rows];

  useEffect(() => setSeen(readLocal("seen", 0) >= items.length), [items.length]);

  return (
    <div className="relative">
      <Button variant="ghost" size="icon" aria-label={seen ? "Notifications" : "Notifications, unread"} aria-expanded={open}
        onClick={() => { setOpen(!open); setSeen(true); writeLocal("seen", items.length); }}>
        <Bell className="size-4" />
        {!seen && <span className="absolute top-2 right-2 size-2 rounded-full bg-error" />}
      </Button>
      {open && (
        <ul className="absolute top-12 -right-24 w-72 rounded-card border border-line bg-solid p-2 text-sm shadow-2xl sm:right-0">
          {items.map((n) => <li key={n.id} className="rounded-xl p-3">{n.text}</li>)}
        </ul>
      )}
    </div>
  );
}
