// Anyone can report a wrong listing without signing in. Reports land in
// Admin -> Reports. One record per tool, reason and day keeps spam small.
import { NextResponse } from "next/server";
import { getTool } from "@/lib/catalog";
import { adminDb } from "@/lib/firebase-admin";

const reasons: Record<string, string> = { link: "Link is broken", price: "Price or free plan is wrong", closed: "Tool has shut down", other: "Something else" };

export async function POST(request: Request) {
  const raw = await request.text();
  if (raw.length > 2000) return NextResponse.json({ error: "Too long" }, { status: 413 });
  let body: { slug?: unknown; reason?: unknown; note?: unknown };
  try { body = JSON.parse(raw) ?? {}; } catch { return NextResponse.json({ error: "Bad request" }, { status: 400 }); }

  const tool = await getTool(String(body.slug ?? ""));
  const key = String(body.reason ?? "");
  if (!tool || !Object.hasOwn(reasons, key)) return NextResponse.json({ error: "Bad request" }, { status: 400 });
  const db = adminDb();
  if (!db) return NextResponse.json({ error: "Reporting is not set up" }, { status: 503 });

  const note = String(body.note ?? "").trim().slice(0, 300);
  const day = new Date().toISOString().slice(0, 10);
  const ref = db.collection("submissions").doc(`report_${tool.slug}_${key}_${day}`);
  try {
    await db.runTransaction(async (tx) => {
      const old = (await tx.get(ref)).data();
      const notes: string[] = old?.notes ?? [];
      if (note && notes.length < 5) notes.push(note);
      const count = Number(old?.count ?? 0) + 1;
      tx.set(ref, {
        kind: "report", title: `${reasons[key]}: ${tool.name}`, url: tool.website, userId: "anonymous",
        notes, count, details: [`Reported ${count} time(s).`, ...notes].join("\n"),
        status: old?.status ?? "pending", createdAt: old?.createdAt ?? Date.now(),
      });
    });
  } catch (error) {
    console.error("Could not save report", error);
    return NextResponse.json({ error: "Could not save" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
