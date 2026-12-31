// Cover pictures drawn as SVG from a name, so no image files are downloaded.
// The same name always gives the same picture.
import { cn } from "@/lib/utils";

const palettes = [["#1d4ed8", "#06b6d4"], ["#6d28d9", "#db2777"], ["#047857", "#22d3ee"], ["#b45309", "#e11d48"], ["#4338ca", "#a21caf"], ["#0f766e", "#2563eb"]];

export function CoverArt({ name, className }: { name: string; className?: string }) {
  let seed = [...name].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 100003, 7);
  const next = (max: number) => (seed = (seed * 75 + 74) % 65537) % max;
  const [from, to] = palettes[next(palettes.length)];
  const id = `cover-${name.replace(/[^a-z0-9]/gi, "")}`;
  return (
    <svg viewBox="0 0 320 110" preserveAspectRatio="xMidYMid slice" aria-hidden className={cn("w-full", className)}>
      <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={from} /><stop offset="1" stopColor={to} /></linearGradient></defs>
      <rect width="320" height="110" fill={`url(#${id})`} />
      {[0, 1, 2].map((i) => <circle key={i} cx={40 + next(260)} cy={next(110)} r={22 + next(46)} fill="#fff" opacity={0.08 + i * 0.03} />)}
      {[0, 1, 2].map((i) => <circle key={`r${i}`} cx={250} cy={20 + next(40)} r={18 + i * 17} fill="none" stroke="#fff" strokeOpacity={0.28 - i * 0.07} strokeWidth="2" />)}
      {Array.from({ length: 5 }, (_, i) => <rect key={`b${i}`} x={16 + i * 16} y={90 - next(40)} width="9" height="60" rx="4.5" fill="#fff" opacity="0.3" />)}
    </svg>
  );
}
