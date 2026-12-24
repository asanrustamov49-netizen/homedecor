"use client";

import { Heart } from "lucide-react";
import { useTranslations } from "next-intl";
import { IconLink } from "@/components/layout/icon-link";
import { useFavoriteIds } from "../use-favorites";

export function FavoritesLink() {
  const t = useTranslations("Header");
  const count = useFavoriteIds().length;

  return (
    <IconLink
      href="/favorites"
      caption={t("favoritesShort")}
      label={t("favorites", { count })}
      icon={Heart}
      count={count}
      prefetchOnIntent
    />
  );
}
