import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { Photo } from "@/components/shared/photo";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/http/client";
import { Link } from "@/lib/i18n/navigation";
import { formatPrice } from "@/lib/utils/price";
import { CATEGORY_ICONS } from "../category-icons";
import type { ProductCard, ProductPage } from "../products";
import { toSearchStems } from "../search-words";

export type CategoryLink = { slug: string; href: string; label: string };

const MIN_LENGTH = 2;
const SUGGESTIONS = 6;
const TYPING_PAUSE_MS = 200;

function findCategories(categories: CategoryLink[], text: string) {
  const stems = toSearchStems(text);
  return categories.filter(({ label }) =>
    stems.every((stem) => label.toLowerCase().includes(stem)),
  );
}

function useSettled(text: string) {
  const [settled, setSettled] = useState(text);

  useEffect(() => {
    const timer = setTimeout(() => setSettled(text), TYPING_PAUSE_MS);
    return () => clearTimeout(timer);
  }, [text]);

  return settled;
}

function CategoryTiles({ categories }: { categories: CategoryLink[] }) {
  return (
    <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {categories.map(({ slug, href, label }) => {
        const Icon = CATEGORY_ICONS[slug];
        return (
          <li key={href}>
            <Link
              href={href}
              className="flex h-full min-h-16 items-center gap-3 rounded-md bg-secondary px-3 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-primary sm:text-base"
            >
              {Icon && (
                <Icon
                  aria-hidden
                  className="size-5.5 shrink-0 text-primary"
                  strokeWidth={1.75}
                />
              )}
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function ProductRow({ product }: { product: ProductCard }) {
  const t = useTranslations("Product");
  const locale = useLocale();
  const price = formatPrice(product.price);

  return (
    <Link
      href={`/product/${product.slug}`}
      className="flex items-center gap-4 rounded-md p-2 transition-colors hover:bg-secondary"
    >
      <span className="relative size-16 shrink-0 overflow-hidden rounded-md bg-muted">
        <Photo src={product.imageUrl} alt="" sizes="64px" />
      </span>
      <span className="min-w-0">
        <span className="block font-medium">{product.name[locale]}</span>
        <span className="block tabular-nums">
          {product.hasPriceRange ? t("priceFrom", { price }) : price}
        </span>
        {!product.inStock && (
          <span className="block text-sm text-muted-foreground">
            {t("outOfStock")}
          </span>
        )}
      </span>
    </Link>
  );
}

function ProductRows({ products }: { products: ProductCard[] | undefined }) {
  return (
    <ul className="-mx-2 grid gap-1 sm:grid-cols-2">
      {products
        ? products.map((product) => (
            <li key={product.id}>
              <ProductRow product={product} />
            </li>
          ))
        : Array.from({ length: SUGGESTIONS }, (_, index) => (
            <li key={index} className="flex items-center gap-4 p-2">
              <Skeleton className="size-16 rounded-md" />
              <Skeleton className="h-10 w-36" />
            </li>
          ))}
    </ul>
  );
}

/** Before the first letters, and when nothing was found: where to go next. */
function StartingPoints({ categories }: { categories: CategoryLink[] }) {
  const t = useTranslations("Search");
  const { data, isError } = useQuery({
    queryKey: ["search-featured"],
    queryFn: async ({ signal }) => {
      const params = { limit: SUGGESTIONS };
      return (await api.get<ProductPage>("/products", { params, signal })).data;
    },
  });

  return (
    <>
      <section>
        <h3 className="mb-3 text-base">{t("categories")}</h3>
        <CategoryTiles categories={categories} />
      </section>
      {!isError && (
        <section>
          <h3 className="mb-2 text-base">{t("featured")}</h3>
          <ProductRows products={data?.items} />
        </section>
      )}
    </>
  );
}

type SearchSuggestionsProps = { query: string; categories: CategoryLink[] };

export function SearchSuggestions({
  query,
  categories,
}: SearchSuggestionsProps) {
  const t = useTranslations("Search");
  const settled = useSettled(query);
  const { data, isError } = useQuery({
    queryKey: ["search", settled],
    queryFn: async ({ signal }) => {
      const params = { q: settled, limit: SUGGESTIONS };
      return (await api.get<ProductPage>("/search", { params, signal })).data;
    },
    enabled: settled.length >= MIN_LENGTH,
    placeholderData: keepPreviousData,
  });
  const isSearching = query.length >= MIN_LENGTH;
  const matching = isSearching ? findCategories(categories, query) : [];
  const isEmpty = data?.total === 0 && matching.length === 0;

  return (
    <>
      <p role="status" className="sr-only">
        {isSearching && data && t("found", { count: data.total })}
      </p>
      <div className="search-suggestions grid flex-1 content-start gap-6 overflow-y-auto overscroll-contain p-4 sm:p-5">
        {isSearching && isError && <p>{t("failed")}</p>}
        {isSearching && !isError && !isEmpty && (
          <>
            {matching.length > 0 && <CategoryTiles categories={matching} />}
            {data?.total !== 0 && <ProductRows products={data?.items} />}
          </>
        )}
        {isSearching && !isError && isEmpty && <p>{t("nothing")}</p>}
        {(!isSearching || isEmpty) && (
          <StartingPoints categories={categories} />
        )}
      </div>
      {isSearching && !isError && data !== undefined && data.total > 0 && (
        <div className="border-t border-border p-2 sm:p-3">
          <Link
            href={`/search?q=${encodeURIComponent(query)}`}
            className="flex min-h-11 items-center justify-center rounded-full font-medium text-primary transition-colors hover:bg-accent"
          >
            {t("showAll", { count: data.total })}
          </Link>
        </div>
      )}
    </>
  );
}
