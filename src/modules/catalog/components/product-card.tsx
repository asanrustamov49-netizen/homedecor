import { useLocale, useTranslations } from "next-intl";
import { Photo } from "@/components/shared/photo";
import { Link } from "@/lib/i18n/navigation";
import { formatPrice } from "@/lib/utils/price";
import { FavoriteButton } from "@/modules/favorites/components/favorite-button";
import { COLOR_SWATCHES } from "../attributes";
import type { ProductCard as ProductCardData } from "../products";

type ProductCardProps = {
  product: ProductCardData;
  preload?: boolean;
};

export function ProductCard({ product, preload }: ProductCardProps) {
  const t = useTranslations("Product");
  const colorName = useTranslations("Colors");
  const locale = useLocale();
  const price = formatPrice(product.price);

  return (
    <article className="group relative grid content-start gap-3">
      <div className="relative aspect-square overflow-hidden rounded-lg bg-muted">
        <Photo
          src={product.imageUrl}
          alt=""
          sizes="(min-width: 1024px) 25vw, 50vw"
          preload={preload}
          className="group-hover:scale-105"
        />
      </div>
      <div className="grid gap-1">
        <p className="text-lg leading-tight font-semibold tabular-nums">
          {product.hasPriceRange ? t("priceFrom", { price }) : price}
        </p>
        <h3 className="font-sans text-sm font-normal tracking-normal sm:text-base">
          <Link
            href={`/product/${product.slug}`}
            className="underline-offset-4 group-hover:underline after:absolute after:inset-0"
          >
            {product.name[locale]}
          </Link>
        </h3>
        {product.colors.length > 1 && (
          <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
            {product.colors.map((color) => (
              <span
                key={color}
                aria-hidden
                data-hint={colorName(color)}
                data-hint-swatch={COLOR_SWATCHES[color]}
                className="size-3.5 rounded-full border border-input"
                style={{ backgroundColor: COLOR_SWATCHES[color] }}
              />
            ))}
            {t("colorCount", { count: product.colors.length })}
          </p>
        )}
        {!product.inStock && (
          <p className="text-sm text-muted-foreground">{t("outOfStock")}</p>
        )}
      </div>
      <FavoriteButton
        productId={product.id}
        productName={product.name[locale]}
        className="absolute top-2 right-2"
      />
    </article>
  );
}
