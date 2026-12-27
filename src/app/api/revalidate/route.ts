// Called after an admin saves, so public pages update at once.
import { getAuth } from "firebase-admin/auth";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase-admin";

export async function POST(request: Request) {
  if (!adminDb()) return NextResponse.json({ error: "Server key is not set" }, { status: 503 });
  try {
    // Only a signed-in admin may do this.
    const token = request.headers.get("authorization")?.replace("Bearer ", "") ?? "";
    const user = await getAuth().verifyIdToken(token);
    if (user.admin !== true) throw new Error("not an admin");
  } catch {
    return NextResponse.json({ error: "Not allowed" }, { status: 401 });
  }
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
