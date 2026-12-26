// The Firebase SDK is large, so it is only downloaded when it is actually used.
// Next.js only exposes env variables that are written out in full like this.
const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export const firebaseEnabled = Boolean(config.apiKey && config.projectId);

async function app() {
  const { getApps, initializeApp } = await import("firebase/app");
  return getApps()[0] ?? initializeApp(config);
}

/** Login functions plus the `auth` instance. */
export async function fbAuth() {
  const sdk = await import("firebase/auth");
  return { ...sdk, auth: sdk.getAuth(await app()) };
}
/** Database functions plus the `db` instance. */
export async function fbStore() {
  const sdk = await import("firebase/firestore");
  return { ...sdk, db: sdk.getFirestore(await app()) };
}
/** File upload functions plus the `storage` instance. */
export async function fbStorage() {
  const sdk = await import("firebase/storage");
  return { ...sdk, storage: sdk.getStorage(await app()) };
}
