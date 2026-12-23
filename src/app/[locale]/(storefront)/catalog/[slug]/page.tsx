import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { getAlternates } from "@/lib/i18n/alternates";
import {
  getCategoryBySlug,
  listCategories,
} from "@/modules/catalog/categories";
import {
  CatalogResults,
  CatalogResultsSkeleton,
} from "@/modules/catalog/components/catalog-results";
import { CategoryNav } from "@/modules/catalog/components/category-nav";

type CategoryPageProps = PageProps<"/[locale]/catalog/[slug]">;

/** The heading and the menu of known sections are built in advance. */
export async function generateStaticParams() {
  const categories = await listCategories();
  return categories.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const [{ slug }, locale] = await Promise.all([params, getLocale()]);
  const category = await getCategoryBySlug(slug);

  return category
    ? {
        title: category.name[locale],
        description: category.description[locale],
        alternates: getAlternates(locale, `/catalog/${slug}`),
      }
    : {};
}

async function CategoryContent({ params, searchParams }: CategoryPageProps) {
  const [{ slug }, locale, t] = await Promise.all([
    params,
    getLocale(),
    getTranslations("Navigation"),
  ]);
  const category = await getCategoryBySlug(slug);

  if (!category) {
    notFound();
  }

  return (
    <>
      <Breadcrumbs
        items={[{ href: "/catalog", label: t("catalog") }]}
        current={{ href: `/catalog/${slug}`, label: category.name[locale] }}
      />
      <h1 className="text-3xl lg:text-5xl">{category.name[locale]}</h1>
      <p className="mt-3 max-w-3xl text-muted-foreground">
        {category.description[locale]}
      </p>
      <CategoryNav current={slug} />
      <Suspense fallback={<CatalogResultsSkeleton />}>
        <CatalogResults
          basePath={`/catalog/${slug}`}
          category={slug}
          searchParams={searchParams}
        />
      </Suspense>
    </>
  );
}

export default function CategoryPage(props: CategoryPageProps) {
  return (
    <div className="page-container py-6 lg:py-8">
      <Suspense fallback={<CatalogResultsSkeleton />}>
        <CategoryContent {...props} />
      </Suspense>
    </div>
  );
}
