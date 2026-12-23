import { getTranslations } from "next-intl/server";
import { Suspense, type ReactNode } from "react";
import { Link } from "@/lib/i18n/navigation";
import { LanguageSwitcher } from "./language-switcher";
import { Logo } from "./logo";
import { MobileMenu } from "./mobile-menu";
import { SearchForm } from "./search-form";

export type NavigationItem = { href: string; label: string };

type HeaderProps = { navigation: NavigationItem[]; actions?: ReactNode };

export async function Header({ navigation, actions }: HeaderProps) {
  const t = await getTranslations("Header");
  const languageSwitcher = (
    <Suspense fallback={<div className="h-11 w-22" />}>
      <LanguageSwitcher />
    </Suspense>
  );

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-card focus:p-3"
      >
        {t("skipToContent")}
      </a>
      <div className="page-container flex min-h-18 items-center gap-2 lg:gap-8">
        <Logo />
        <nav aria-label={t("navigation")} className="hidden lg:block">
          <ul className="flex gap-6 text-sm font-medium">
            {navigation.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="whitespace-nowrap decoration-2 underline-offset-8 hover:text-primary hover:underline"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <SearchForm className="ml-auto hidden w-full max-w-64 lg:block" />
        <div className="ml-auto flex items-center lg:ml-0">
          <div className="hidden lg:block">{languageSwitcher}</div>
          {actions}
          <MobileMenu>
            <SearchForm />
            <nav aria-label={t("navigation")}>
              <ul className="grid text-lg">
                {navigation.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="block py-2.5">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            {languageSwitcher}
          </MobileMenu>
        </div>
      </div>
    </header>
  );
}
