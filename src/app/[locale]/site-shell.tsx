import { Banknote, LayoutGrid, PackageCheck, Truck } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { Suspense, type ReactNode } from "react";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { formatPrice } from "@/lib/utils/price";
import { AccountLink } from "@/modules/auth/components/account-link";
import { CartLink } from "@/modules/cart/components/cart-link";
import { listCategories } from "@/modules/catalog/categories";
import { CATEGORY_ICONS } from "@/modules/catalog/category-icons";
import { ProductSearch } from "@/modules/catalog/components/product-search";
import { FavoritesLink } from "@/modules/favorites/components/favorites-link";
import { INFO_CONTENT, INFO_PAGES } from "@/modules/info/content";
import { getDeliveryCost } from "@/modules/orders/delivery";

/** Shared frame of the storefront, sign-in and account pages. */
export async function SiteShell({ children }: { children: ReactNode }) {
  const [t, footer, locale, categories] = await Promise.all([
    getTranslations("Navigation"),
    getTranslations("Footer"),
    getLocale(),
    listCategories(),
  ]);
  const otherLocale = locale === "ru" ? "ky" : "ru";
  const otherNavigation = await getTranslations({
    locale: otherLocale,
    namespace: "Navigation",
  });
  const topCategories = categories.filter(({ parentId }) => parentId === null);
  const categoryLinks = topCategories.map((category) => ({
    slug: category.slug,
    href: `/catalog/${category.slug}`,
    label: category.name[locale],
  }));

  const infoLinks = INFO_PAGES.map((name) => ({
    href: `/${name}`,
    label: INFO_CONTENT[name][locale].title,
  }));

  return (
    <>
      <Header
        navigation={[
          {
            href: "/catalog",
            label: t("allProducts"),
            otherLabel: otherNavigation("allProducts"),
            icon: LayoutGrid,
          },
          ...categoryLinks.map((link, index) => ({
            ...link,
            otherLabel: topCategories[index].name[otherLocale],
            icon: CATEGORY_ICONS[topCategories[index].slug],
          })),
        ]}
        menuExtra={infoLinks}
        search={<ProductSearch categories={categoryLinks} />}
        actions={
          <>
            <FavoritesLink />
            <Suspense fallback={<div className="min-h-14 flex-1 lg:w-18" />}>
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
        facts={[
          {
            icon: Truck,
            title: footer("deliveryTitle"),
            text: footer("deliveryText", {
              bishkek: formatPrice(getDeliveryCost("bishkek")),
              regions: formatPrice(getDeliveryCost("regions")),
            }),
          },
          {
            icon: Banknote,
            title: footer("paymentTitle"),
            text: footer("paymentText"),
          },
          {
            icon: PackageCheck,
            title: footer("statusTitle"),
            text: footer("statusText"),
          },
        ]}
        columns={[
          { title: t("catalog"), items: categoryLinks },
          {
            title: footer("customer"),
            items: [
              { href: "/account/orders", label: footer("orders") },
              { href: "/favorites", label: footer("favorites") },
              { href: "/account", label: footer("account") },
            ],
          },
          {
            title: t("information"),
            items: infoLinks,
          },
        ]}
      />
    </>
  );
}
