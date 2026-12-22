import { getLocale, getTranslations } from "next-intl/server";
import { Suspense, type ReactNode } from "react";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { AccountLink } from "@/modules/auth/components/account-link";
import { CartLink } from "@/modules/cart/components/cart-link";
import { listCategories } from "@/modules/catalog/categories";
import { FavoritesLink } from "@/modules/favorites/components/favorites-link";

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
        actions={
          <>
            <FavoritesLink />
            <Suspense fallback={<div className="size-11" />}>
              <AccountLink />
            </Suspense>
            <CartLink />
          </>
        }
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
