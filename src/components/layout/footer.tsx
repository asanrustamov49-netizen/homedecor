import { ArrowUp, type LucideIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/lib/i18n/navigation";
import type { NavigationItem } from "./header";
import { Logo } from "./logo";

type FooterProps = {
  /** What a buyer asks first: delivery, payment, order status. */
  facts: { icon: LucideIcon; title: string; text: string }[];
  columns: { title: string; items: NavigationItem[] }[];
};

export async function Footer({ facts, columns }: FooterProps) {
  const t = await getTranslations("Footer");

  return (
    <footer className="site-footer mt-24 bg-footer text-footer-foreground [--ring:#fff]">
      <div className="bg-primary">
        <ul className="page-container grid gap-5 py-7 md:grid-cols-3 md:gap-8 lg:py-9">
          {facts.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex items-start gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-white text-primary">
                <Icon aria-hidden className="size-6" strokeWidth={1.75} />
              </span>
              <div>
                <p className="font-display text-lg font-semibold">{title}</p>
                <p className="text-sm">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <div className="page-container grid grid-cols-2 gap-x-6 gap-y-10 py-12 lg:grid-cols-[2fr_repeat(3,1fr)] lg:py-16">
        <div className="col-span-2 grid content-start justify-items-start gap-4 lg:col-span-1">
          <Logo onGreen />
          <p className="max-w-xs text-white/85">{t("tagline")}</p>
        </div>
        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <p className="mb-3 font-display text-lg font-semibold">
              {column.title}
            </p>
            <ul className="grid">
              {column.items.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="flex min-h-11 items-center text-white/85 underline-offset-4 transition-colors hover:text-white hover:underline lg:min-h-9"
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
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t border-white/20 py-5 text-sm">
          <p className="text-white/85">{t("demo")}</p>
          <a
            href="#content"
            className="flex min-h-11 items-center gap-2 rounded-full border border-white/50 px-5 font-medium transition-colors hover:bg-white hover:text-primary"
          >
            <ArrowUp aria-hidden className="size-4" strokeWidth={2} />
            {t("toTop")}
          </a>
        </div>
      </div>
    </footer>
  );
}
