import { House, LayoutGrid } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Suspense, type ComponentType, type ReactNode } from "react";
import { IconLink } from "./icon-link";
import { LanguageSwitcher } from "./language-switcher";
import { Logo } from "./logo";
import { MobileMenu } from "./mobile-menu";
import { NavLink } from "./nav-link";

export type NavigationIcon = ComponentType<{
  className?: string;
  strokeWidth?: string | number;
  "aria-hidden"?: boolean;
}>;

export type NavigationItem = {
  href: string;
  label: string;
  /** The same label in the other language, reserves room for it. */
  otherLabel?: string;
  icon?: NavigationIcon;
};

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
    <header className="site-header sticky top-0 z-30 border-b border-border bg-background">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-card focus:p-3"
      >
        {t("skipToContent")}
      </a>
      {/* The focus ring is white here: a green one would not be seen. */}
      <div className="bg-primary text-primary-foreground [--ring:#fff]">
        <div className="page-container flex flex-wrap items-center pt-1.5 pb-2.5 min-[360px]:gap-x-3 lg:flex-nowrap lg:gap-x-6 lg:py-2 xl:gap-x-8">
          <Logo onGreen />
          <div className="order-last mt-1.5 w-full text-foreground lg:order-none lg:mt-0 lg:flex-1">
            {search}
          </div>
          <div className="ml-auto lg:ml-0">
            <Suspense fallback={<div className="h-11 w-26 xl:w-54" />}>
              <LanguageSwitcher onGreen />
            </Suspense>
          </div>
          {/* One set of links: a bar at the bottom of a phone, icons on desktop. */}
          <nav
            aria-label={t("shortcuts")}
            className="fixed inset-x-0 bottom-0 z-30 flex h-(--phone-bar) border-t border-border bg-background pb-[env(safe-area-inset-bottom)] text-foreground [--ring:var(--primary)] lg:static lg:h-auto lg:gap-1 lg:border-0 lg:bg-transparent lg:pb-0 lg:text-white lg:[--ring:#fff]"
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
              {[navigation, menuExtra].map((items, index) => (
                <ul
                  key={index}
                  className="grid gap-1 not-first:mt-4 not-first:border-t not-first:border-border not-first:pt-4"
                >
                  {items.map(({ href, label, icon: Icon }) => (
                    <li key={href}>
                      <NavLink
                        href={href}
                        className="flex min-h-12 items-center gap-3 rounded-sm px-3 text-base font-medium transition-colors hover:bg-accent aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground"
                      >
                        {Icon && (
                          <Icon
                            aria-hidden
                            className="size-5.5"
                            strokeWidth={1.75}
                          />
                        )}
                        {label}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              ))}
            </nav>
          </MobileMenu>
        </div>
      </div>
      <nav
        aria-label={t("navigation")}
        className="page-container hidden lg:block"
      >
        <ul className="nav-links -mx-3 flex justify-between py-1.5 font-medium">
          {navigation.map(({ href, label, otherLabel, icon: Icon }) => (
            <li key={href}>
              <NavLink
                href={href}
                className="relative isolate flex min-h-10 items-center justify-center gap-2 rounded-full px-3 whitespace-nowrap transition-colors hover:bg-accent hover:text-primary aria-[current=page]:text-primary-foreground xl:px-4"
              >
                <span
                  aria-hidden
                  className="nav-current absolute inset-0 -z-10 rounded-full bg-primary"
                />
                <span className="same-width" data-other={otherLabel}>
                  <span className="flex items-center gap-2">
                    {Icon && (
                      <Icon
                        aria-hidden
                        className="hidden size-5 xl:block"
                        strokeWidth={1.75}
                      />
                    )}
                    {label}
                  </span>
                </span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
