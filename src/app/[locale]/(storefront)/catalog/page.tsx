import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import {
  CatalogResults,
  CatalogResultsSkeleton,
} from "@/modules/catalog/components/catalog-results";
import { getAlternates } from "@/lib/i18n/alternates";
import { CategoryNav } from "@/modules/catalog/components/category-nav";

export async function generateMetadata(): Promise<Metadata> {
  const [t, locale] = await Promise.all([
    getTranslations("Catalog"),
    getLocale(),
  ]);
  return {
    title: t("title"),
    description: t("description"),
    alternates: getAlternates(locale, "/catalog"),
  };
}

export default async function CatalogPage({
  searchParams,
}: PageProps<"/[locale]/catalog">) {
  const t = await getTranslations("Catalog");

  return (
    <div className="page-container py-6 lg:py-8">
      <Breadcrumbs current={{ href: "/catalog", label: t("title") }} />
      <h1 className="text-3xl lg:text-5xl">{t("title")}</h1>
      <p className="mt-3 hidden max-w-3xl text-muted-foreground sm:block">
        {t("description")}
      </p>
      <CategoryNav />
      <Suspense fallback={<CatalogResultsSkeleton />}>
        <CatalogResults basePath="/catalog" searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
