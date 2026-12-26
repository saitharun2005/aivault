"use client";
import { useState } from "react";
import { Button } from "./ui";
import { save } from "@/lib/store";

export function Newsletter() {
  const [status, setStatus] = useState("");
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const email = String(new FormData(form).get("email")).trim().toLowerCase();
        try {
          await save("newsletter", email.replace(/\//g, "_"), { email, createdAt: Date.now() });
          form.reset();
          setStatus("You are subscribed.");
        } catch {
          // Firestore rules refuse to overwrite an existing address.
          setStatus("Could not subscribe. You may already be on the list.");
        }
      }}
      className="flex w-full max-w-md flex-col gap-2 sm:flex-row"
    >
      <input type="email" name="email" required aria-label="Email address" placeholder="you@example.com" className="field rounded-full" />
      <Button type="submit">Subscribe</Button>
      <p role="status" className="self-center text-sm text-muted">{status}</p>
    </form>
  );
}
