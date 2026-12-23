import { getLocale, getTranslations } from "next-intl/server";
import type { CSSProperties } from "react";
import { Link } from "@/lib/i18n/navigation";
import { formatPrice } from "@/lib/utils/price";
import { getProductCard } from "../products";

type PhotoTagProps = {
  slug: string;
  /** The point of the photo with the product, in percent. */
  left: number;
  top: number;
};

/** A link with the current price on a photo that shows the product. */
export async function PhotoTag({ slug, left, top }: PhotoTagProps) {
  const [t, locale, product] = await Promise.all([
    getTranslations("Product"),
    getLocale(),
    getProductCard(slug),
  ]);

  if (!product) {
    return null;
  }

  const price = formatPrice(product.price);
  const position: CSSProperties = { left: `${left}%`, top: `${top}%` };

  return (
    <Link
      href={`/product/${product.slug}`}
      style={position}
      className="group absolute z-10 flex min-h-11 -translate-x-3 -translate-y-1/2 items-center gap-2 text-foreground"
    >
      <span
        aria-hidden
        className="size-6 shrink-0 rounded-full border-7 border-primary bg-white ring-2 ring-white transition-transform group-hover:scale-115"
      />
      <span className="grid rounded-md bg-white px-3 py-1.5 text-xs leading-snug lg:px-4 lg:py-2 lg:text-sm">
        <span className="underline-offset-4 group-hover:underline">
          {product.name[locale]}
        </span>{" "}
        <strong className="text-sm font-semibold tabular-nums lg:text-base">
          {product.hasPriceRange ? t("priceFrom", { price }) : price}
        </strong>
      </span>
    </Link>
  );
}
