// One small database interface with two implementations:
// Firestore when configured, otherwise the browser's localStorage (demo mode).
import { fbStore, firebaseEnabled } from "./firebase";

export type Row = Record<string, unknown> & { id: string };

const KEY = "aivault:";
export function readLocal<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(KEY + key) ?? "") as T;
  } catch {
    return fallback;
  }
}
export function writeLocal(key: string, value: unknown) {
  try {
    localStorage.setItem(KEY + key, JSON.stringify(value));
    window.dispatchEvent(new Event("aivault:change"));
  } catch {
    /* storage can be blocked in private windows */
  }
}

/** List documents. `path` is like "reviews" or "users/abc/bookmarks". */
export async function list<T extends { id: string }>(path: string, filter?: [string, string]): Promise<T[]> {
  if (firebaseEnabled) {
    const { db, collection, getDocs, query, where } = await fbStore();
    const ref = collection(db, path);
    const snap = await getDocs(filter ? query(ref, where(filter[0], "==", filter[1])) : ref);
    return snap.docs.map((d) => ({ ...d.data(), id: d.id }) as T);
  }
  const rows = readLocal<T[]>(path, []);
  return filter ? rows.filter((r) => (r as Record<string, unknown>)[filter[0]] === filter[1]) : rows;
}

/** Read one document, so a page does not download the whole list. */
export async function get<T extends { id: string }>(path: string, id: string): Promise<T | undefined> {
  if (firebaseEnabled) {
    const { db, doc, getDoc } = await fbStore();
    const snap = await getDoc(doc(db, path, id));
    return snap.exists() ? ({ ...snap.data(), id: snap.id } as T) : undefined;
  }
  return readLocal<T[]>(path, []).find((r) => r.id === id);
}

/** Create or update one document. */
export async function save(path: string, id: string, data: Record<string, unknown>) {
  if (firebaseEnabled) {
    const { db, doc, setDoc } = await fbStore();
    return setDoc(doc(db, path, id), data, { merge: true });
  }
  const rows = readLocal<Row[]>(path, []);
  const old = rows.find((r) => r.id === id);
  writeLocal(path, [{ ...old, ...data, id }, ...rows.filter((r) => r.id !== id)]);
}

export async function remove(path: string, id: string) {
  if (firebaseEnabled) {
    const { db, doc, deleteDoc } = await fbStore();
    return deleteDoc(doc(db, path, id));
  }
  writeLocal(path, readLocal<Row[]>(path, []).filter((r) => r.id !== id));
}

/** Count a view, save or website visit for the Trending page. */
export async function track(slug: string, kind: "views" | "saves" | "visits") {
  const day = new Date().toISOString().slice(0, 10);
  const id = `${slug}_${day}`;
  try {
    if (firebaseEnabled) {
      const { db, doc, setDoc, increment } = await fbStore();
      await setDoc(doc(db, "stats", id), { slug, day, [kind]: increment(1) }, { merge: true });
    } else {
      const old = readLocal<Row[]>("stats", []).find((r) => r.id === id);
      await save("stats", id, { slug, day, [kind]: Number(old?.[kind] ?? 0) + 1 });
    }
  } catch {
    /* analytics must never break the page */
  }
}
