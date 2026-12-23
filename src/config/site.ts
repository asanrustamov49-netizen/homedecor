/**
 * The public address goes into canonical links, the sitemap and letters.
 * Vercel provides its own, so a forgotten variable cannot send search engines
 * to localhost.
 */
function getSiteUrl(): string {
  const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const url =
    process.env.NEXT_PUBLIC_APP_URL ||
    (vercelHost ? `https://${vercelHost}` : "http://localhost:3000");
  return url.replace(/\/+$/, "");
}

export const siteConfig = {
  name: "HomeDecor",
  url: getSiteUrl(),
  repository: "https://github.com/asanrustamov49-netizen/homedecor",
} as const;
