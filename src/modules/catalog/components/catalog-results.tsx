import { getTranslations } from "next-intl/server";
import { EmptyState } from "@/components/shared/empty-state";
import { Pagination } from "@/components/shared/pagination";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@/lib/i18n/navigation";
import { parseFiltersLeniently, type RawSearchParams } from "../filters";
import { listFilterOptions, listProducts } from "../products";
import { FilterForm } from "./filter-form";
import { ProductGrid, ProductGridSkeleton } from "./product-grid";

type CatalogResultsProps = {
  basePath: string;
  category?: string;
  searchParams: Promise<RawSearchParams>;
};

function pageHref(basePath: string, params: RawSearchParams, page: number) {
  const query = new URLSearchParams();

  for (const [name, value] of Object.entries(params)) {
    for (const item of [value ?? []].flat()) {
      if (name !== "page") {
        query.append(name, item);
      }
    }
  }
  if (page > 1) {
    query.set("page", String(page));
  }

  const text = query.toString();
  return text ? `${basePath}?${text}` : basePath;
}

export async function CatalogResults({
  basePath,
  category,
  searchParams,
}: CatalogResultsProps) {
  const params = await searchParams;
  const filters = { ...parseFiltersLeniently(params), category };
  const [t, options, result] = await Promise.all([
    getTranslations("Catalog"),
    listFilterOptions(),
    listProducts(filters),
  ]);

  return (
    <div className="grid gap-10 lg:grid-cols-[15rem_1fr] lg:gap-12">
      <FilterForm
        key={JSON.stringify(filters)}
        filters={filters}
        options={options}
      />
      <section aria-label={t("results")}>
        <p role="status" className="mb-6 text-sm text-muted-foreground">
          {t("found", { count: result.total })}
        </p>
        {result.items.length > 0 ? (
          <ProductGrid products={result.items} preloadCount={4} />
        ) : (
          <EmptyState title={t("emptyTitle")} text={t("emptyText")}>
            <Button asChild variant="outline">
              <Link href="/catalog">{t("showAll")}</Link>
            </Button>
          </EmptyState>
        )}
        <Pagination
          page={result.page}
          limit={result.limit}
          total={result.total}
          hrefForPage={(page) => pageHref(basePath, params, page)}
        />
      </section>
    </div>
  );
}

export function CatalogResultsSkeleton() {
  return (
    <div className="grid gap-10 lg:grid-cols-[15rem_1fr] lg:gap-12">
      <div className="grid content-start gap-4">
        <Skeleton className="h-11" />
        {Array.from({ length: 9 }, (_, index) => (
          <Skeleton key={index} className="hidden h-5 w-2/3 lg:block" />
        ))}
      </div>
      <div>
        <Skeleton className="mb-6 h-5 w-24" />
        <ProductGridSkeleton count={12} />
      </div>
    </div>
  );
}
