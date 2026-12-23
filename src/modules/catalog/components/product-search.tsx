"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Photo } from "@/components/shared/photo";
import { Input } from "@/components/ui/field";
import { api } from "@/lib/http/client";
import { Link, useRouter } from "@/lib/i18n/navigation";
import { formatPrice } from "@/lib/utils/price";
import type { ProductPage } from "../products";
import { toSearchStems } from "../search-words";

type CategoryLink = { href: string; label: string };
type ProductSearchProps = { categories: CategoryLink[] };

const MIN_LENGTH = 2;
const SUGGESTIONS = 5;
const TYPING_PAUSE_MS = 200;

function findCategories(categories: CategoryLink[], text: string) {
  const stems = toSearchStems(text);
  return categories.filter(({ label }) =>
    stems.every((stem) => label.toLowerCase().includes(stem)),
  );
}

function useSuggestions(text: string) {
  const [settled, setSettled] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setSettled(text), TYPING_PAUSE_MS);
    return () => clearTimeout(timer);
  }, [text]);

  return useQuery({
    queryKey: ["search", settled],
    queryFn: async ({ signal }) => {
      const { data } = await api.get<ProductPage>("/search", {
        params: { q: settled, limit: SUGGESTIONS },
        signal,
      });
      return data;
    },
    enabled: settled.length >= MIN_LENGTH,
    placeholderData: keepPreviousData,
  });
}

function SearchBox({
  categories,
  initialText,
}: ProductSearchProps & { initialText: string }) {
  const t = useTranslations("Search");
  const locale = useLocale();
  const router = useRouter();
  const [text, setText] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const query = text.trim();
  const { data } = useSuggestions(query);
  const resultsHref = `/search?q=${encodeURIComponent(query)}`;
  const matchingCategories = findCategories(categories, query);
  const isShown = isOpen && query.length >= MIN_LENGTH && data !== undefined;
  const linkClass =
    "flex min-h-11 items-center gap-3 rounded-sm px-3 py-2 hover:bg-accent";

  return (
    <form
      action={`/${locale}/search`}
      role="search"
      className="relative"
      onSubmit={(event) => {
        // The form also works before JavaScript loads, as a plain GET.
        event.preventDefault();
        const value = new FormData(event.currentTarget).get("q");
        setIsOpen(false);
        router.push(
          `/search?q=${encodeURIComponent(String(value ?? "").trim())}`,
        );
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          setIsOpen(false);
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setIsOpen(false);
        }
      }}
    >
      <Input
        type="search"
        name="q"
        defaultValue={initialText}
        maxLength={100}
        autoComplete="off"
        aria-label={t("label")}
        placeholder={t("placeholder")}
        onChange={(event) => {
          setText(event.target.value);
          setIsOpen(true);
        }}
        onFocus={() => setIsOpen(true)}
        className="h-12 rounded-full border-transparent bg-white pr-14 pl-5"
      />
      <button
        type="submit"
        aria-label={t("submit")}
        data-hint={t("submit")}
        className="absolute top-1 right-1 grid size-10 place-items-center rounded-full bg-saffron text-foreground transition-colors hover:bg-mint"
      >
        <Search aria-hidden className="size-5" strokeWidth={1.75} />
      </button>
      <p role="status" className="sr-only">
        {isShown && t("found", { count: data.total })}
      </p>
      {isShown && (
        <div className="drop-in absolute inset-x-0 top-full z-40 mt-2 max-h-[60vh] overflow-y-auto [--ring:var(--primary)] rounded-lg border border-border bg-background p-2">
          <ul onClick={() => setIsOpen(false)}>
            {matchingCategories.map((category) => (
              <li key={category.href}>
                <Link href={category.href} className={linkClass}>
                  <span className="font-medium">{category.label}</span>
                  <span className="ml-auto text-sm text-muted-foreground">
                    {t("category")}
                  </span>
                </Link>
              </li>
            ))}
            {data.items.map((product) => (
              <li key={product.id}>
                <Link href={`/product/${product.slug}`} className={linkClass}>
                  <span className="relative size-12 shrink-0 overflow-hidden rounded-sm bg-muted">
                    <Photo src={product.imageUrl} alt="" sizes="48px" />
                  </span>
                  <span>{product.name[locale]}</span>
                  <span className="ml-auto font-semibold whitespace-nowrap tabular-nums">
                    {formatPrice(product.price)}
                  </span>
                </Link>
              </li>
            ))}
            {data.total > 0 && (
              <li>
                <Link
                  href={resultsHref}
                  className={`${linkClass} font-medium text-primary`}
                >
                  {t("showAll", { count: data.total })}
                </Link>
              </li>
            )}
          </ul>
          {data.total === 0 && matchingCategories.length === 0 && (
            <p className="px-3 py-2">{t("nothing")}</p>
          )}
        </div>
      )}
    </form>
  );
}

function SearchWithQuery({ categories }: ProductSearchProps) {
  const query = useSearchParams().get("q") ?? "";
  return <SearchBox key={query} categories={categories} initialText={query} />;
}

/** The main search of the shop, with suggestions while typing. */
export function ProductSearch(props: ProductSearchProps) {
  return (
    <Suspense fallback={<SearchBox {...props} initialText="" />}>
      <SearchWithQuery {...props} />
    </Suspense>
  );
}
