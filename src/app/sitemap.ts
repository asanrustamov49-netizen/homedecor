import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { routing } from "@/lib/i18n/routing";
import { listCategories } from "@/modules/catalog/categories";
import { INFO_PAGES } from "@/modules/info/content";
import { listProductSlugs } from "@/modules/product/product";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, productSlugs] = await Promise.all([
    listCategories(),
    listProductSlugs(),
  ]);
  const paths = [
    "",
    "/catalog",
    ...categories.map(({ slug }) => `/catalog/${slug}`),
    ...productSlugs.map((slug) => `/product/${slug}`),
    ...INFO_PAGES.map((name) => `/${name}`),
  ];

  return paths.flatMap((path) => {
    const languages = Object.fromEntries(
      routing.locales.map((locale) => [
        locale,
        `${siteConfig.url}/${locale}${path}`,
      ]),
    );
    return routing.locales.map((locale) => ({
      url: languages[locale],
      alternates: { languages },
    }));
  });
}
