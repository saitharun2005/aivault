// Turns the admin's plain text into headings, bullets and paragraphs.
import { PageTitle } from "./ui";
import { getSettings } from "@/lib/catalog";

export async function LegalPage({ page }: { page: "privacy" | "terms" }) {
  const { pages, legal, footer } = await getSettings();
  const contact = footer.email || "the form on the Submit page";
  const lines = legal[page].replaceAll("{contact}", contact).split("\n").map((l) => l.trim()).filter(Boolean);

  return (
    <article className="mx-auto max-w-2xl">
      <PageTitle title={pages[page].title}>{pages[page].intro}</PageTitle>
      <p className="mb-6 text-sm text-muted">Last updated: {legal.updated}</p>
      <div className="space-y-3 leading-relaxed">
        {lines.map((line, i) =>
          line.startsWith("## ") ? <h2 key={i} className="pt-4 text-lg font-semibold">{line.slice(3)}</h2>
          : line.startsWith("- ") ? <p key={i} className="pl-4 -indent-3">• {line.slice(2)}</p>
          : <p key={i}>{line}</p>,
        )}
      </div>
    </article>
  );
}
