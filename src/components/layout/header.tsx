import { House, LayoutGrid } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Suspense, type ReactNode } from "react";
import { IconLink } from "./icon-link";
import { LanguageSwitcher } from "./language-switcher";
import { Logo } from "./logo";
import { MobileMenu } from "./mobile-menu";
import { NavLink } from "./nav-link";

export type NavigationItem = { href: string; label: string };

type HeaderProps = {
  navigation: NavigationItem[];
  /** Links that only the phone menu has room for. */
  menuExtra: NavigationItem[];
  search: ReactNode;
  actions: ReactNode;
};

export async function Header({
  navigation,
  menuExtra,
  search,
  actions,
}: HeaderProps) {
  const t = await getTranslations("Header");

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-card focus:p-3"
      >
        {t("skipToContent")}
      </a>
      <div className="page-container flex flex-wrap items-center pt-1 pb-2 min-[360px]:gap-x-3 lg:flex-nowrap lg:gap-x-8 lg:py-1.5">
        <Logo />
        <div className="order-last w-full lg:order-none lg:flex-1">
          {search}
        </div>
        <div className="ml-auto lg:ml-0">
          <Suspense fallback={<div className="h-11 w-22" />}>
            <LanguageSwitcher />
          </Suspense>
        </div>
        {/* One set of links: a bar at the bottom of a phone, icons on desktop. */}
        <nav
          aria-label={t("shortcuts")}
          className="fixed inset-x-0 bottom-0 z-30 flex h-(--phone-bar) border-t border-border bg-background pb-[env(safe-area-inset-bottom)] lg:static lg:h-auto lg:border-0 lg:pb-0"
        >
          <IconLink
            href="/"
            caption={t("home")}
            icon={House}
            className="lg:hidden"
          />
          <IconLink
            href="/catalog"
            caption={t("catalog")}
            icon={LayoutGrid}
            withChildren
            className="lg:hidden"
          />
          {actions}
        </nav>
        <MobileMenu>
          <nav aria-label={t("navigation")}>
            <ul className="grid text-lg">
              {[...navigation, ...menuExtra].map((item) => (
                <li key={item.href}>
                  <NavLink
                    href={item.href}
                    className="block py-2.5 aria-[current=page]:font-semibold aria-[current=page]:text-primary"
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </MobileMenu>
      </div>
      <nav
        aria-label={t("navigation")}
        className="page-container hidden lg:block"
      >
        <ul className="-mx-3 flex text-base font-medium">
          {navigation.map((item) => (
            <li key={item.href}>
              <NavLink
                href={item.href}
                className="flex min-h-11 items-center border-b-3 border-transparent px-3 whitespace-nowrap transition-colors hover:text-primary aria-[current=page]:border-primary aria-[current=page]:text-primary"
              >
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
