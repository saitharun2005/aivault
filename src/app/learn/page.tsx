import type { Metadata } from "next";
import Link from "next/link";
import { PageTitle } from "@/components/ui";

export const metadata: Metadata = { title: "Learn", alternates: { canonical: "/learn" } };

const places = [
  { href: "/docs", title: "Handbook", text: "Step-by-step reference: what each kind of tool does and how to use it." },
  { href: "/blog", title: "Blog", text: "Stories, opinions and practical advice from building AIVault." },
];

export default function Learn() {
  return (
    <>
      <PageTitle title="Learn">Read the reference or the stories.</PageTitle>
      <div className="grid gap-4 md:grid-cols-2">
        {places.map((p) => (
          <Link key={p.href} href={p.href} className="glass lift rounded-card p-6">
            <h2 className="text-xl font-semibold">{p.title}</h2>
            <p className="mt-2 text-muted">{p.text}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
