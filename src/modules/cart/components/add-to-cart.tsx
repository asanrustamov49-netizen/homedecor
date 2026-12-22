"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { FormError } from "@/components/shared/form-field";
import { QuantityInput } from "@/components/shared/quantity-input";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { useViewer } from "@/lib/auth/viewer-store";
import { ApiError } from "@/lib/http/client";
import { Link } from "@/lib/i18n/navigation";
import { useCart, useCartChange } from "../use-cart";

type AddToCartProps = { variantId: number; maxQuantity: number };

export function AddToCart({ variantId, maxQuantity }: AddToCartProps) {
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
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-3">
        <QuantityInput
          value={quantity}
          max={canAdd}
          label={t("quantity")}
          onChange={setChosen}
        />
        <Button
          type="button"
          disabled={!isReady || canAdd === 0 || change.isPending}
          onClick={() =>
            change.mutate(
              { type: "add", variantId, quantity },
              { onSuccess: () => setChosen(1) },
            )
          }
          className="min-w-44 flex-1"
        >
          {maxQuantity === 0 ? t("unavailable") : t("add")}
        </Button>
      </div>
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
        <Notice>
          {t("inCart", { count: inCart })}{" "}
          <Link href="/cart" className="underline underline-offset-4">
            {t("goToCart")}
          </Link>
        </Notice>
      )}
    </div>
  );
}
