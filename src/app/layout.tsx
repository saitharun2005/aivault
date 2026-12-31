import "./fonts.css";
import "./globals.css";
import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { BackButton } from "@/components/back-button";
import { NavProgress } from "@/components/nav-progress";
import { Footer } from "@/components/footer";
import { Providers } from "@/components/providers";
import { Shell } from "@/components/shell";
import { getPrompts, getSettings, getTools } from "@/lib/catalog";
import { getAiNews } from "@/lib/news";
import { themeCss } from "@/lib/settings";
import { siteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "AIVault: The Play Store for AI", template: "%s | AIVault" },
  description: "Discover, compare and save AI tools, prompts, workflows and resources.",
  openGraph: { type: "website", siteName: "AIVault" },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#0f172a" };
export const revalidate = 300; // refresh cached pages every 5 minutes

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [prompts, settings, news, tools] = await Promise.all([getPrompts(), getSettings(), getAiNews(), getTools()]);
  const items = [
    ...["Home:/", "Tools:/tools", "Categories:/categories", "Kits:/collections", "Free vs paid tools:/free-vs-paid", "AI news:/news", "Useful websites:/sites", "Prompts:/prompts", "Learn:/learn", "Workflows:/workflows", "Compare:/compare", "Submit:/submit", "Dashboard:/dashboard", "Blog:/blog", "Handbook:/docs"]
      .map((s) => ({ label: s.split(":")[0], href: s.split(":")[1], group: "Pages" })),
    ...prompts.map((p) => ({ label: p.title, href: `/prompts/${p.slug}`, group: "Prompts" })),
  ];
  const ga = process.env.NEXT_PUBLIC_GA_ID;

  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        {/* The colours, fonts and sizes chosen in the admin panel */}
        <style dangerouslySetInnerHTML={{ __html: themeCss(settings.appearance) }} />
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-[70] focus:bg-solid focus:p-3">Skip to content</a>
        <Providers>
          <NavProgress />
          <Shell items={items} news={news.slice(0, 3)} />
          <main id="main" className="mx-auto max-w-6xl px-4 pb-16"><BackButton />{children}</main>
          <Footer footer={settings.footer} stats={[[tools.length, "AI tools"], [new Set(tools.map((t) => t.category)).size, "categories"], [prompts.length, "prompts"], [tools.filter((t) => t.pricing === "Open source").length, "open source"]]} />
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
