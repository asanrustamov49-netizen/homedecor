import { getLocale, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { listCategories } from "@/modules/catalog/categories";

/** Shared frame of the storefront, sign-in and account pages. */
export async function SiteShell({ children }: { children: ReactNode }) {
  const [t, locale, categories] = await Promise.all([
    getTranslations("Navigation"),
    getLocale(),
    listCategories(),
  ]);
  const categoryLinks = categories
    .filter((category) => category.parentId === null)
    .map((category) => ({
      href: `/catalog/${category.slug}`,
      label: category.name[locale],
    }));

  return (
    <>
      <Header
        navigation={[
          { href: "/catalog", label: t("catalog") },
          ...categoryLinks.slice(0, 4),
        ]}
      />
      <main id="content" tabIndex={-1} className="min-h-[60vh] outline-none">
        {children}
      </main>
      <Footer
        columns={[{ title: t("catalog"), items: categoryLinks }]}
      />
    </>
  );
}
