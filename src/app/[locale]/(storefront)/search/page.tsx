import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import {
  CatalogResults,
  CatalogResultsSkeleton,
} from "@/modules/catalog/components/catalog-results";
import { parseFiltersLeniently } from "@/modules/catalog/filters";

type SearchPageProps = PageProps<"/[locale]/search">;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Search");
  return { title: t("title"), robots: { index: false } };
}

async function SearchContent({ searchParams }: SearchPageProps) {
  const [t, params] = await Promise.all([
    getTranslations("Search"),
    searchParams,
  ]);
  const { q } = parseFiltersLeniently(params);

  return (
    <>
      <h1 className="mb-8 text-3xl lg:text-5xl">
        {q ? t("titleFor", { query: q }) : t("title")}
      </h1>
      {q ? (
        <CatalogResults basePath="/search" searchParams={searchParams} />
      ) : (
        <EmptyState title={t("emptyTitle")} text={t("emptyText")} />
      )}
    </>
  );
}

export default function SearchPage(props: SearchPageProps) {
  return (
    <div className="page-container py-6 lg:py-8">
      <Suspense fallback={<CatalogResultsSkeleton />}>
        <SearchContent {...props} />
      </Suspense>
    </div>
  );
}
