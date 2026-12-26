// Poppins for body text (only the weights the app uses), Space Grotesk for headings.
import "@fontsource/poppins/latin-400.css";
import "@fontsource/poppins/latin-500.css";
import "@fontsource/poppins/latin-600.css";
import "@fontsource-variable/space-grotesk";
import "./globals.css";
import type { Metadata, Viewport } from "next";
import Link from "next/link";
import Script from "next/script";
import { Providers } from "@/components/providers";
import { Shell } from "@/components/shell";
import { getPrompts, getTools } from "@/lib/catalog";
import { siteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "AIVault: The Play Store for AI", template: "%s | AIVault" },
  description: "Discover, compare and save AI tools, prompts, workflows and resources.",
  openGraph: { type: "website", siteName: "AIVault" },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#4f46e5" };
export const revalidate = 300; // refresh cached pages every 5 minutes

const footer = [
  ["Discover", [["Categories", "/categories"], ["Collections", "/collections"], ["Blog", "/blog"]]],
  ["Contribute", [["Submit", "/submit"], ["Developer API", "/developers"], ["Admin", "/admin"]]],
] as const;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [tools, prompts] = await Promise.all([getTools(), getPrompts()]);
  const items = [
    ...["Home:/", "Tools:/tools", "Categories:/categories", "Prompts:/prompts", "Workflows:/workflows", "Compare:/compare", "Trending:/trending", "Collections:/collections", "Submit:/submit", "Dashboard:/dashboard", "Blog:/blog"]
      .map((s) => ({ label: s.split(":")[0], href: s.split(":")[1], group: "Pages" })),
    ...tools.map((t) => ({ label: t.name, href: `/tools/${t.slug}`, group: "Tools" })),
    ...prompts.map((p) => ({ label: p.title, href: `/prompts/${p.slug}`, group: "Prompts" })),
  ];
  const ga = process.env.NEXT_PUBLIC_GA_ID;

  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-[70] focus:bg-solid focus:p-3">Skip to content</a>
        <Providers>
          <Shell items={items} />
          <main id="main" className="mx-auto max-w-6xl px-4 pb-16">{children}</main>
          <footer className="border-t border-line pb-28 md:pb-0">
            <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-8 px-4 py-10 text-sm">
              <p className="max-w-xs text-muted"><span className="font-display text-base font-bold text-fg">AIVault</span><br />The Play Store for AI. Check pricing and policies on each vendor&apos;s site.</p>
              {footer.map(([title, links]) => (
                <div key={title}>
                  <p className="font-semibold">{title}</p>
                  <ul className="mt-2 space-y-1.5 text-muted">
                    {links.map(([label, href]) => <li key={href}><Link href={href} className="hover:text-fg">{label}</Link></li>)}
                  </ul>
                </div>
              ))}
            </div>
          </footer>
        </Providers>
        {/^G-[A-Z0-9]+$/.test(ga ?? "") && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga}`} strategy="afterInteractive" />
            <Script id="ga" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${ga}');`}</Script>
          </>
        )}
      </body>
    </html>
  );
}
