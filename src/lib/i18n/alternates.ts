import type { Metadata } from "next";
import type { Locale } from "./localized";
import { routing } from "./routing";

/** The main address of a page and its translations, for search engines. */
export function getAlternates(
  locale: Locale,
  path: string,
): NonNullable<Metadata["alternates"]> {
  return {
    canonical: `/${locale}${path}`,
    languages: {
      ...Object.fromEntries(routing.locales.map((l) => [l, `/${l}${path}`])),
      "x-default": `/${routing.defaultLocale}${path}`,
    },
  };
}
