import { cn } from "cn";
import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { Photo } from "@/components/shared/photo";
import { Button } from "@/components/ui/button";
import { getAlternates } from "@/lib/i18n/alternates";
import { Link } from "@/lib/i18n/navigation";
import { formatPrice } from "@/lib/utils/price";
import { listCategories } from "@/modules/catalog/categories";
import {
  ProductGrid,
  ProductGridSkeleton,
} from "@/modules/catalog/components/product-grid";
import { listFeaturedProducts } from "@/modules/catalog/products";

const FEATURED_COUNT = 8;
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
/** Whole soms, as in the price filter. */
const BUDGETS: { min: number; max?: number }[] = [
  { min: 0, max: 10_000 },
  { min: 10_000, max: 30_000 },
  { min: 30_000, max: 70_000 },
  { min: 70_000 },
];
const STORY_PHOTO =
  "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?fm=jpg&q=80&w=1600&h=1000&fit=crop";

export async function generateMetadata(): Promise<Metadata> {
  return { alternates: getAlternates(await getLocale(), "") };
}

function budgetHref(min: number, max?: number) {
  const query = new URLSearchParams();
  if (min > 0) {
    query.set("priceMin", String(min));
  }
  if (max !== undefined) {
    query.set("priceMax", String(max));
  }
  return `/catalog?${query}`;
}

async function FeaturedProducts() {
  return <ProductGrid products={await listFeaturedProducts(FEATURED_COUNT)} />;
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
    <div className="mb-4 flex flex-wrap items-baseline lg:mb-6 justify-between gap-x-8 gap-y-2">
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
        <div className="page-container grid gap-6 pt-8 lg:grid-cols-[6fr_5fr] lg:gap-12 lg:pt-10">
          <div className="grid content-center justify-items-start gap-4 lg:gap-6 lg:pb-10">
            <h1 className="text-3xl leading-[1.1] sm:text-5xl xl:text-6xl">
              {t("heroTitle")}
            </h1>
            <p className="hidden max-w-md text-lg sm:block">{t("heroText")}</p>
            <Button asChild className="min-h-13 px-8 text-base">
              <Link href="/catalog">{t("heroAction")}</Link>
            </Button>
          </div>
          <div className="relative aspect-2/1 self-end overflow-hidden rounded-t-full lg:aspect-8/5 bg-muted">
            <Photo
              src={HERO_PHOTO}
              alt={t("heroPhoto")}
              sizes="(min-width: 1360px) 580px, (min-width: 1024px) 43vw, 100vw"
              preload
            />
          </div>
        </div>
      </section>

      <section className="page-container pt-8 lg:pt-12">
        <SectionHeading
          title={t("categoriesTitle")}
          href="/catalog"
          link={t("allProducts")}
        />
        <ul className="grid grid-cols-3 gap-x-3 gap-y-5 lg:grid-cols-6 lg:gap-x-4">
          {categories
            .filter((category) => category.parentId === null)
            .map((category, index) => (
              <li key={category.id} className="group relative">
                <div
                  className={cn(
                    "rounded-lg px-2.5 pt-3 sm:px-4 sm:pt-5",
                    CATEGORY_COLORS[index % CATEGORY_COLORS.length],
                  )}
                >
                  <div className="relative aspect-4/5 overflow-hidden rounded-t-full bg-muted">
                    <Photo
                      src={category.imageUrl}
                      alt=""
                      sizes="(min-width: 1024px) 180px, 30vw"
                      className="transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                </div>
                <h3 className="mt-2 text-sm underline-offset-4 group-hover:underline lg:text-base">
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
        <div className="mt-10 flex flex-wrap items-center gap-2">
          <h2 className="mr-3 w-full text-lg sm:w-auto">{t("budgetTitle")}</h2>
          <ul className="flex flex-wrap gap-2">
            {BUDGETS.map(({ min, max }) => (
              <li key={min}>
                <Link
                  href={budgetHref(min, max)}
                  className="flex min-h-11 items-center rounded-full border border-input px-4 text-sm font-medium transition-colors hover:border-primary hover:bg-accent"
                >
                  {max === undefined
                    ? t("budgetFrom", { min: formatPrice(min * 100) })
                    : min === 0
                      ? t("budgetTo", { max: formatPrice(max * 100) })
                      : t("budgetRange", {
                          min: formatPrice(min * 100),
                          max: formatPrice(max * 100),
                        })}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="page-container lazy-section pt-20">
        <SectionHeading
          title={t("featuredTitle")}
          href="/catalog"
          link={t("allProducts")}
        />
        <Suspense fallback={<ProductGridSkeleton count={FEATURED_COUNT} />}>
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
        <h2 className="mb-8 text-2xl lg:text-4xl">{t("stepsTitle")}</h2>
        <ol className="grid gap-8 rounded-xl bg-secondary p-8 md:grid-cols-3 lg:p-12">
          {(["choose", "order", "receive"] as const).map((step, index) => (
            <li key={step} className="grid content-start gap-3">
              <span
                aria-hidden
                className="grid size-11 place-items-center rounded-full bg-primary font-display text-lg font-semibold text-primary-foreground"
              >
                {index + 1}
              </span>
              <h3 className="text-lg">{t(`${step}Title`)}</h3>
              <p>{t(`${step}Text`)}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
