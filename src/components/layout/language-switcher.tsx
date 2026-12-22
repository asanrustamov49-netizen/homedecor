"use client";

import { cn } from "cn";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { usePathname } from "@/lib/i18n/navigation";
import { routing } from "@/lib/i18n/routing";

const LANGUAGE_NAMES = { ru: "Русский", ky: "Кыргызча" } as const;
const SHORT_NAMES = { ru: "Рус", ky: "Кыр" } as const;

export function LanguageSwitcher() {
  const t = useTranslations("Header");
  const current = useLocale();
  const pathname = usePathname();
  const query = useSearchParams().toString();

  return (
    <nav aria-label={t("language")} className="flex text-sm">
      {routing.locales.map((locale) => (
        // A full page load: <html lang> and all texts change together.
        <a
          key={locale}
          href={`/${locale}${pathname === "/" ? "" : pathname}${query ? `?${query}` : ""}`}
          hrefLang={locale}
          lang={locale}
          aria-label={LANGUAGE_NAMES[locale]}
          aria-current={locale === current ? "true" : undefined}
          className={cn(
            "grid min-h-11 min-w-10 place-items-center px-1.5 underline-offset-4 hover:underline",
            locale === current
              ? "font-medium underline"
              : "text-muted-foreground",
          )}
        >
          {SHORT_NAMES[locale]}
        </a>
      ))}
    </nav>
  );
}
