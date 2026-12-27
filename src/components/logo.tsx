// The AIVault logo, drawn as SVG. --ring changes with light and dark mode (see globals.css).
export function Logo({ className = "h-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 342 100" className={className} role="img" aria-label="AIVault">
      {/* outer ring, inner ring, glowing core */}
      <path fill="var(--ring)" d="M86.678 23.929 A45 45 0 1 1 76.071 13.322 L67.783 21.610 A33.5 33.5 0 1 0 78.390 32.217 Z" />
      <path fill="#2563EB" d="M28.504 63.718 A25.5 25.5 0 1 1 36.282 71.496 L41.029 66.749 A19 19 0 1 0 33.251 58.971 Z" />
      <circle cx="50" cy="50" r="11" fill="#06B6D4" />
      {/* the name, converted to shapes */}
      <g fill="var(--fg)" transform="translate(118 73) scale(0.06571)">
        <path transform="translate(0 0) scale(1 -1)" d="M21 0 221 700H411L610 0H499L453 165H179L133 0ZM206 265H426L324 633H308Z"/><path transform="translate(620 0) scale(1 -1)" d="M73 0V700H181V0Z"/><path transform="translate(862 0) scale(1 -1)" d="M216 0 21 700H133L303 68H316L485 700H597L403 0Z"/><path transform="translate(1436 0) scale(1 -1)" d="M229 -14Q176 -14 134.5 4.0Q93 22 68.5 57.0Q44 92 44 142Q44 193 68.5 226.5Q93 260 135.5 277.0Q178 294 232 294H382V326Q382 369 356.0 395.0Q330 421 276 421Q223 421 195.0 396.0Q167 371 158 331L62 362Q74 402 100.5 434.5Q127 467 171.0 487.0Q215 507 277 507Q373 507 428.0 458.0Q483 409 483 319V116Q483 86 511 86H553V0H476Q441 0 419.0 18.0Q397 36 397 67V70H382Q374 55 358.0 35.0Q342 15 311.0 0.5Q280 -14 229 -14ZM244 71Q306 71 344.0 106.5Q382 142 382 204V214H238Q197 214 172.0 196.5Q147 179 147 145Q147 111 173.0 91.0Q199 71 244 71Z"/><path transform="translate(1988 0) scale(1 -1)" d="M265 -9Q209 -9 165.0 16.0Q121 41 96.0 87.0Q71 133 71 197V493H174V204Q174 140 206.0 109.5Q238 79 295 79Q358 79 396.5 121.5Q435 164 435 244V493H538V0H437V74H421Q407 44 371.0 17.5Q335 -9 265 -9Z"/><path transform="translate(2590 0) scale(1 -1)" d="M76 0V700H179V0Z"/><path transform="translate(2834 0) scale(1 -1)" d="M261 0Q216 0 189.5 27.0Q163 54 163 99V406H27V493H163V656H266V493H413V406H266V117Q266 87 294 87H397V0Z"/>
      </g>
    </svg>
  );
}
