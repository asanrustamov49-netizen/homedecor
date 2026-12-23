"use client";

import { useLocale, useTranslations } from "next-intl";
import type { ComponentProps } from "react";
import { Photo } from "@/components/shared/photo";
import { useErrorText } from "@/lib/i18n/use-error-text";
import type { AdminCategory } from "@/modules/catalog/manage-categories";

type CategoryTilesProps = {
  categories: AdminCategory[];
  errorCode?: string;
  field: ComponentProps<"input">;
};

/** The category is chosen by its photo. */
export function CategoryTiles({
  categories,
  errorCode,
  field,
}: CategoryTilesProps) {
  const t = useTranslations("Admin");
  const locale = useLocale();
  const { fieldError } = useErrorText();

  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-medium">{t("category")}</legend>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {categories.map(({ id, name, imageUrl }) => (
          <label
            key={id}
            className="relative cursor-pointer overflow-hidden rounded-md border-2 border-border text-sm transition-colors hover:border-primary has-checked:border-primary has-checked:bg-primary has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"
          >
            <input type="radio" value={id} className="sr-only" {...field} />
            <span className="relative block aspect-3/2 bg-muted">
              <Photo src={imageUrl} alt="" sizes="180px" />
            </span>
            <span className="block px-2 py-1.5 leading-tight wrap-anywhere">
              {name[locale]}
            </span>
          </label>
        ))}
      </div>
      {errorCode && (
        <p role="alert" className="mt-1.5 text-sm text-destructive">
          {fieldError(errorCode)}
        </p>
      )}
    </fieldset>
  );
}
