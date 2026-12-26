import type { Metadata } from "next";
import { PublicProfile } from "@/components/public-profile";

export const metadata: Metadata = { title: "Member profile", robots: { index: false } };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <PublicProfile id={(await params).id} />;
}
