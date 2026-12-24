"use client";

import { ShoppingBag } from "lucide-react";
import { useTranslations } from "next-intl";
import { IconLink } from "@/components/layout/icon-link";
import { useCartCount } from "../use-cart";

export function CartLink() {
  const t = useTranslations("Header");
  const count = useCartCount();

  return (
    <IconLink
      href="/cart"
      caption={t("cartShort")}
      label={t("cart", { count })}
      icon={ShoppingBag}
      count={count}
      prefetchOnIntent
    />
  );
}
