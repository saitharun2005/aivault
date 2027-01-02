import type { Metadata } from "next";
import { SavedTools } from "@/components/utility-card";
import { PageTitle } from "@/components/ui";

export const metadata: Metadata = { title: "Recent tools", robots: { index: false } };

export default function Page() {
  return (
    <>
      <PageTitle title="Recent">Saved in this browser only.</PageTitle>
      <SavedTools list="recent-tools" empty="Tools you open will show here." />
    </>
  );
}
