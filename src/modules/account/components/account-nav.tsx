"use client";

import { cn } from "cn";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/lib/i18n/navigation";

const LINKS = [
  { href: "/account", label: "overview" },
  { href: "/account/profile", label: "profile" },
] as const;

export function AccountNav() {
  const t = useTranslations("Account");
  const pathname = usePathname();

  return (
    <nav aria-label={t("title")}>
      <ul className="flex gap-2 overflow-x-auto lg:grid">
        {LINKS.map(({ href, label }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              className={cn(
                "flex min-h-11 items-center rounded-sm px-4 text-sm whitespace-nowrap",
                pathname === href
                  ? "bg-primary text-primary-foreground"
                  : "hover:bg-accent",
              )}
            >
              {t(label)}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
