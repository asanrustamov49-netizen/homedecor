import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

const PRIVATE_PAGES = [
  "account",
  "admin",
  "cart",
  "checkout",
  "favorites",
  "forgot-password",
  "login",
  "register",
  "reset-password",
  "search",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", ...PRIVATE_PAGES.map((page) => `/*/${page}`)],
    },
    sitemap: `${siteConfig.url}/sitemap.xml`,
  };
}
