import type { Metadata } from "next";
import { Suspense } from "react";
import { CoverArt } from "@/components/cover-art";
import { PricingView } from "@/components/pricing-view";
import { PageTitle } from "@/components/ui";
import { getCategories } from "@/lib/catalog";

export const metadata: Metadata = { title: "Free and paid AI tools, with free alternatives", alternates: { canonical: "/free-vs-paid" } };

export default async function FreeVsPaid() {
  const categories = await getCategories();
  return (
    <>
      <PageTitle title="Free and paid AI tools">See what costs money, and what you can try free instead.</PageTitle>
      <CoverArt name="free and paid" className="mb-6 h-24 rounded-card" />
      <Suspense fallback={<div className="h-64 animate-pulse rounded-card bg-primary/10" />}><PricingView categories={categories} /></Suspense>
    </>
  );
}
