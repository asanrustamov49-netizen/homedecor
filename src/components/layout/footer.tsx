import { getTranslations } from "next-intl/server";
import { siteConfig } from "@/config/site";
import { Link } from "@/lib/i18n/navigation";
import type { NavigationItem } from "./header";

type FooterProps = {
  columns: { title: string; items: NavigationItem[] }[];
};

export async function Footer({ columns }: FooterProps) {
  const t = await getTranslations("Footer");

  return (
    <footer className="site-footer mt-24 bg-footer text-footer-foreground">
      <div className="page-container grid gap-10 py-14 md:grid-cols-[2fr_repeat(3,1fr)]">
        <div className="grid content-start gap-3">
          <p className="font-display text-xl">{siteConfig.name}</p>
          <p className="max-w-xs text-sm opacity-80">{t("tagline")}</p>
        </div>
        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <p className="mb-3 text-sm opacity-80">{column.title}</p>
            <ul className="grid gap-1 text-sm">
              {column.items.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-block py-1 underline-offset-4 hover:underline"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="page-container">
        <p className="border-t border-footer-foreground/15 py-5 text-sm opacity-80">
          {t("demo")}
        </p>
      </div>
    </footer>
  );
}
