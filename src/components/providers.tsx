"use client";
// App-wide state: who is signed in, and short toast messages.
import { ThemeProvider } from "next-themes";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { fbAuth, firebaseEnabled } from "@/lib/firebase";
import { readLocal, save, writeLocal } from "@/lib/store";
import type { UserProfile } from "@/lib/types";

interface Auth {
  user: UserProfile | null;
  ready: boolean;
  oauth: (provider: "google" | "github") => Promise<void>;
  email: (mode: "in" | "up", email: string, password: string, name: string) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  demo: (name: string) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<Auth | null>(null);
const ToastContext = createContext<(message: string) => void>(() => {});
export const useAuth = () => useContext(AuthContext)!;
export const useToast = () => useContext(ToastContext);

export function Providers({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!firebaseEnabled) {
      setUser(readLocal<UserProfile | null>("user", null));
      setReady(true);
      return;
    }
    let stop = () => {};
    let closed = false;
    fbAuth().then(({ auth, onAuthStateChanged }) => {
      if (closed) return;
      stop = onAuthStateChanged(auth, async (u) => {
      if (!u) {
        setUser(null);
        setReady(true);
        return;
      }
      const token = await u.getIdTokenResult();
      const profile = { id: u.uid, name: u.displayName || "New member", email: u.email ?? undefined, photo: u.photoURL ?? undefined };
      setUser({ ...profile, isAdmin: token.claims.admin === true });
      setReady(true);
      // Only public fields go into the public profile (never the email).
      // Email sign-ups have no name yet here; email() below saves it.
      if (u.displayName) save("users", u.uid, { name: profile.name, photo: profile.photo ?? null }).catch(() => {});
      });
    });
    return () => {
      closed = true;
      stop();
    };
  }, []);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(""), 3000);
    return () => clearTimeout(timer);
  }, [message]);

  const toast = useCallback((m: string) => setMessage(m), []);

  const auth: Auth = {
    user,
    ready,
    async oauth(provider) {
      const f = await fbAuth();
      await f.signInWithPopup(f.auth, provider === "google" ? new f.GoogleAuthProvider() : new f.GithubAuthProvider());
    },
    async email(mode, email, password, name) {
      const f = await fbAuth();
      if (mode === "in") await f.signInWithEmailAndPassword(f.auth, email, password);
      else {
        const cred = await f.createUserWithEmailAndPassword(f.auth, email, password);
        await f.updateProfile(cred.user, { displayName: name });
        // Show the new name right away (the sign-in listener ran before it was set).
        setUser((old) => (old ? { ...old, name } : old));
        // Not awaited: a slow or refused database write must not fail the sign-up.
        save("users", cred.user.uid, { name }).catch((e) => console.error("Profile not saved", e));
      }
    },
    async resetPassword(email) {
      const f = await fbAuth();
      await f.sendPasswordResetEmail(f.auth, email);
    },
    demo(name) {
      const profile = { id: "demo-user", name, isAdmin: true };
      writeLocal("user", profile);
      setUser(profile);
      save("users", profile.id, { name });
    },
    async logout() {
      if (firebaseEnabled) {
        const f = await fbAuth();
        await f.signOut(f.auth);
      } else {
        writeLocal("user", null);
        setUser(null);
      }
    },
  };

  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
        <AuthContext.Provider value={auth}>
          <ToastContext.Provider value={toast}>
            {children}
            <div role="status" aria-live="polite" className="fixed inset-x-0 bottom-20 z-[60] flex justify-center px-4 md:bottom-6">
              {message && <p className="rounded-full bg-fg px-5 py-2.5 text-sm text-bg shadow-xl">{message}</p>}
            </div>
          </ToastContext.Provider>
        </AuthContext.Provider>
    </ThemeProvider>
  );
}
