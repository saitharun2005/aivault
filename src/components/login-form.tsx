"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FaGithub } from "react-icons/fa6";
import { FcGoogle } from "react-icons/fc";
import { useAuth } from "./providers";
import { Button, Card } from "./ui";
import { authMessage } from "@/lib/auth-errors";
import { firebaseEnabled } from "@/lib/firebase";

export function LoginForm() {
  const auth = useAuth();
  const router = useRouter();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (auth.user) router.replace("/dashboard");
  }, [auth.user, router]);

  async function run(action: () => Promise<void> | void) {
    setError("");
    setNotice("");
    setBusy(true);
    try {
      await action();
    } catch (e) {
      console.error(e);
      setError(authMessage(e));
    }
    setBusy(false);
  }

  function forgot() {
    const email = document.querySelector<HTMLInputElement>("input[name=email]")?.value.trim();
    if (!email) return setError("Type your email above, then select Forgot password.");
    run(async () => {
      await auth.resetPassword(email);
      setNotice("If that email has an account, a reset link is on its way. Check spam too.");
    });
  }

  return (
    <Card className="mx-auto mt-14 max-w-md p-8">
      <h1 className="text-2xl font-bold">{mode === "in" ? "Sign in" : "Create account"}</h1>
      {firebaseEnabled ? (
        <>
          <div className="mt-6 grid gap-2">
            <Button variant="outline" onClick={() => run(() => auth.oauth("google"))}><FcGoogle className="size-5" aria-hidden /> Continue with Google</Button>
            <Button variant="outline" onClick={() => run(() => auth.oauth("github"))}><FaGithub className="size-5" aria-hidden /> Continue with GitHub</Button>
          </div>
          <form className="mt-6 grid gap-3" onSubmit={(e) => {
            e.preventDefault();
            const d = new FormData(e.currentTarget);
            run(() => auth.email(mode, String(d.get("email")), String(d.get("password")), String(d.get("name") ?? "")));
          }}>
            {mode === "up" && <input name="name" required maxLength={60} autoComplete="name" aria-label="Name" placeholder="Name" className="field" />}
            <input name="email" type="email" required autoComplete="email" aria-label="Email" placeholder="Email" className="field" />
            <input name="password" type="password" required minLength={6} autoComplete={mode === "in" ? "current-password" : "new-password"} aria-label="Password" placeholder="Password" className="field" />
            <Button type="submit" disabled={busy}>{busy ? "Please wait" : mode === "in" ? "Sign in" : "Create account"}</Button>
            {mode === "in" && <button type="button" onClick={forgot} className="cursor-pointer justify-self-end text-sm text-link underline">Forgot password?</button>}
          </form>
          <button className="mt-4 cursor-pointer text-sm text-link underline" onClick={() => { setMode(mode === "in" ? "up" : "in"); setError(""); setNotice(""); }}>
            {mode === "in" ? "New here? Create an account" : "Already have an account? Sign in"}
          </button>
        </>
      ) : (
        <form className="mt-4 grid gap-3" onSubmit={(e) => { e.preventDefault(); auth.demo(String(new FormData(e.currentTarget).get("name"))); }}>
          <p className="text-sm text-muted">Demo mode: Firebase is not set up, so your data stays in this browser. Add your keys to <code>.env.local</code> for Google, GitHub and email sign-in.</p>
          <input name="name" required maxLength={60} aria-label="Display name" placeholder="Display name" className="field" />
          <Button type="submit">Start demo</Button>
        </form>
      )}
      <p className="mt-4 text-xs text-muted">
        By continuing you agree to the <Link href="/terms" className="underline">Terms of Use</Link> and <Link href="/privacy" className="underline">Privacy Policy</Link>.
      </p>
      {notice && <p role="status" className="mt-3 text-sm text-muted">{notice}</p>}
      {error && <p role="alert" className="mt-3 text-sm text-error">{error}</p>}
    </Card>
  );
}
