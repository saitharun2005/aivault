import type { Metadata } from "next";
import { Suspense } from "react";
import { SubmitForm } from "@/components/submit-form";
import { PageTitle } from "@/components/ui";
import { getSettings } from "@/lib/catalog";

export const metadata: Metadata = { title: "Submit to AIVault", alternates: { canonical: "/submit" } };
export default async function Submit() {
  const page = (await getSettings()).pages.submit;
  return (
    <div className="mx-auto max-w-2xl">
      <PageTitle title={page.title}>{page.intro}</PageTitle>
      <Suspense><SubmitForm /></Suspense>
    </div>
  );
}
