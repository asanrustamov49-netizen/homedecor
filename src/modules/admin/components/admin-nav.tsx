"use client";

import { cn } from "cn";
import { Armchair, ChartColumn, FolderTree, Package } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Link, usePathname } from "@/lib/i18n/navigation";

const LINKS = [
  { href: "/admin", label: "summary", Icon: ChartColumn },
  { href: "/admin/orders", label: "orders", Icon: Package },
  { href: "/admin/products", label: "products", Icon: Armchair },
  { href: "/admin/categories", label: "categories", Icon: FolderTree },
] as const;

export function AdminNav({ newOrders }: { newOrders: ReactNode }) {
  const t = useTranslations("Admin");
  const pathname = usePathname();

  return (
    <nav aria-label={t("title")}>
      <ul className="grid grid-cols-4 gap-1 lg:grid-cols-1">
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
                  "relative grid min-h-14 content-center justify-items-center gap-1 rounded-md text-xs transition-colors sm:text-sm lg:flex lg:min-h-11 lg:items-center lg:gap-3 lg:px-3 lg:text-base",
                  isCurrent
                    ? "bg-white font-medium text-primary"
                    : "hover:bg-white/15",
                )}
              >
                <Icon aria-hidden className="size-5" strokeWidth={1.75} />
                {t(label)}
                {label === "orders" && newOrders}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
