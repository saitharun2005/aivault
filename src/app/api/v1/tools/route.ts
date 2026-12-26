import { NextResponse, type NextRequest } from "next/server";
import { getTools } from "@/lib/catalog";
import { searchTools } from "@/lib/search";

export async function GET(request: NextRequest) {
  const p = request.nextUrl.searchParams;
  const results = searchTools(await getTools(), {
    q: p.get("q")?.slice(0, 100), category: p.get("category") ?? "", pricing: p.get("pricing") ?? "", platform: p.get("platform") ?? "",
    free: p.get("free") === "1", open: p.get("open") === "1", api: p.get("api") === "1", nologin: p.get("nologin") === "1",
  });
  const page = Math.max(1, Number(p.get("page")) || 1);
  return NextResponse.json(
    { total: results.length, page, data: results.slice((page - 1) * 20, page * 20) },
    { headers: { "Access-Control-Allow-Origin": "*", "Cache-Control": "public, s-maxage=300" } },
  );
}
