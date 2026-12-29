// A small list of all tools. The browser asks for it only when search needs it,
// so ordinary pages do not carry hundreds of tools inside them.
import { NextResponse } from "next/server";
import { getTools } from "@/lib/catalog";

export const revalidate = 300;

export async function GET() {
  const tools = (await getTools()).map(({ slug, name, description, category, subcategory, tags, website, logoUrl, pricing, freeTier, platforms, useCases, launched, api, noLogin, checkedOn }) =>
    ({ slug, name, description, category, subcategory, tags, website, logoUrl, pricing, freeTier, platforms, useCases, launched, api, noLogin, checkedOn }));
  return NextResponse.json(tools);
}
