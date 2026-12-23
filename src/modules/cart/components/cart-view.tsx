"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { FormError } from "@/components/shared/form-field";
import { Photo } from "@/components/shared/photo";
import { QuantityInput } from "@/components/shared/quantity-input";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { Skeleton } from "@/components/ui/skeleton";
import { useViewer } from "@/lib/auth/viewer-store";
import { ApiError } from "@/lib/http/client";
import { Link } from "@/lib/i18n/navigation";
import { formatPrice } from "@/lib/utils/price";
import type { CartLine } from "../cart";
import { useGuestCart } from "../guest-cart";
import { mergeGuestCart } from "../merge-guest-data";
import { useCart, useCartChange } from "../use-cart";

type CartViewProps = { deliveryNote: string };

function CartRow({ line }: { line: CartLine }) {
  const t = useTranslations("Cart");
  const colorName = useTranslations("Colors");
  const locale = useLocale();
  const change = useCartChange();
  const isShort = line.quantity > line.maxQuantity;
  const name = line.name[locale];

  return (
    <li className="grid grid-cols-[6rem_1fr] gap-4 border-b border-border py-6 sm:grid-cols-[9rem_1fr] sm:gap-6">
      <div className="relative aspect-4/3 self-start overflow-hidden rounded-md bg-muted">
        <Photo src={line.imageUrl} alt="" sizes="144px" />
      </div>
      <div className="grid gap-3">
        <div className="flex flex-wrap justify-between gap-x-6 gap-y-1">
          <h2 className="font-sans text-base font-medium">
            <Link
              href={`/product/${line.slug}?variant=${line.variantId}`}
              className="underline-offset-4 hover:underline"
            >
              {name}
            </Link>
          </h2>
          <p className="text-lg font-semibold tabular-nums">
            {formatPrice(line.price * line.quantity)}
          </p>
        </div>
        <p className="text-sm text-muted-foreground">
          {colorName(line.color)}
          {line.quantity > 1 &&
            ` · ${t("each", { price: formatPrice(line.price) })}`}
        </p>
        {isShort && (
          <p role="status" className="text-sm text-destructive">
            {line.maxQuantity === 0
              ? t("lineUnavailable")
              : t("lineShort", { count: line.maxQuantity })}
          </p>
        )}
        {change.isError && (
          <FormError
            code={
              change.error instanceof ApiError
                ? change.error.code
                : "network_error"
            }
          />
        )}
        <div className="flex flex-wrap items-center gap-4">
          {line.maxQuantity > 0 && (
            <QuantityInput
              value={line.quantity}
              max={line.maxQuantity}
              label={t("quantityOf", { name })}
              onChange={(quantity) =>
                change.mutate({
                  type: "set",
                  variantId: line.variantId,
                  quantity,
                })
              }
            />
          )}
          <button
            type="button"
            aria-label={t("removeItem", { name })}
            disabled={change.isPending}
            onClick={() =>
              change.mutate({ type: "remove", variantId: line.variantId })
            }
            className="min-h-11 text-sm underline underline-offset-4 disabled:opacity-50"
          >
            {t("remove")}
          </button>
        </div>
      </div>
    </li>
  );
}

/** Appears when the cart could not be moved to the account after signing in. */
function UnmergedCart() {
  const t = useTranslations("Cart");
  const queryClient = useQueryClient();
  const isCustomer = useViewer((state) => state.viewer === "customer");
  const hasGuestItems = useGuestCart((state) => state.items.length > 0);
  const [isPending, setIsPending] = useState(false);

  if (!isCustomer || !hasGuestItems) {
    return null;
  }

  async function retry() {
    setIsPending(true);
    try {
      await mergeGuestCart();
    } catch {
      // The notice stays on the page, so the customer can try again.
    }
    await queryClient.invalidateQueries({ queryKey: ["cart"] });
    setIsPending(false);
  }

  return (
    <div className="mb-6">
      <Notice>
        <div className="flex flex-wrap items-center justify-between gap-3">
          {t("unmerged")}
          <Button
            type="button"
            variant="outline"
            size="small"
            disabled={isPending}
            onClick={retry}
          >
            {t("mergeAgain")}
          </Button>
        </div>
      </Notice>
    </div>
  );
}

function CartContent({ deliveryNote }: CartViewProps) {
  const t = useTranslations("Cart");
  const { data: cart, isError, refetch } = useCart();

  if (isError && !cart) {
    return <ErrorState onRetry={() => void refetch()} />;
  }
  if (!cart) {
    return <Skeleton className="h-96" />;
  }
  if (cart.items.length === 0) {
    return (
      <EmptyState title={t("emptyTitle")} text={t("emptyText")}>
        <Button asChild variant="main">
          <Link href="/catalog">{t("toCatalog")}</Link>
        </Button>
      </EmptyState>
    );
  }

  const canOrder = cart.items.every(
    (line) => line.quantity <= line.maxQuantity,
  );

  return (
    <div className="flex flex-col gap-8 lg:grid lg:grid-cols-[1fr_24rem] lg:gap-16">
      <ul className="border-t border-border">
        {cart.items.map((line) => (
          <CartRow key={line.variantId} line={line} />
        ))}
      </ul>
      <section className="sticky bottom-(--phone-bar) z-10 -mx-5 grid gap-2.5 border-t border-border bg-secondary px-5 py-3 lg:top-32 lg:bottom-auto lg:mx-0 lg:gap-5 lg:self-start lg:rounded-lg lg:border-0 lg:p-8">
        <h2 className="sr-only text-xl lg:not-sr-only">{t("summary")}</h2>
        <p className="flex justify-between gap-4 text-lg tabular-nums">
          <span>{t("subtotal")}</span>
          <span className="font-semibold">{formatPrice(cart.subtotal)}</span>
        </p>
        <p className="text-sm text-muted-foreground">{deliveryNote}</p>
        {canOrder ? (
          <Button asChild variant="main">
            <Link href="/checkout">{t("checkout")}</Link>
          </Button>
        ) : (
          <>
            <Button type="button" variant="main" disabled>
              {t("checkout")}
            </Button>
            <p className="text-sm">{t("fixLines")}</p>
          </>
        )}
      </section>
    </div>
  );
}

export function CartView({ deliveryNote }: CartViewProps) {
  return (
    <>
      <UnmergedCart />
      <CartContent deliveryNote={deliveryNote} />
    </>
  );
}
