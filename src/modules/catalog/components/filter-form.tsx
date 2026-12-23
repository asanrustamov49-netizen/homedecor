"use client";

import { SlidersHorizontal } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/field";
import { Link, usePathname, useRouter } from "@/lib/i18n/navigation";
import { COLOR_SWATCHES } from "../attributes";
import { SORT_OPTIONS, type CatalogFilters } from "../filters";
import type { FilterOptions } from "../products";

type FilterFormProps = {
  filters: CatalogFilters;
  options: FilterOptions;
  total: number;
};

const TYIYN_IN_SOM = 100;

function toSoms(tyiyn: number | undefined) {
  return tyiyn === undefined ? "" : String(tyiyn / TYIYN_IN_SOM);
}

function countActive(filters: CatalogFilters) {
  return (
    filters.material.length +
    filters.color.length +
    Number(filters.inStock) +
    Number(filters.priceMin !== undefined || filters.priceMax !== undefined)
  );
}

export function FilterForm({ filters, options, total }: FilterFormProps) {
  const t = useTranslations("Catalog");
  const materialName = useTranslations("Materials");
  const colorName = useTranslations("Colors");
  const router = useRouter();
  const pathname = usePathname();
  const formRef = useRef<HTMLFormElement>(null);
  const sortRef = useRef<HTMLSelectElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const activeCount = countActive(filters);
  const filterKey = JSON.stringify(filters);

  // The address can change outside the form: a removed chip or "back".
  // The fields stay mounted, so the focus and the open panel are kept.
  useEffect(() => {
    formRef.current?.reset();
    if (sortRef.current) {
      sortRef.current.value = filters.sort;
    }
  }, [filterKey, filters.sort]);

  const resetHref = filters.q
    ? `${pathname}?q=${encodeURIComponent(filters.q)}`
    : pathname;

  function applyFilters() {
    if (!formRef.current) {
      return;
    }

    const params = new URLSearchParams();
    for (const [name, value] of new FormData(formRef.current)) {
      const isDefaultSort = name === "sort" && value === "featured";
      if (typeof value === "string" && value !== "" && !isDefaultSort) {
        params.append(name, value);
      }
    }

    const query = params.toString();
    startTransition(() => {
      router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
    });
  }

  return (
    <form
      ref={formRef}
      onChange={(event) => {
        // Prices are applied by the button or Enter, not on each keystroke.
        if (!(
          event.target instanceof HTMLInputElement &&
          event.target.type === "number"
        )) {
          applyFilters();
        }
      }}
      onSubmit={(event) => {
        event.preventDefault();
        applyFilters();
      }}
      aria-busy={isPending}
      className="grid content-start gap-8"
    >
      {filters.q && <input type="hidden" name="q" value={filters.q} />}

      <div className="grid gap-3 min-[480px]:grid-cols-2 lg:grid-cols-1">
        <Button
          type="button"
          variant="outline"
          aria-expanded={isOpen}
          aria-controls="catalog-filters"
          onClick={() => setIsOpen(!isOpen)}
          className="lg:hidden"
        >
          <SlidersHorizontal aria-hidden className="size-4" strokeWidth={1.5} />
          {t("filters", { count: activeCount })}
        </Button>
        <label className="grid gap-1.5 text-sm font-medium">
          <span className="sr-only lg:not-sr-only">{t("sort")}</span>
          <Select ref={sortRef} name="sort" defaultValue={filters.sort}>
            {SORT_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {t(`sortOptions.${option}`)}
              </option>
            ))}
          </Select>
        </label>
      </div>

      <div
        id="catalog-filters"
        className={`${isOpen ? "grid" : "hidden"} gap-8 lg:grid`}
      >
        <label className="flex min-h-11 items-center gap-3">
          <input
            type="checkbox"
            name="inStock"
            value="1"
            defaultChecked={filters.inStock}
            className="size-5 accent-primary"
          />
          {t("inStock")}
        </label>

        <fieldset className="grid gap-3">
          <legend className="mb-3 text-sm font-medium">{t("price")}</legend>
          <div className="grid grid-cols-2 gap-2">
            <Input
              type="number"
              name="priceMin"
              min={0}
              inputMode="numeric"
              defaultValue={toSoms(filters.priceMin)}
              aria-label={t("priceMin")}
              placeholder={t("priceMinShort")}
            />
            <Input
              type="number"
              name="priceMax"
              min={0}
              inputMode="numeric"
              defaultValue={toSoms(filters.priceMax)}
              aria-label={t("priceMax")}
              placeholder={t("priceMaxShort")}
            />
          </div>
          <Button type="submit" variant="outline" size="small">
            {t("applyPrice")}
          </Button>
        </fieldset>

        <fieldset>
          <legend className="mb-2 text-sm font-medium">{t("material")}</legend>
          {options.materials.map((material) => (
            <label key={material} className="flex min-h-9 items-center gap-3">
              <input
                type="checkbox"
                name="material"
                value={material}
                defaultChecked={filters.material.includes(material)}
                className="size-4.5 accent-primary"
              />
              {materialName(material)}
            </label>
          ))}
        </fieldset>

        <fieldset>
          <legend className="mb-2 text-sm font-medium">{t("color")}</legend>
          {options.colors.map((color) => (
            <label key={color} className="flex min-h-9 items-center gap-3">
              <input
                type="checkbox"
                name="color"
                value={color}
                defaultChecked={filters.color.includes(color)}
                className="size-4.5 accent-primary"
              />
              <span
                aria-hidden
                className="size-4 rounded-full border border-input"
                style={{ backgroundColor: COLOR_SWATCHES[color] }}
              />
              {colorName(color)}
            </label>
          ))}
        </fieldset>

        <Button
          type="button"
          onClick={() => setIsOpen(false)}
          className="lg:hidden"
        >
          {t("showFound", { count: total })}
        </Button>
        {activeCount > 0 && (
          <Button asChild variant="ghost" size="small">
            <Link href={resetHref}>{t("reset")}</Link>
          </Button>
        )}
      </div>
    </form>
  );
}
