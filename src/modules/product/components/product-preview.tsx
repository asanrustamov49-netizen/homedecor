"use client";

import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { useWatch } from "react-hook-form";
import { Photo } from "@/components/shared/photo";
import { formatPrice, parsePrice } from "@/lib/utils/price";
import { COLOR_SWATCHES } from "@/modules/catalog/attributes";
import type { ProductFormApi } from "./product-fields";

type ProductPreviewProps = { form: ProductFormApi; photoUrl?: string };

/** The card of the new product, as the catalog will show it. */
export function ProductPreview({ form, photoUrl }: ProductPreviewProps) {
  const t = useTranslations("Admin");
  const locale = useLocale();
  const [name, variants] = useWatch({
    control: form.control,
    name: ["name", "variants"],
  });
  const prices = variants
    .map((variant) => parsePrice(variant.price))
    .filter((price) => price !== null);

  return (
    <aside className="grid content-start gap-3 bg-secondary p-6 max-lg:hidden">
      <h3 className="text-sm">{t("preview")}</h3>
      <div className="grid gap-3 rounded-lg bg-card p-3">
        <div className="relative aspect-square overflow-hidden rounded-md bg-muted">
          {photoUrl ? (
            <Image
              src={photoUrl}
              alt=""
              fill
              unoptimized
              className="object-cover"
            />
          ) : (
            <Photo src={null} alt="" sizes="240px" />
          )}
        </div>
        <div className="grid gap-1">
          <p className="text-lg leading-tight font-semibold tabular-nums">
            {prices.length > 0
              ? formatPrice(Math.min(...prices))
              : t("previewPrice")}
          </p>
          <p className="wrap-anywhere">
            {name[locale] || name.ru || t("previewName")}
          </p>
          <p className="flex gap-1.5">
            {variants.map(({ color }, index) => (
              <span
                key={index}
                className="size-3.5 rounded-full border border-input"
                style={{ backgroundColor: COLOR_SWATCHES[color] }}
              />
            ))}
          </p>
        </div>
      </div>
    </aside>
  );
}
