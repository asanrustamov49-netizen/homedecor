"use client";

import { cn } from "cn";
import { Armchair, ChartColumn, FolderTree, Package } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/lib/i18n/navigation";

const LINKS = [
  { href: "/admin", label: "summary", Icon: ChartColumn },
  { href: "/admin/orders", label: "orders", Icon: Package },
  { href: "/admin/products", label: "products", Icon: Armchair },
  { href: "/admin/categories", label: "categories", Icon: FolderTree },
] as const;

export function AdminNav() {
  const t = useTranslations("Admin");
  const pathname = usePathname();

  return (
    <nav aria-label={t("title")}>
      <ul className="grid grid-cols-4 gap-1 lg:flex">
        {LINKS.map(({ href, label, Icon }) => {
          const isCurrent =
            pathname === href ||
            (href !== "/admin" && pathname.startsWith(`${href}/`));
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={isCurrent ? "page" : undefined}
                className={cn(
                  "grid min-h-14 content-center justify-items-center gap-1 rounded-md text-xs transition-colors sm:text-sm lg:flex lg:min-h-11 lg:items-center lg:gap-2 lg:px-4",
                  isCurrent
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-accent",
                )}
              >
                <Icon aria-hidden className="size-5" strokeWidth={1.75} />
                {t(label)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
