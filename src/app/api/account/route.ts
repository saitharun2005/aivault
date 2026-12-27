// Deletes the signed-in person's account and their data.
// Runs on the server because browser rules (rightly) cannot touch all of these places.
import { getAuth } from "firebase-admin/auth";
import { NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase-admin";

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function DELETE(request: Request) {
  const db = adminDb();
  if (!db) return fail("Account deletion is not set up yet. Please contact us.", 503);

  // The user id comes only from the verified sign-in token, never from the request body.
  let user;
  try {
    const token = request.headers.get("authorization")?.replace("Bearer ", "") ?? "";
    user = await getAuth().verifyIdToken(token, true);
  } catch {
    return fail("Please sign in again.", 401);
  }
  if (user.admin === true) return fail("Admin accounts cannot be deleted here.", 403);
  if (Date.now() / 1000 - user.auth_time > 300) return fail("For safety, sign out, sign in again, then delete within 5 minutes.", 401);

  const uid = user.uid;
  try {
    const me = db.doc(`users/${uid}`);
    // Remove me from other people's follower and following lists.
    const [followers, following] = await Promise.all([me.collection("followers").get(), me.collection("following").get()]);
    await Promise.all([
      ...followers.docs.map((d) => db.doc(`users/${d.id}/following/${uid}`).delete()),
      ...following.docs.map((d) => db.doc(`users/${d.id}/followers/${uid}`).delete()),
    ]);
    // Reviews, comments and submissions I wrote.
    for (const name of ["reviews", "comments", "submissions"]) {
      const mine = await db.collection(name).where("userId", "==", uid).get();
      await Promise.all(mine.docs.map((d) => d.ref.delete()));
    }
    // Newsletter entry, only for an email address proven to be mine.
    if (user.email && user.email_verified) await db.doc(`newsletter/${user.email.toLowerCase().replace(/\//g, "_")}`).delete();
    await db.recursiveDelete(me); // profile, saves, likes, collections
    await getAuth().deleteUser(uid); // last, so a failure above can be retried
  } catch (error) {
    console.error("Account deletion failed", error);
    return fail("Deletion did not finish. Please try again.", 500);
  }
  return NextResponse.json({ ok: true });
}
