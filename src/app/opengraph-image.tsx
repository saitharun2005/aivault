import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "AIVault: The Play Store for AI";

// The picture shown when someone shares a link to the site.
export default async function Image() {
  const logo = await readFile(path.join(process.cwd(), "public/brand/social.png"));
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 40, color: "#cbd5e1", background: "#020617" }}>
        <img src={`data:image/png;base64,${logo.toString("base64")}`} width="900" height="263" alt="" />
        <div style={{ fontSize: 44 }}>The Play Store for AI.</div>
      </div>
    ),
    size,
  );
}
