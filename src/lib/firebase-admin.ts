import "server-only";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

// Returns null when no service account is set (demo mode).
export function adminDb() {
  const key = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
  if (!key) return null;
  if (!getApps().length) initializeApp({ credential: cert(JSON.parse(key)) });
  return getFirestore();
}
