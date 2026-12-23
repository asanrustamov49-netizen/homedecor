import { cn } from "cn";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/lib/i18n/navigation";
import { listCategories } from "../categories";

export async function CategoryNav({ current }: { current?: string }) {
  const [t, locale, categories] = await Promise.all([
    getTranslations("Catalog"),
    getLocale(),
    listCategories(),
  ]);
  const links = [
    { slug: undefined, href: "/catalog", label: t("allProducts") },
    ...categories.map((category) => ({
      slug: category.slug,
      href: `/catalog/${category.slug}`,
      label: category.name[locale],
    })),
  ];

  return (
    <nav
      aria-label={t("categories")}
      className="-mx-5 my-8 overflow-x-auto border-b border-border px-5 pb-6 lg:mx-0 lg:mb-10 lg:px-0"
    >
      <ul className="flex gap-2">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              aria-current={link.slug === current ? "page" : undefined}
              className={cn(
                "flex min-h-11 items-center rounded-full border px-4 text-sm whitespace-nowrap transition-colors",
                link.slug === current
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card hover:bg-accent",
              )}
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
