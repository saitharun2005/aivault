import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";

export const metadata: Metadata = { title: "Terms", alternates: { canonical: "/terms" } };
export default function Terms() {
  return <LegalPage page="terms" />;
}
