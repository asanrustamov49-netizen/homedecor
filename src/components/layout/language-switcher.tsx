"use client";

import { cn } from "cn";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { usePathname } from "@/lib/i18n/navigation";
import { routing } from "@/lib/i18n/routing";

const NAMES = {
  ru: { short: "Рус", full: "Русский" },
  ky: { short: "Кыр", full: "Кыргызча" },
} as const;

/** Both languages side by side: the filled half is the current one. */
export function LanguageSwitcher({ onGreen = false }: { onGreen?: boolean }) {
  const t = useTranslations("Header");
  const current = useLocale();
  const pathname = usePathname();
  const query = useSearchParams().toString();

  return (
    <nav
      aria-label={t("language")}
      className={cn(
        "flex rounded-full p-1 text-sm font-medium",
        onGreen ? "bg-footer/60" : "bg-accent",
      )}
    >
      {routing.locales.map((locale) => (
        // A full page load: <html lang> and all texts change together.
        <a
          key={locale}
          href={`/${locale}${pathname === "/" ? "" : pathname}${query ? `?${query}` : ""}`}
          hrefLang={locale}
          lang={locale}
          aria-current={locale === current ? "true" : undefined}
          className={cn(
            // The hit area is as tall as the whole switch.
            "relative grid h-9 min-w-11 place-items-center rounded-full px-2.5 transition-colors after:absolute after:inset-x-0 after:-inset-y-1 xl:px-4",
            locale === current
              ? onGreen
                ? "language-current bg-white text-primary"
                : "language-current bg-primary text-primary-foreground"
              : onGreen
                ? "text-white hover:bg-white/15"
                : "hover:bg-background",
          )}
        >
          <span aria-hidden className="xl:hidden">
            {NAMES[locale].short}
          </span>
          <span className="sr-only xl:not-sr-only">{NAMES[locale].full}</span>
        </a>
      ))}
    </nav>
  );
}
