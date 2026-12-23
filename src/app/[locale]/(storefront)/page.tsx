import { cn } from "cn";
import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { Photo } from "@/components/shared/photo";
import { Button } from "@/components/ui/button";
import { getAlternates } from "@/lib/i18n/alternates";
import { Link } from "@/lib/i18n/navigation";
import { listCategories } from "@/modules/catalog/categories";
import {
  ProductGrid,
  ProductGridSkeleton,
} from "@/modules/catalog/components/product-grid";
import { parseFilters } from "@/modules/catalog/filters";
import { listFeaturedProducts, listProducts } from "@/modules/catalog/products";

const PRODUCTS_IN_ROW = 4;
const HERO_PHOTO =
  "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?fm=jpg&q=80&w=1600&h=1200&fit=crop";
const CATEGORY_COLORS = [
  "bg-mint",
  "bg-sky",
  "bg-saffron",
  "bg-rose",
  "bg-poppy",
  "bg-lilac",
];
const STORY_PHOTO =
  "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?fm=jpg&q=80&w=1600&h=1000&fit=crop";

export async function generateMetadata(): Promise<Metadata> {
  return { alternates: getAlternates(await getLocale(), "") };
}

async function FeaturedProducts() {
  return <ProductGrid products={await listFeaturedProducts(PRODUCTS_IN_ROW)} />;
}

async function AffordableProducts() {
  const { items } = await listProducts(
    parseFilters({
      sort: "price_asc",
      inStock: "1",
      limit: String(PRODUCTS_IN_ROW),
    }),
  );
  return <ProductGrid products={items} />;
}

function SectionHeading({
  title,
  href,
  link,
}: {
  title: string;
  href: string;
  link: string;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
      <h2 className="text-2xl lg:text-4xl">{title}</h2>
      <Link
        href={href}
        className="flex min-h-11 items-center gap-2 text-sm font-medium text-primary underline-offset-4 hover:underline"
      >
        {link}
        <ArrowRight aria-hidden className="size-4" strokeWidth={1.5} />
      </Link>
    </div>
  );
}

export default async function HomePage() {
  const [t, locale, categories] = await Promise.all([
    getTranslations("Home"),
    getLocale(),
    listCategories(),
  ]);

  return (
    <>
      <section className="overflow-hidden bg-saffron">
        <div className="page-container grid gap-10 pt-12 lg:grid-cols-[5fr_6fr] lg:gap-12 lg:pt-16">
          <div className="grid content-center justify-items-start gap-6 lg:pb-16">
            <h1 className="text-4xl leading-[1.1] sm:text-6xl lg:text-5xl xl:text-7xl">
              {t("heroTitle")}
            </h1>
            <p className="max-w-md text-lg">{t("heroText")}</p>
            <Button asChild className="min-h-13 px-8 text-base">
              <Link href="/catalog">{t("heroAction")}</Link>
            </Button>
          </div>
          <div className="relative aspect-6/5 overflow-hidden rounded-t-full bg-muted">
            <Photo
              src={HERO_PHOTO}
              alt={t("heroPhoto")}
              sizes="(min-width: 1360px) 690px, (min-width: 1024px) 52vw, 100vw"
              preload
            />
          </div>
        </div>
      </section>

      <section className="page-container pt-20">
        <SectionHeading
          title={t("categoriesTitle")}
          href="/catalog"
          link={t("allProducts")}
        />
        <ul className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 xl:grid-cols-6">
          {categories
            .filter((category) => category.parentId === null)
            .map((category, index) => (
              <li key={category.id} className="group relative">
                <div
                  className={cn(
                    "rounded-lg px-4 pt-6 lg:px-5",
                    CATEGORY_COLORS[index % CATEGORY_COLORS.length],
                  )}
                >
                  <div className="relative aspect-3/4 overflow-hidden rounded-t-full bg-muted">
                    <Photo
                      src={category.imageUrl}
                      alt=""
                      sizes="(min-width: 1280px) 180px, (min-width: 768px) 30vw, 45vw"
                      className="transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                </div>
                <h3 className="mt-3 text-sm lg:text-base">
                  <Link
                    href={`/catalog/${category.slug}`}
                    className="after:absolute after:inset-0"
                  >
                    {category.name[locale]}
                  </Link>
                </h3>
              </li>
            ))}
        </ul>
      </section>

      <section className="page-container lazy-section pt-20">
        <SectionHeading
          title={t("featuredTitle")}
          href="/catalog"
          link={t("allProducts")}
        />
        <Suspense fallback={<ProductGridSkeleton count={PRODUCTS_IN_ROW} />}>
          <FeaturedProducts />
        </Suspense>
      </section>

      <section className="page-container lazy-section pt-20">
        <div className="grid overflow-hidden rounded-xl bg-primary text-primary-foreground lg:grid-cols-[3fr_2fr]">
          <div className="relative min-h-64 lg:min-h-112">
            <Photo
              src={STORY_PHOTO}
              alt={t("storyPhoto")}
              sizes="(min-width: 1024px) 55vw, 100vw"
            />
          </div>
          <div className="grid content-center gap-5 p-8 lg:p-14">
            <h2 className="text-2xl lg:text-4xl">{t("storyTitle")}</h2>
            <p className="text-lg">{t("storyText")}</p>
          </div>
        </div>
      </section>

      <section className="page-container lazy-section pt-20">
        <SectionHeading
          title={t("affordableTitle")}
          href="/catalog?sort=price_asc&inStock=1"
          link={t("affordableLink")}
        />
        <Suspense fallback={<ProductGridSkeleton count={PRODUCTS_IN_ROW} />}>
          <AffordableProducts />
        </Suspense>
      </section>

      <section
        className="page-container lazy-section pt-20"
        aria-label={t("benefits")}
      >
        <ul className="grid gap-8 rounded-xl bg-secondary p-8 md:grid-cols-3 lg:p-12">
          {(["payment", "sizes", "stock"] as const).map((benefit) => (
            <li key={benefit} className="grid content-start gap-2">
              <h3 className="text-lg">{t(`${benefit}Title`)}</h3>
              <p className="text-muted-foreground">{t(`${benefit}Text`)}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
