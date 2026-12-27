import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";

export const metadata: Metadata = { title: "Privacy", alternates: { canonical: "/privacy" } };
export default function Privacy() {
  return <LegalPage page="privacy" />;
}
