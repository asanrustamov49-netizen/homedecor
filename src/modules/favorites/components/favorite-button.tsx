"use client";

import { cn } from "cn";
import { Heart } from "lucide-react";
import { useTranslations } from "next-intl";
import { useFavoriteIds, useToggleFavorite } from "../use-favorites";

type FavoriteButtonProps = {
  productId: number;
  productName: string;
  className?: string;
};

export function FavoriteButton({
  productId,
  productName,
  className,
}: FavoriteButtonProps) {
  const t = useTranslations("Favorites");
  const isSaved = useFavoriteIds().includes(productId);
  const toggle = useToggleFavorite();

  return (
    <button
      type="button"
      aria-pressed={isSaved}
      aria-label={t("toggle", { name: productName })}
      data-hint={isSaved ? t("remove") : t("add")}
      onClick={() => toggle.mutate({ id: productId, save: !isSaved })}
      className={cn(
        "grid size-11 place-items-center rounded-full bg-background transition-colors hover:bg-accent",
        className,
      )}
    >
      <Heart
        aria-hidden
        strokeWidth={1.5}
        className={cn(
          "size-5",
          isSaved && "fill-primary text-primary",
          isSaved && !toggle.isIdle && "pop",
        )}
      />
    </button>
  );
}
