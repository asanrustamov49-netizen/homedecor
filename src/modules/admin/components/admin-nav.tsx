"use client";

import { cn } from "cn";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/lib/i18n/navigation";

const LINKS = [
  { href: "/admin", label: "summary" },
  { href: "/admin/orders", label: "orders" },
  { href: "/admin/products", label: "products" },
  { href: "/admin/categories", label: "categories" },
] as const;

export function AdminNav() {
  const t = useTranslations("Admin");
  const pathname = usePathname();

  return (
    <nav aria-label={t("title")} className="overflow-x-auto">
      <ul className="flex gap-1">
        {LINKS.map(({ href, label }) => {
          const isCurrent =
            pathname === href ||
            (href !== "/admin" && pathname.startsWith(`${href}/`));
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={isCurrent ? "page" : undefined}
                className={cn(
                  "flex min-h-11 items-center px-3 text-sm whitespace-nowrap underline-offset-8 hover:underline",
                  isCurrent && "font-medium underline",
                )}
              >
                {t(label)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
