import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "AIVault: The Play Store for AI";

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 90, color: "white", background: "linear-gradient(135deg,#4f46e5,#6d28d9,#0e7490)" }}>
        <div style={{ fontSize: 120, fontWeight: 700 }}>AIVault</div>
        <div style={{ fontSize: 48 }}>The Play Store for AI.</div>
      </div>
    ),
    size,
  );
}
