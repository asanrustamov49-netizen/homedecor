import type { Metadata } from "next";
import { Store } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Suspense, type ReactNode } from "react";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { Logo } from "@/components/layout/logo";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@/lib/i18n/navigation";
import { AdminNav } from "@/modules/admin/components/admin-nav";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Admin");
  return { title: t("title"), robots: { index: false } };
}

/** Every page checks the role itself: a layout does not protect its pages. */
export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const t = await getTranslations("Admin");

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-border bg-background">
        <div className="page-container flex flex-wrap items-center gap-x-2 gap-y-1 py-2 lg:gap-x-8">
          <Logo />
          <div className="ml-auto flex items-center gap-1 sm:gap-2 lg:order-last">
            <Link
              href="/"
              data-hint={t("toShopHint")}
              className="flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full px-2 text-sm hover:bg-accent"
            >
              <Store aria-hidden className="size-5" strokeWidth={1.75} />
              <span className="max-sm:sr-only">{t("toShop")}</span>
            </Link>
            <Suspense fallback={<div className="h-11 w-20" />}>
              <LanguageSwitcher />
            </Suspense>
          </div>
          <div className="w-full min-w-0 lg:w-auto">
            <Suspense fallback={<div className="h-14 lg:h-11" />}>
              <AdminNav />
            </Suspense>
          </div>
        </div>
      </header>
      <main
        id="content"
        tabIndex={-1}
        className="page-container py-6 outline-none lg:py-10"
      >
        <Suspense fallback={<Skeleton className="h-96" />}>{children}</Suspense>
      </main>
    </>
  );
}
