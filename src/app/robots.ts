import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { routing } from "@/lib/i18n/routing";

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
      disallow: [
        "/api/",
        ...routing.locales.flatMap((locale) =>
          PRIVATE_PAGES.map((page) => `/${locale}/${page}`),
        ),
      ],
    },
    sitemap: `${siteConfig.url}/sitemap.xml`,
  };
}
