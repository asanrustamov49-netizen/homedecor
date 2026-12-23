import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Skeleton } from "@/components/ui/skeleton";
import { getAlternates } from "@/lib/i18n/alternates";
import { ProductGrid } from "@/modules/catalog/components/product-grid";
import { listRelatedProducts } from "@/modules/catalog/products";
import { FavoriteButton } from "@/modules/favorites/components/favorite-button";
import { Gallery } from "@/modules/product/components/gallery";
import {
  PurchasePanel,
  selectVariant,
} from "@/modules/product/components/purchase-panel";
import { getProductBySlug, getProductContent } from "@/modules/product/product";

type ProductPageProps = PageProps<"/[locale]/product/[slug]">;

const RELATED_COUNT = 4;

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const [{ slug }, locale] = await Promise.all([params, getLocale()]);
  const product = await getProductContent(slug);

  return product
    ? {
        title: product.name[locale],
        description: product.description[locale],
        alternates: getAlternates(locale, `/product/${slug}`),
        openGraph: { images: product.images.slice(0, 1).map(({ url }) => url) },
      }
    : {};
}

async function ProductContent({ params, searchParams }: ProductPageProps) {
  const [{ slug }, { variant }, locale] = await Promise.all([
    params,
    searchParams,
    getLocale(),
  ]);
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const [t, navigation, materialName, related] = await Promise.all([
    getTranslations("Product"),
    getTranslations("Navigation"),
    getTranslations("Materials"),
    listRelatedProducts(product.id, RELATED_COUNT),
  ]);
  const selected = selectVariant(product.variants, variant);
  const images = product.images.filter(
    (image) => image.variantId === null || image.variantId === selected.id,
  );
  const sizes = [
    ["width", product.widthCm],
    ["height", product.heightCm],
    ["depth", product.depthCm],
  ] as const;

  return (
    <>
      <Breadcrumbs
        items={[
          { href: "/catalog", label: navigation("catalog") },
          {
            href: `/catalog/${product.category.slug}`,
            label: product.category.name[locale],
          },
        ]}
      />
      <div className="grid gap-10 lg:grid-cols-[3fr_2fr] lg:gap-16">
        <Gallery
          key={selected.id}
          images={images}
          name={product.name[locale]}
        />
        <div className="grid content-start gap-8">
          <div className="grid gap-4">
            <div className="flex items-start justify-between gap-4">
              <h1 className="text-3xl lg:text-4xl">{product.name[locale]}</h1>
              <FavoriteButton
                productId={product.id}
                productName={product.name[locale]}
              />
            </div>
            <p className="text-muted-foreground">
              {product.description[locale]}
            </p>
          </div>
          <PurchasePanel product={product} selected={selected} />
          <section className="border-t border-border pt-6">
            <h2 className="mb-4 text-xl">{t("details")}</h2>
            <dl className="grid grid-cols-[auto_1fr] gap-x-8 gap-y-2 text-sm">
              <dt className="text-muted-foreground">{t("material")}</dt>
              <dd>{materialName(product.material)}</dd>
              {sizes.map(
                ([name, value]) =>
                  value !== null && (
                    <div key={name} className="contents">
                      <dt className="text-muted-foreground">{t(name)}</dt>
                      <dd className="tabular-nums">
                        {t("centimeters", { value })}
                      </dd>
                    </div>
                  ),
              )}
              <dt className="text-muted-foreground">{t("sku")}</dt>
              <dd className="break-all">{selected.sku}</dd>
            </dl>
          </section>
        </div>
      </div>
      {related.length > 0 && (
        <section className="lazy-section mt-20">
          <h2 className="mb-8 text-2xl lg:text-4xl">{t("related")}</h2>
          <ProductGrid products={related} />
        </section>
      )}
    </>
  );
}

export default function ProductPage(props: ProductPageProps) {
  return (
    <div className="page-container py-6 lg:py-8">
      <Suspense
        fallback={
          <div className="grid gap-10 lg:grid-cols-[3fr_2fr] lg:gap-16">
            <Skeleton className="aspect-4/3 rounded-lg" />
            <div className="grid content-start gap-5">
              <Skeleton className="h-10 w-3/4" />
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-9 w-40" />
              <Skeleton className="h-11 w-56 rounded-full" />
              <Skeleton className="h-11 rounded-full" />
              <Skeleton className="mt-6 h-40" />
            </div>
          </div>
        }
      >
        <ProductContent {...props} />
      </Suspense>
    </div>
  );
}
