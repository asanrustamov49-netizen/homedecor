"use client";

import { useTranslations } from "next-intl";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Button } from "@/components/ui/button";
import { Link } from "@/lib/i18n/navigation";
import {
  ProductGrid,
  ProductGridSkeleton,
} from "@/modules/catalog/components/product-grid";
import { useFavorites } from "../use-favorites";

export function FavoritesView() {
  const t = useTranslations("Favorites");
  const { data, isError, refetch } = useFavorites();

  if (isError) {
    return <ErrorState onRetry={() => void refetch()} />;
  }
  if (!data) {
    return <ProductGridSkeleton count={4} />;
  }

  const saved = data.items.filter(({ id }) => data.productIds.includes(id));

  return saved.length > 0 ? (
    <ProductGrid products={saved} />
  ) : (
    <EmptyState title={t("emptyTitle")} text={t("emptyText")}>
      <Button asChild variant="main">
        <Link href="/catalog">{t("toCatalog")}</Link>
      </Button>
    </EmptyState>
  );
}
