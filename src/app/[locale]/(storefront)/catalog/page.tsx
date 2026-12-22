import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import {
  CatalogResults,
  CatalogResultsSkeleton,
} from "@/modules/catalog/components/catalog-results";
import { CategoryNav } from "@/modules/catalog/components/category-nav";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Catalog");
  return { title: t("title"), description: t("description") };
}

export default async function CatalogPage({
  searchParams,
}: PageProps<"/[locale]/catalog">) {
  const t = await getTranslations("Catalog");

  return (
    <div className="page-container py-10 lg:py-14">
      <h1 className="text-4xl lg:text-5xl">{t("title")}</h1>
      <p className="mt-3 max-w-xl text-muted-foreground">{t("description")}</p>
      <CategoryNav />
      <Suspense fallback={<CatalogResultsSkeleton />}>
        <CatalogResults basePath="/catalog" searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
