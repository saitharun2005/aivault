import { NextResponse } from "next/server";
import { getTool } from "@/lib/catalog";

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const tool = await getTool((await params).slug);
  return tool
    ? NextResponse.json({ data: tool }, { headers: { "Access-Control-Allow-Origin": "*" } })
    : NextResponse.json({ error: "Tool not found" }, { status: 404 });
}
