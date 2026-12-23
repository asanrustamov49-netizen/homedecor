import { cn } from "cn";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";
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
import {
  getProductContent,
  listProductSlugs,
  listVariants,
  type ProductContent as Content,
} from "@/modules/product/product";

type ProductPageProps = PageProps<"/[locale]/product/[slug]">;

const RELATED_COUNT = 4;

const LAYOUT =
  "grid gap-x-12 gap-y-6 lg:grid-cols-[3fr_2fr] lg:grid-rows-[auto_1fr] lg:gap-y-12 xl:gap-x-16";

function InfoColumn({ children }: { children: ReactNode }) {
  return (
    <div className="grid content-start gap-5 lg:sticky lg:top-36 lg:row-span-2 lg:self-start">
      {children}
    </div>
  );
}

function ProductTitle({ children }: { children: ReactNode }) {
  return <h1 className="text-2xl sm:text-3xl xl:text-4xl">{children}</h1>;
}

function GallerySkeleton() {
  return (
    <Skeleton className="-mx-5 aspect-4/3 self-start sm:mx-0 sm:rounded-lg" />
  );
}

function PanelSkeleton() {
  return (
    <>
      <Skeleton className="h-9 w-40" />
      <Skeleton className="h-5 w-full" />
      <Skeleton className="h-11 w-56 rounded-full" />
      <Skeleton className="h-11 rounded-full" />
      <Skeleton className="mt-6 h-40" />
    </>
  );
}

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

/** Known addresses are built in advance, with the photos already in the page. */
export async function generateStaticParams() {
  const slugs = await listProductSlugs();
  return slugs.map((slug) => ({ slug }));
}

type WithContent = Pick<ProductPageProps, "searchParams"> & {
  content: Content;
};

/** Only for products whose photos belong to a certain colour. */
async function VariantGallery({ content, searchParams }: WithContent) {
  const [{ variant }, locale, variants] = await Promise.all([
    searchParams,
    getLocale(),
    listVariants(content.id),
  ]);
  const selectedId = selectVariant(variants, variant)?.id;

  return (
    <Gallery
      key={selectedId}
      images={content.images.filter(
        ({ variantId }) => variantId === null || variantId === selectedId,
      )}
      name={content.name[locale]}
    />
  );
}

/** Prices and stock are read for every visit, so this part arrives later. */
async function ProductInfo({ content, searchParams }: WithContent) {
  const [{ variant }, locale, variants] = await Promise.all([
    searchParams,
    getLocale(),
    listVariants(content.id),
  ]);

  if (variants.length === 0) {
    notFound();
  }

  const product = { ...content, variants };
  const [t, materialName, related] = await Promise.all([
    getTranslations("Product"),
    getTranslations("Materials"),
    listRelatedProducts(product.id, RELATED_COUNT),
  ]);
  const selected = selectVariant(product.variants, variant);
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
      <InfoColumn>
        <div className="flex items-start justify-between gap-4">
          <ProductTitle>{product.name[locale]}</ProductTitle>
          <FavoriteButton
            productId={product.id}
            productName={product.name[locale]}
          />
        </div>
        <PurchasePanel product={product} selected={selected} />
      </InfoColumn>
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
      {related.length > 0 && (
        <section className="lazy-section mt-14 min-w-0 lg:col-span-2 lg:mt-8">
          <h2 className="mb-8 text-2xl lg:text-4xl">{t("related")}</h2>
          <ProductGrid products={related} />
        </section>
      )}
    </>
  );
}

async function ProductContent({ params, searchParams }: ProductPageProps) {
  const [{ slug }, locale, navigation] = await Promise.all([
    params,
    getLocale(),
    getTranslations("Navigation"),
  ]);
  const content = await getProductContent(slug);

  if (!content) {
    notFound();
  }

  return (
    <>
      <Breadcrumbs
        items={[
          { href: "/catalog", label: navigation("catalog") },
          {
            href: `/catalog/${content.category.slug}`,
            label: content.category.name[locale],
          },
        ]}
        current={{ href: `/product/${slug}`, label: content.name[locale] }}
      />
      <div className={LAYOUT}>
        {content.images.some(({ variantId }) => variantId !== null) ? (
          <Suspense fallback={<GallerySkeleton />}>
            <VariantGallery content={content} searchParams={searchParams} />
          </Suspense>
        ) : (
          <Gallery images={content.images} name={content.name[locale]} />
        )}
        <Suspense
          fallback={
            <InfoColumn>
              <ProductTitle>{content.name[locale]}</ProductTitle>
              <PanelSkeleton />
            </InfoColumn>
          }
        >
          <ProductInfo content={content} searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  );
}

export default function ProductPage(props: ProductPageProps) {
  return (
    <div className="page-container pt-3 pb-6 lg:py-8">
      <Suspense
        fallback={
          <div className={cn(LAYOUT, "pt-13")}>
            <GallerySkeleton />
            <InfoColumn>
              <Skeleton className="h-10 w-3/4" />
              <PanelSkeleton />
            </InfoColumn>
          </div>
        }
      >
        <ProductContent {...props} />
      </Suspense>
    </div>
  );
}
