import { useLocale, useTranslations } from "next-intl";
import { Photo } from "@/components/shared/photo";
import { Link } from "@/lib/i18n/navigation";
import { formatPrice } from "@/lib/utils/price";
import { FavoriteButton } from "@/modules/favorites/components/favorite-button";
import type { ProductCard as ProductCardData } from "../products";

type ProductCardProps = {
  product: ProductCardData;
  preload?: boolean;
};

export function ProductCard({ product, preload }: ProductCardProps) {
  const t = useTranslations("Product");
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
          className="transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className="grid gap-1">
        <h3 className="font-sans text-sm tracking-normal font-medium sm:text-base">
          <Link
            href={`/product/${product.slug}`}
            className="after:absolute after:inset-0"
          >
            {product.name[locale]}
          </Link>
        </h3>
        <p className="font-semibold tabular-nums">
          {product.hasPriceRange ? t("priceFrom", { price }) : price}
        </p>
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
