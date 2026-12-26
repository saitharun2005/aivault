import type { Metadata } from "next";
import { Suspense } from "react";
import { SubmitForm } from "@/components/submit-form";
import { PageTitle } from "@/components/ui";

export const metadata: Metadata = { title: "Submit to AIVault", alternates: { canonical: "/submit" } };
export default function Submit() {
  return (
    <div className="mx-auto max-w-2xl">
      <PageTitle title="Share with the community">Submit a tool, prompt or workflow, or report a problem. An admin reviews each one.</PageTitle>
      <Suspense><SubmitForm /></Suspense>
    </div>
  );
}
