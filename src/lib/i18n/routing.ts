import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["ru", "ky"],
  defaultLocale: "ru",
  localePrefix: "always",
  // "/" always opens the Russian version, regardless of browser settings.
  localeDetection: false,
  // Pages name their translations themselves, see alternates.ts. The header
  // would also list private and missing pages.
  alternateLinks: false,
});
