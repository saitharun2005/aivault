import type { Metadata } from "next";
import { PublicProfile } from "@/components/public-profile";

export const metadata: Metadata = { title: "Member profile", robots: { index: false } };
// Cached after the first visit, so opening a profile again is instant.
export const generateStaticParams = async () => [];
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <PublicProfile id={(await params).id} />;
}
