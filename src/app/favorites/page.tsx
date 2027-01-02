import type { Metadata } from "next";
import { SavedTools } from "@/components/utility-card";
import { PageTitle } from "@/components/ui";

export const metadata: Metadata = { title: "Favorites tools", robots: { index: false } };

export default function Page() {
  return (
    <>
      <PageTitle title="Favorites">Saved in this browser only.</PageTitle>
      <SavedTools list="fav-tools" empty="Open a free tool and press Add to favorites." />
    </>
  );
}
