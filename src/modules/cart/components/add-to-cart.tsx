"use client";

import { ShoppingBag } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { FormError } from "@/components/shared/form-field";
import { QuantityInput } from "@/components/shared/quantity-input";
import { Button } from "@/components/ui/button";
import { useViewer } from "@/lib/auth/viewer-store";
import { ApiError } from "@/lib/http/client";
import { Link } from "@/lib/i18n/navigation";
import { formatPrice } from "@/lib/utils/price";
import { useCart, useCartChange } from "../use-cart";

type AddToCartProps = {
  variantId: number;
  price: number;
  maxQuantity: number;
};

export function AddToCart({ variantId, price, maxQuantity }: AddToCartProps) {
  const t = useTranslations("Cart");
  const isReady = useViewer((state) => state.viewer !== "unknown");
  const [chosen, setChosen] = useState(1);
  const { data } = useCart();
  const change = useCartChange();
  const inCart =
    data?.items.find((item) => item.variantId === variantId)?.quantity ?? 0;
  const canAdd = Math.max(0, maxQuantity - inCart);
  const quantity = Math.max(1, Math.min(chosen, canAdd));

  return (
    <div className="flex flex-wrap items-center gap-3">
      <QuantityInput
        value={quantity}
        max={canAdd}
        label={t("quantity")}
        onChange={setChosen}
      />
      {/* On a phone the price and the button are always in sight. */}
      <div className="buy-bar fixed inset-x-0 bottom-(--phone-bar) z-20 grid gap-2 border-t border-border bg-background px-5 py-2.5 lg:contents">
        <div className="grid gap-2 empty:hidden lg:order-last lg:w-full">
          {change.isError && (
            <FormError
              code={
                change.error instanceof ApiError
                  ? change.error.code
                  : "network_error"
              }
            />
          )}
          {inCart > 0 && (
            <div className="flex items-center justify-between gap-3 rounded-md bg-accent pl-4 text-sm">
              <p role="status">{t("inCart", { count: inCart })}</p>
              <Link
                href="/cart"
                className="flex min-h-11 items-center px-4 font-semibold text-primary underline-offset-4 hover:underline"
              >
                {t("goToCart")}
              </Link>
            </div>
          )}
        </div>
        <div className="flex items-center gap-4 lg:flex-1">
          <p
            aria-hidden
            className="text-lg font-semibold whitespace-nowrap tabular-nums lg:hidden"
          >
            {formatPrice(price)}
          </p>
          <Button
            type="button"
            variant="main"
            disabled={!isReady || canAdd === 0 || change.isPending}
            onClick={() =>
              change.mutate(
                { type: "add", variantId, quantity },
                { onSuccess: () => setChosen(1) },
              )
            }
            className="min-h-12 flex-1 text-base"
          >
            {maxQuantity > 0 && <ShoppingBag aria-hidden className="size-5" />}
            {maxQuantity === 0 ? t("unavailable") : t("add")}
          </Button>
        </div>
      </div>
    </div>
  );
}
