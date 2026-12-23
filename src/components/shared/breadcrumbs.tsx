import { ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/lib/i18n/navigation";

type BreadcrumbsProps = { items: { href: string; label: string }[] };

/** The way back from the current page. Its own name is in the heading. */
export function Breadcrumbs({ items }: BreadcrumbsProps) {
  const t = useTranslations("Navigation");

  return (
    <nav aria-label={t("breadcrumbs")} className="mb-4 text-sm">
      <ol className="flex flex-wrap items-center gap-x-1.5">
        {[{ href: "/", label: t("home") }, ...items].map((item) => (
          <li key={item.href} className="flex items-center gap-1.5">
            <Link
              href={item.href}
              className="flex min-h-9 items-center text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              {item.label}
            </Link>
            <ChevronRight
              aria-hidden
              className="size-4 text-muted-foreground"
              strokeWidth={1.75}
            />
          </li>
        ))}
      </ol>
    </nav>
  );
}
