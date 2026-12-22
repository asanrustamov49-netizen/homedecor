import type { Metadata } from "next";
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
      <header className="border-b border-border">
        <div className="page-container flex flex-wrap items-center gap-x-8 py-2">
          <Logo />
          <div className="ml-auto flex items-center gap-2 lg:order-last">
            <Link
              href="/"
              className="flex min-h-11 items-center px-2 text-sm underline-offset-4 hover:underline"
            >
              {t("toShop")}
            </Link>
            <Suspense fallback={<div className="h-11 w-20" />}>
              <LanguageSwitcher />
            </Suspense>
          </div>
          <div className="w-full min-w-0 lg:w-auto">
            <Suspense fallback={<div className="h-11" />}>
              <AdminNav />
            </Suspense>
          </div>
        </div>
      </header>
      <main
        id="content"
        tabIndex={-1}
        className="page-container py-10 outline-none"
      >
        <Suspense fallback={<Skeleton className="h-96" />}>{children}</Suspense>
      </main>
    </>
  );
}
