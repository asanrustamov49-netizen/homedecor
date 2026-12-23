import { ChevronRight } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { siteConfig } from "@/config/site";
import { Link } from "@/lib/i18n/navigation";

type Crumb = { href: string; label: string };
type BreadcrumbsProps = {
  items?: Crumb[];
  /** Shown only to search engines: visitors see this name in the heading. */
  current: Crumb;
};

/** The way back from the current page, also for the search results of Google. */
export function Breadcrumbs({ items = [], current }: BreadcrumbsProps) {
  const t = useTranslations("Navigation");
  const locale = useLocale();
  const path = [{ href: "", label: t("home") }, ...items];
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [...path, current].map(({ href, label }, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: label,
      item: `${siteConfig.url}/${locale}${href}`,
    })),
  };

  return (
    <nav aria-label={t("breadcrumbs")} className="mb-4 text-sm">
      <ol className="flex flex-wrap items-center gap-x-1.5">
        {path.map((item) => (
          <li key={item.href} className="flex items-center gap-1.5">
            <Link
              href={item.href || "/"}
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
      <script
        type="application/ld+json"
        // Names come from the admin area, "<" could close the script.
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
    </nav>
  );
}
