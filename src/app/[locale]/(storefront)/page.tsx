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
  "https://images.unsplash.com/photo-1615529182904-14819c35db37?fm=jpg&q=80&w=2000&h=1400&fit=crop";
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
      <h2 className="text-3xl lg:text-4xl">{title}</h2>
      <Link
        href={href}
        className="flex min-h-11 items-center gap-2 text-sm underline-offset-4 hover:underline"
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
      <section className="grid lg:min-h-136 lg:grid-cols-[2fr_3fr]">
        <div className="grid content-center gap-6 bg-secondary px-5 py-14 lg:py-20 lg:pr-12 lg:pl-[max(3rem,calc((100vw-1360px)/2+3rem))]">
          <h1 className="text-4xl leading-tight lg:text-5xl xl:text-6xl">
            {t("heroTitle")}
          </h1>
          <p className="max-w-sm text-lg text-muted-foreground">
            {t("heroText")}
          </p>
          <Button asChild className="justify-self-start">
            <Link href="/catalog">
              {t("heroAction")}
              <ArrowRight aria-hidden className="size-4" strokeWidth={1.5} />
            </Link>
          </Button>
        </div>
        <div className="relative min-h-72">
          <Photo
            src={HERO_PHOTO}
            alt={t("heroPhoto")}
            sizes="(min-width: 1024px) 60vw, 100vw"
            preload
          />
        </div>
      </section>

      <section className="page-container pt-20">
        <SectionHeading
          title={t("categoriesTitle")}
          href="/catalog"
          link={t("allProducts")}
        />
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:gap-6">
          {categories
            .filter((category) => category.parentId === null)
            .map((category) => (
              <li key={category.id} className="group relative">
                <div className="relative aspect-3/2 overflow-hidden bg-muted">
                  <Photo
                    src={category.imageUrl}
                    alt=""
                    sizes="(min-width: 768px) 33vw, 50vw"
                    className="transition-transform duration-500 group-hover:scale-[1.02]"
                  />
                </div>
                <h3 className="mt-3 text-lg lg:text-xl">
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

      <section className="page-container pt-20">
        <SectionHeading
          title={t("featuredTitle")}
          href="/catalog"
          link={t("allProducts")}
        />
        <Suspense fallback={<ProductGridSkeleton count={PRODUCTS_IN_ROW} />}>
          <FeaturedProducts />
        </Suspense>
      </section>

      <section className="page-container pt-20">
        <div className="grid bg-primary text-primary-foreground lg:grid-cols-[3fr_2fr]">
          <div className="relative min-h-64 lg:min-h-112">
            <Photo
              src={STORY_PHOTO}
              alt={t("storyPhoto")}
              sizes="(min-width: 1024px) 55vw, 100vw"
            />
          </div>
          <div className="grid content-center gap-5 p-8 lg:p-14">
            <h2 className="text-3xl lg:text-4xl">{t("storyTitle")}</h2>
            <p className="opacity-90">{t("storyText")}</p>
          </div>
        </div>
      </section>

      <section className="page-container pt-20">
        <SectionHeading
          title={t("affordableTitle")}
          href="/catalog?sort=price_asc&inStock=1"
          link={t("affordableLink")}
        />
        <Suspense fallback={<ProductGridSkeleton count={PRODUCTS_IN_ROW} />}>
          <AffordableProducts />
        </Suspense>
      </section>

      <section className="page-container pt-20" aria-label={t("benefits")}>
        <ul className="grid gap-8 border-t border-border pt-10 md:grid-cols-3">
          {(["payment", "sizes", "stock"] as const).map((benefit) => (
            <li key={benefit} className="grid content-start gap-2">
              <h3 className="text-xl">{t(`${benefit}Title`)}</h3>
              <p className="text-muted-foreground">{t(`${benefit}Text`)}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
