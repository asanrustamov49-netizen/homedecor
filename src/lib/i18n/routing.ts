import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["ru", "ky"],
  defaultLocale: "ru",
  localePrefix: "always",
  // "/" always opens the Russian version, regardless of browser settings.
  localeDetection: false,
});
