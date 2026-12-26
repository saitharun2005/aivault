/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: { inlineCss: true }, // no render-blocking stylesheet
  images: {
    // Allow optimised images uploaded to Firebase Storage.
    remotePatterns: [{ protocol: "https", hostname: "firebasestorage.googleapis.com" }],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
    ];
  },
};
export default nextConfig;
