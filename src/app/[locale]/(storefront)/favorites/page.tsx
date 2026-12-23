import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { FavoritesView } from "@/modules/favorites/components/favorites-view";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Favorites");
  return { title: t("title"), robots: { index: false } };
}

export default async function FavoritesPage() {
  const t = await getTranslations("Favorites");

  return (
    <div className="page-container py-10 lg:py-14">
      <h1 className="mb-10 text-3xl lg:text-5xl">{t("title")}</h1>
      <FavoritesView />
    </div>
  );
}
