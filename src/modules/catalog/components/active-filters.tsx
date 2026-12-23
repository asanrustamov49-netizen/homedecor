import { X } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/lib/i18n/navigation";
import { formatPrice } from "@/lib/utils/price";
import type { CatalogFilters, RawSearchParams } from "../filters";
import { catalogHref } from "../href";

type ActiveFiltersProps = {
  basePath: string;
  params: RawSearchParams;
  filters: CatalogFilters;
};

/** Chosen filters above the products. A click removes one of them. */
export async function ActiveFilters({
  basePath,
  params,
  filters,
}: ActiveFiltersProps) {
  const [t, materialName, colorName] = await Promise.all([
    getTranslations("Catalog"),
    getTranslations("Materials"),
    getTranslations("Colors"),
  ]);
  const { material, color, inStock, priceMin, priceMax } = filters;
  const chips = [
    ...(inStock
      ? [{ label: t("inStock"), change: { inStock: undefined } }]
      : []),
    ...(priceMin !== undefined
      ? [
          {
            label: t("fromPrice", { price: formatPrice(priceMin) }),
            change: { priceMin: undefined },
          },
        ]
      : []),
    ...(priceMax !== undefined
      ? [
          {
            label: t("toPrice", { price: formatPrice(priceMax) }),
            change: { priceMax: undefined },
          },
        ]
      : []),
    ...material.map((value) => ({
      label: materialName(value),
      change: { material: material.filter((item) => item !== value) },
    })),
    ...color.map((value) => ({
      label: colorName(value),
      change: { color: color.filter((item) => item !== value) },
    })),
  ];

  if (chips.length === 0) {
    return null;
  }

  return (
    <ul aria-label={t("chosen")} className="mb-6 flex flex-wrap gap-2">
      {chips.map(({ label, change }) => (
        <li key={label}>
          <Link
            href={catalogHref(basePath, params, change)}
            scroll={false}
            aria-label={t("removeFilter", { name: label })}
            data-hint={t("removeFilter", { name: label })}
            className="flex min-h-10 items-center gap-2 rounded-full bg-accent pr-3 pl-4 text-sm font-medium transition-colors hover:bg-mint"
          >
            {label}
            <X aria-hidden className="size-4" strokeWidth={2} />
          </Link>
        </li>
      ))}
      <li>
        <Link
          href={filters.q ? catalogHref(basePath, { q: filters.q }) : basePath}
          scroll={false}
          className="flex min-h-10 items-center px-3 text-sm font-medium text-primary underline underline-offset-4"
        >
          {t("reset")}
        </Link>
      </li>
    </ul>
  );
}
