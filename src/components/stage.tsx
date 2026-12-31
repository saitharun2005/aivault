"use client";
import { useEffect, useRef } from "react";

// The dark hero panel: drifting particles, and floating items that move a little with the mouse.
export function Stage({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = canvas.current, ctx = c?.getContext("2d");
    if (!c || !ctx || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const dots = Array.from({ length: window.innerWidth < 640 ? 24 : 60 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 1.6 + 0.4, v: Math.random() * 0.0004 + 0.0001 }));
    let frame = 0, visible = true;
    const watch = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    watch.observe(c);
    const draw = () => {
      frame = requestAnimationFrame(draw);
      if (!visible) return;
      if (c.width !== c.offsetWidth || c.height !== c.offsetHeight) { c.width = c.offsetWidth; c.height = c.offsetHeight; }
      ctx.clearRect(0, 0, c.width, c.height);
      ctx.fillStyle = "rgba(255,255,255,0.45)";
      for (const d of dots) {
        d.y = (d.y - d.v + 1) % 1;
        ctx.beginPath(); ctx.arc(d.x * c.width, d.y * c.height, d.r, 0, 7); ctx.fill();
      }
    };
    draw();
    return () => { cancelAnimationFrame(frame); watch.disconnect(); };
  }, []);

  return (
    <div ref={box} className={`stage ${className}`}
      onPointerMove={(e) => { const r = box.current!.getBoundingClientRect(); box.current!.style.setProperty("--px", `${((e.clientX - r.left) / r.width - 0.5) * 24}px`); box.current!.style.setProperty("--py", `${((e.clientY - r.top) / r.height - 0.5) * 24}px`); }}>
      <canvas ref={canvas} aria-hidden className="pointer-events-none absolute inset-0 -z-10 h-full w-full rounded-[32px]" />
      {children}
    </div>
  );
}
