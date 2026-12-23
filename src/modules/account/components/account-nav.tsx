"use client";

import { cn } from "cn";
import { Heart, House, Package, UserRound } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/lib/i18n/navigation";

const LINKS = [
  { href: "/account", label: "overview", Icon: House },
  { href: "/account/orders", label: "orders", Icon: Package },
  { href: "/favorites", label: "favorites", Icon: Heart },
  { href: "/account/profile", label: "profile", Icon: UserRound },
] as const;

function isCurrent(pathname: string, href: string) {
  return (
    pathname === href ||
    (href !== "/account" && pathname.startsWith(`${href}/`))
  );
}

export function AccountNav() {
  const t = useTranslations("Account");
  const pathname = usePathname();

  return (
    <nav aria-label={t("title")}>
      <ul className="grid grid-cols-4 gap-1 lg:grid-cols-1">
        {LINKS.map(({ href, label, Icon }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={isCurrent(pathname, href) ? "page" : undefined}
              className={cn(
                "grid min-h-14 content-center justify-items-center gap-1 rounded-md text-xs transition-colors sm:text-sm lg:flex lg:min-h-11 lg:items-center lg:justify-start lg:gap-3 lg:px-3 lg:text-base",
                isCurrent(pathname, href)
                  ? "bg-accent font-medium text-primary"
                  : "hover:bg-secondary",
              )}
            >
              <Icon aria-hidden className="size-5" strokeWidth={1.75} />
              {t(label)}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
