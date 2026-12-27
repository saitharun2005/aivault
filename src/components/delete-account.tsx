"use client";
import { useState } from "react";
import { useAuth } from "./providers";
import { Button } from "./ui";
import { fbAuth, firebaseEnabled } from "@/lib/firebase";

export function DeleteAccount() {
  const { logout } = useAuth();
  const [typed, setTyped] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function destroy() {
    setBusy(true);
    setStatus("Deleting...");
    try {
      if (firebaseEnabled) {
        const { auth } = await fbAuth();
        const token = await auth.currentUser?.getIdToken();
        const response = await fetch("/api/account", { method: "DELETE", headers: { authorization: `Bearer ${token}` } });
        if (!response.ok) {
          setStatus((await response.json().catch(() => ({}))).error ?? "Deletion failed. Try again.");
          return setBusy(false);
        }
      } else {
        // Demo mode: everything lives in this browser.
        Object.keys(localStorage).filter((k) => k.startsWith("aivault:")).forEach((k) => localStorage.removeItem(k));
      }
      await logout();
      location.href = "/";
    } catch {
      setStatus("Deletion failed. Check your connection and try again.");
      setBusy(false);
    }
  }

  return (
    <details className="border-t border-line pt-4">
      <summary className="cursor-pointer text-sm text-error">Delete my account</summary>
      <p className="my-2 text-sm text-muted">This removes your profile, saves, collections, reviews, comments and submissions. It cannot be undone.</p>
      <label className="block text-sm">Type DELETE to confirm<input value={typed} onChange={(e) => setTyped(e.target.value)} className="field mt-1" autoComplete="off" /></label>
      <Button className="mt-2" variant="outline" disabled={busy || typed !== "DELETE"} onClick={destroy}>Delete account permanently</Button>
      <p role="status" className="mt-2 text-sm text-error">{status}</p>
    </details>
  );
}
