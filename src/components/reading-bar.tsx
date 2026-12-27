"use client";
// Thin line at the top showing how far you have read.
import { useEffect, useState } from "react";

export function ReadingBar() {
  const [done, setDone] = useState(0);
  useEffect(() => {
    const update = () => {
      const room = document.documentElement.scrollHeight - innerHeight;
      setDone(room > 0 ? scrollY / room : 0);
    };
    update();
    addEventListener("scroll", update, { passive: true });
    return () => removeEventListener("scroll", update);
  }, []);
  return <div aria-hidden className="fixed inset-x-0 top-0 z-[80] h-1 origin-left bg-accent" style={{ transform: `scaleX(${done})` }} />;
}
