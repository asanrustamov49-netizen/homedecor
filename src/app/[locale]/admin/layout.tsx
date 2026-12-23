import type { Metadata } from "next";
import { Store } from "lucide-react";
import { NextIntlClientProvider } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Suspense, type ReactNode } from "react";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { Logo } from "@/components/layout/logo";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@/lib/i18n/navigation";
import { AdminNav } from "@/modules/admin/components/admin-nav";
import { LogoutButton } from "@/modules/auth/components/logout-button";
import { NewOrdersCount } from "@/modules/orders/components/new-orders-count";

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
    <NextIntlClientProvider>
      <div className="min-h-dvh bg-secondary lg:grid lg:grid-cols-[16rem_minmax(0,1fr)] lg:items-start">
        {/* A bar at the top of a phone and a sidebar on a computer. */}
        <header className="sticky top-0 z-30 flex flex-wrap items-center gap-x-2 gap-y-1 bg-primary px-5 py-2 text-white [--ring:#fff] lg:h-dvh lg:flex-col lg:flex-nowrap lg:items-stretch lg:gap-6 lg:overflow-y-auto lg:p-4">
          <div className="lg:px-3 lg:pt-3">
            <Logo onGreen />
            <p className="mt-1 text-sm text-white/80 max-lg:hidden">
              {t("title")}
            </p>
          </div>
          <div className="w-full max-lg:order-last">
            <Suspense fallback={<div className="h-14 lg:h-50" />}>
              <AdminNav
                newOrders={
                  <Suspense fallback={null}>
                    <NewOrdersCount />
                  </Suspense>
                }
              />
            </Suspense>
          </div>
          <div className="ml-auto flex items-center gap-1 sm:gap-2 lg:mt-auto lg:ml-0 lg:grid lg:gap-3">
            <Link
              href="/"
              data-hint={t("toShopHint")}
              className="flex min-h-11 min-w-11 items-center justify-center gap-3 rounded-md px-2 text-sm transition-colors hover:bg-white/15 lg:justify-start lg:px-3"
            >
              <Store aria-hidden className="size-5" strokeWidth={1.75} />
              <span className="max-sm:sr-only">{t("toShop")}</span>
            </Link>
            <div className="lg:justify-self-start">
              <Suspense fallback={<div className="h-11 w-26" />}>
                <LanguageSwitcher onGreen />
              </Suspense>
            </div>
            <div className="max-lg:hidden">
              <LogoutButton
                variant="ghost"
                className="justify-start gap-3 rounded-md px-3 font-normal hover:bg-white/15"
              />
            </div>
          </div>
        </header>
        <main
          id="content"
          tabIndex={-1}
          className="mx-auto w-full max-w-6xl px-5 py-6 outline-none lg:px-8 lg:py-10"
        >
          <Suspense fallback={<Skeleton className="h-96" />}>
            {children}
          </Suspense>
        </main>
      </div>
    </NextIntlClientProvider>
  );
}
