import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Skeleton } from "@/components/ui/skeleton";
import { siteConfig } from "@/config/site";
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
        // This object replaces the one of the layout, so it repeats its fields.
        openGraph: {
          siteName: siteConfig.name,
          type: "website",
          images: product.images.slice(0, 1).map(({ url }) => url),
        },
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
  const details = [
    [t("material"), materialName(product.material)],
    ...sizes
      .filter(([, value]) => value !== null)
      .map(([name, value]) => [
        t(name),
        t("centimeters", { value: value ?? 0 }),
      ]),
  ];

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
        current={{ href: `/product/${slug}`, label: product.name[locale] }}
      />
      <div className="grid gap-x-12 gap-y-6 lg:grid-cols-[3fr_2fr] lg:grid-rows-[auto_1fr] lg:gap-y-12 xl:gap-x-16">
        <Gallery
          key={selected.id}
          images={images}
          name={product.name[locale]}
        />
        <div className="grid content-start gap-5 lg:sticky lg:top-36 lg:row-span-2 lg:self-start">
          <div className="flex items-start justify-between gap-4">
            <h1 className="text-2xl sm:text-3xl xl:text-4xl">
              {product.name[locale]}
            </h1>
            <FavoriteButton
              productId={product.id}
              productName={product.name[locale]}
            />
          </div>
          <PurchasePanel product={product} selected={selected} />
        </div>
        <div className="grid content-start gap-10 pt-4 lg:pt-0">
          <section>
            <h2 className="mb-3 text-xl lg:text-2xl">{t("about")}</h2>
            <p className="max-w-prose text-lg text-muted-foreground">
              {product.description[locale]}
            </p>
          </section>
          <section>
            <h2 className="mb-4 text-xl lg:text-2xl">{t("details")}</h2>
            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {details.map(([label, value]) => (
                <div key={label} className="rounded-md bg-secondary p-4">
                  <dt className="text-sm text-muted-foreground">{label}</dt>
                  <dd className="mt-1 font-medium wrap-anywhere tabular-nums">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-sm wrap-anywhere text-muted-foreground">
              {t("sku")}: {selected.sku}
            </p>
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
    <div className="page-container pt-3 pb-6 lg:py-8">
      <Suspense
        fallback={
          <div className="grid gap-x-12 gap-y-6 pt-13 lg:grid-cols-[3fr_2fr] xl:gap-x-16">
            <Skeleton className="-mx-5 aspect-4/3 sm:mx-0 sm:rounded-lg" />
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
