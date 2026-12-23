import { cn } from "cn";
import { Banknote, Check, Truck } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/lib/i18n/navigation";
import { formatPrice } from "@/lib/utils/price";
import { COLOR_SWATCHES } from "@/modules/catalog/attributes";
import { AddToCart } from "@/modules/cart/components/add-to-cart";
import { MAX_QUANTITY } from "@/modules/cart/limits";
import { getDeliveryCost } from "@/modules/orders/delivery";
import type { Product, ProductVariant } from "../product";

type PurchasePanelProps = { product: Product; selected: ProductVariant };

export function selectVariant(
  variants: ProductVariant[],
  requestedId: string | string[] | undefined,
): ProductVariant {
  return (
    variants.find((variant) => String(variant.id) === requestedId) ??
    variants.find((variant) => variant.stockQuantity > 0) ??
    variants[0]
  );
}

export async function PurchasePanel({ product, selected }: PurchasePanelProps) {
  const [t, colorName] = await Promise.all([
    getTranslations("Product"),
    getTranslations("Colors"),
  ]);
  const inStock = selected.stockQuantity > 0;

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <p className="flex flex-wrap items-baseline gap-3 text-3xl font-semibold tabular-nums">
          {formatPrice(selected.price)}
          {selected.compareAtPrice !== null && (
            <s className="text-base font-normal text-muted-foreground">
              <span className="sr-only">{t("oldPrice")} </span>
              {formatPrice(selected.compareAtPrice)}
            </s>
          )}
          {selected.compareAtPrice !== null && (
            <span className="rounded-full bg-accent px-3 py-1 text-sm font-medium text-primary">
              {t("saving", {
                amount: formatPrice(selected.compareAtPrice - selected.price),
              })}
            </span>
          )}
        </p>
        <p
          role="status"
          className="flex items-center gap-2 text-sm font-medium"
        >
          {inStock && (
            <Check
              aria-hidden
              className="size-4.5 text-primary"
              strokeWidth={2.5}
            />
          )}
          {inStock ? t("inStock") : t("outOfStock")}
        </p>
      </div>

      <div>
        <p className="mb-3 text-sm">
          <span className="text-muted-foreground">{t("color")}: </span>
          {colorName(selected.color)}
        </p>
        {product.variants.length > 1 && (
          <ul className="flex flex-wrap gap-2">
            {product.variants.map((variant) => (
              <li key={variant.id}>
                <Link
                  href={`/product/${product.slug}?variant=${variant.id}`}
                  replace
                  scroll={false}
                  aria-current={variant.id === selected.id ? "true" : undefined}
                  className={cn(
                    "flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm",
                    variant.id === selected.id
                      ? "border-primary bg-accent font-medium ring-1 ring-primary"
                      : "border-border hover:border-input",
                    variant.stockQuantity === 0 && "text-muted-foreground",
                  )}
                >
                  <span
                    aria-hidden
                    className="size-5 rounded-full border border-input"
                    style={{ backgroundColor: COLOR_SWATCHES[variant.color] }}
                  />
                  {colorName(variant.color)}
                  {variant.stockQuantity === 0 && (
                    <span className="sr-only">({t("outOfStock")})</span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      <AddToCart
        key={selected.id}
        variantId={selected.id}
        price={selected.price}
        maxQuantity={Math.min(selected.stockQuantity, MAX_QUANTITY)}
      />

      <ul className="grid gap-3 border-t border-border pt-5 text-sm">
        <li className="flex gap-3">
          <Truck
            aria-hidden
            className="size-5 shrink-0 text-primary"
            strokeWidth={1.75}
          />
          <span>
            {t("deliveryCost", {
              bishkek: formatPrice(getDeliveryCost("bishkek")),
              regions: formatPrice(getDeliveryCost("regions")),
            })}
          </span>
        </li>
        <li className="flex gap-3">
          <Banknote
            aria-hidden
            className="size-5 shrink-0 text-primary"
            strokeWidth={1.75}
          />
          <span>{t("paymentOnDelivery")}</span>
        </li>
      </ul>
    </div>
  );
}
