import { NextResponse } from "next/server";
import { getPrompts } from "@/lib/catalog";

export const revalidate = 300;
export async function GET() {
  return NextResponse.json({ data: await getPrompts() }, { headers: { "Access-Control-Allow-Origin": "*" } });
}
