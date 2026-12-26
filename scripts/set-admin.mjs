// Make a user an admin:  npm run set-admin -- you@example.com
import { cert, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

const email = process.argv[2];
const key = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
if (!email || !key) {
  console.error("Set FIREBASE_SERVICE_ACCOUNT_KEY in your terminal and pass an email address.");
  process.exit(1);
}
initializeApp({ credential: cert(JSON.parse(key)) });
const user = await getAuth().getUserByEmail(email);
if (!user.emailVerified) {
  console.error("That email is not verified. Verify it first (Google sign-in does this automatically).");
  process.exit(1);
}
await getAuth().setCustomUserClaims(user.uid, { admin: true });
console.log(`${email} is now an admin. Sign out and sign in again.`);
