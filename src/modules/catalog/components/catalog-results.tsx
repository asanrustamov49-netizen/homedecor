import { getLocale, getTranslations } from "next-intl/server";
import { EmptyState } from "@/components/shared/empty-state";
import { Pagination } from "@/components/shared/pagination";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@/lib/i18n/navigation";
import { parseFiltersLeniently, type RawSearchParams } from "../filters";
import { listCategories } from "../categories";
import { catalogHref } from "../href";
import { listFilterOptions, listProducts } from "../products";
import { ActiveFilters } from "./active-filters";
import { FilterForm } from "./filter-form";
import { ProductGrid, ProductGridSkeleton } from "./product-grid";

type CatalogResultsProps = {
  basePath: string;
  category?: string;
  searchParams: Promise<RawSearchParams>;
};

export async function CatalogResults({
  basePath,
  category,
  searchParams,
}: CatalogResultsProps) {
  const params = await searchParams;
  const filters = { ...parseFiltersLeniently(params), category };
  const [t, locale, categories, options, result] = await Promise.all([
    getTranslations("Catalog"),
    getLocale(),
    listCategories(),
    listFilterOptions(filters),
    listProducts(filters),
  ]);

  return (
    <div className="grid gap-6 pt-6 lg:grid-cols-[15rem_1fr] lg:gap-12 lg:pt-8">
      <FilterForm filters={filters} options={options} total={result.total} />
      <section aria-label={t("results")}>
        <h2 className="sr-only">{t("results")}</h2>
        <p role="status" className="mb-4 font-medium">
          {t("found", { count: result.total })}
        </p>
        <ActiveFilters basePath={basePath} params={params} filters={filters} />
        {result.items.length > 0 ? (
          <ProductGrid products={result.items} preloadCount={3} besideFilters />
        ) : (
          <EmptyState title={t("emptyTitle")} text={t("emptyText")}>
            <Button asChild variant="outline">
              <Link href="/catalog">{t("showAll")}</Link>
            </Button>
            <ul className="flex flex-wrap justify-center gap-2">
              {categories
                .filter(({ parentId }) => parentId === null)
                .map(({ slug, name }) => (
                  <li key={slug}>
                    <Link
                      href={`/catalog/${slug}`}
                      className="flex min-h-11 items-center rounded-full bg-accent px-4 text-sm font-medium transition-colors hover:bg-mint"
                    >
                      {name[locale]}
                    </Link>
                  </li>
                ))}
            </ul>
          </EmptyState>
        )}
        <Pagination
          page={result.page}
          limit={result.limit}
          total={result.total}
          hrefForPage={(page) =>
            catalogHref(basePath, params, {
              page: page > 1 ? String(page) : undefined,
            })
          }
        />
      </section>
    </div>
  );
}

export function CatalogResultsSkeleton() {
  return (
    <div className="grid gap-6 pt-6 lg:grid-cols-[15rem_1fr] lg:gap-12 lg:pt-8">
      <div className="grid content-start gap-4">
        <Skeleton className="h-11" />
        {Array.from({ length: 9 }, (_, index) => (
          <Skeleton key={index} className="hidden h-5 w-2/3 lg:block" />
        ))}
      </div>
      <div>
        <Skeleton className="mb-6 h-5 w-24" />
        <ProductGridSkeleton count={12} besideFilters />
      </div>
    </div>
  );
}
