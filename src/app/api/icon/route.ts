// Serves tool icons from our own address so browsers and Vercel can keep them.
// Only two fixed services are ever contacted.
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const host = params.get("host") ?? "";
  const owner = params.get("owner") ?? "";
  const source = /^[A-Za-z0-9-]{1,39}$/.test(owner)
    ? `https://github.com/${owner}.png?size=96`
    : /^[a-z0-9.-]{3,100}$/i.test(host) && host.includes(".")
      ? `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64`
      : null;
  if (!source) return new Response(null, { status: 400 });

  const failed = () => new Response(null, { status: 404, headers: { "Cache-Control": "public, max-age=3600, s-maxage=3600" } });
  try {
    const icon = await fetch(source, { signal: AbortSignal.timeout(5000) });
    const type = icon.headers.get("content-type") ?? "";
    // Google answers 404 with a plain globe when a site has no icon. SVG is refused.
    if (!icon.ok || !/^image\/(png|jpe?g|gif|webp|x-icon|vnd\.microsoft\.icon)/.test(type)) return failed();
    return new Response(await icon.arrayBuffer(), {
      headers: { "Content-Type": type, "Cache-Control": "public, max-age=604800, s-maxage=2592000, stale-while-revalidate=604800" },
    });
  } catch {
    return failed();
  }
}
