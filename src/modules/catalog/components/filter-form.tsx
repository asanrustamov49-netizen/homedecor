"use client";

import { SlidersHorizontal } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  useEffect,
  useRef,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/field";
import { Link, usePathname, useRouter } from "@/lib/i18n/navigation";
import { COLOR_SWATCHES, SORT_OPTIONS } from "../attributes";
import type { CatalogFilters } from "../filters";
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

type FilterChipProps = {
  name: string;
  value: string;
  isChecked: boolean;
  swatch?: string;
  children: ReactNode;
};

/** A checkbox that looks like a button and is as easy to hit. */
function FilterChip({
  name,
  value,
  isChecked,
  swatch,
  children,
}: FilterChipProps) {
  return (
    <label className="relative flex min-h-11 items-center gap-2 rounded-full border border-input px-3.5 text-sm transition-colors hover:bg-accent has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring lg:min-h-9 lg:gap-1.5 lg:px-2.5 lg:text-[13px]">
      <input
        type="checkbox"
        name={name}
        value={value}
        defaultChecked={isChecked}
        className="absolute inset-0 size-full cursor-pointer opacity-0"
      />
      {swatch && (
        <span
          aria-hidden
          className="size-4 shrink-0 rounded-full border border-input lg:size-3.5"
          style={{ backgroundColor: swatch }}
        />
      )}
      {children}
    </label>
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

      <div className="grid grid-cols-[8.5rem_1fr] gap-3 lg:grid-cols-1">
        <Button
          type="button"
          variant="outline"
          aria-expanded={isOpen}
          aria-controls="catalog-filters"
          onClick={() => setIsOpen(!isOpen)}
          className="px-3 lg:hidden"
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
        <label className="flex min-h-11 cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            name="inStock"
            value="1"
            defaultChecked={filters.inStock}
            className="check"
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
          <legend className="mb-3 text-sm font-medium">{t("material")}</legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-2">
            {options.materials.map((material) => (
              <FilterChip
                key={material}
                name="material"
                value={material}
                isChecked={filters.material.includes(material)}
              >
                {materialName(material)}
              </FilterChip>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-3 text-sm font-medium">{t("color")}</legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-2">
            {options.colors.map((color) => (
              <FilterChip
                key={color}
                name="color"
                value={color}
                isChecked={filters.color.includes(color)}
                swatch={COLOR_SWATCHES[color]}
              >
                {colorName(color)}
              </FilterChip>
            ))}
          </div>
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
