"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { Banknote } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import type { z } from "zod";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { FormError, FormField } from "@/components/shared/form-field";
import { Photo } from "@/components/shared/photo";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";
import { api, ApiError } from "@/lib/http/client";
import { setFormError } from "@/lib/http/form-error";
import { Link } from "@/lib/i18n/navigation";
import { formatPrice } from "@/lib/utils/price";
import type { Cart } from "@/modules/cart/cart";
import { useCart } from "@/modules/cart/use-cart";
import { DELIVERY_METHODS, getDeliveryCost } from "../delivery";
import type { Delivery } from "../last-delivery";
import type { Order } from "../orders";
import { checkoutSchema } from "../schemas";

type CheckoutFormProps = {
  customerName: string;
  phone: string;
  lastDelivery: Delivery | null;
};

/** Spelled the same in both languages. */
const CAPITAL = "Бишкек";

const FIELDS = [
  "customerName",
  "phone",
  "city",
  "address",
  "deliveryMethod",
  "comment",
] as const;

export function CheckoutForm(props: CheckoutFormProps) {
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
        <Button asChild>
          <Link href="/catalog">{t("toCatalog")}</Link>
        </Button>
      </EmptyState>
    );
  }

  return <CheckoutFields {...props} cart={cart} />;
}

function CheckoutFields({
  customerName,
  phone,
  lastDelivery,
  cart,
}: CheckoutFormProps & { cart: Cart }) {
  const t = useTranslations("Checkout");
  const locale = useLocale();
  const queryClient = useQueryClient();
  // One key per attempt: after a lost connection a repeated request returns
  // the order that was already created instead of a second one.
  const [idempotencyKey] = useState(() => crypto.randomUUID());
  const {
    register,
    handleSubmit,
    setError,
    setValue,
    getValues,
    control,
    formState,
  } = useForm<
    z.input<typeof checkoutSchema>,
    unknown,
    z.output<typeof checkoutSchema>
  >({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      customerName,
      phone,
      city: lastDelivery?.city ?? CAPITAL,
      address: lastDelivery?.address ?? "",
      deliveryMethod: lastDelivery?.deliveryMethod ?? "bishkek",
      comment: "",
    },
  });
  const { errors, isSubmitting, isSubmitSuccessful } = formState;
  const deliveryMethod = useWatch({ control, name: "deliveryMethod" });
  const deliveryCost = getDeliveryCost(deliveryMethod);
  const total = cart.subtotal + deliveryCost;
  const hasShortage = cart.items.some(
    (line) => line.quantity > line.maxQuantity,
  );

  /** The delivery method already tells the city, so nobody types it twice. */
  function fillCity(method: string) {
    const city = getValues("city");
    if (method === "bishkek" && city === "") {
      setValue("city", CAPITAL);
    } else if (method !== "bishkek" && city === CAPITAL) {
      setValue("city", "");
    }
  }

  const onSubmit = handleSubmit(async (values) => {
    try {
      const { data: order } = await api.post<Order>(
        "/orders",
        { ...values, expectedTotal: total },
        { headers: { "Idempotency-Key": idempotencyKey } },
      );
      // A full page load also refreshes the cart in the header.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign(`/${locale}/account/orders/${order.id}?created=1`);
    } catch (error) {
      setFormError(error, [...FIELDS], setError);
      if (error instanceof ApiError && error.code !== "network_error") {
        // Prices or stock could have changed: show the current ones.
        await queryClient.invalidateQueries({ queryKey: ["cart"] });
      }
    }
  });

  return (
    <form
      method="post"
      noValidate
      onSubmit={onSubmit}
      className="grid gap-10 lg:grid-cols-[1fr_24rem] lg:gap-16"
    >
      <div className="grid content-start gap-10">
        <FormError code={errors.root?.message} />
        <fieldset className="grid gap-5 sm:grid-cols-2">
          <legend className="mb-5 font-display text-xl">{t("contacts")}</legend>
          <FormField label={t("name")} errorCode={errors.customerName?.message}>
            {(field) => (
              <Input
                {...field}
                {...register("customerName")}
                autoComplete="name"
              />
            )}
          </FormField>
          <FormField
            label={t("phone")}
            hint={t("phoneHint")}
            errorCode={errors.phone?.message}
          >
            {(field) => (
              <Input
                {...field}
                {...register("phone")}
                type="tel"
                autoComplete="tel"
              />
            )}
          </FormField>
        </fieldset>

        <fieldset className="grid gap-5">
          <legend className="mb-5 font-display text-xl">{t("delivery")}</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {DELIVERY_METHODS.map((method) => (
              <label
                key={method}
                className="flex min-h-14 cursor-pointer items-center gap-3 rounded-sm border border-input bg-card px-4 transition-colors hover:border-primary has-checked:border-primary has-checked:bg-accent has-checked:ring-1 has-checked:ring-primary"
              >
                <input
                  type="radio"
                  value={method}
                  {...register("deliveryMethod", {
                    onChange: (event) => fillCity(event.target.value),
                  })}
                  className="check"
                />
                <span className="flex-1">{t(`methods.${method}`)}</span>
                <span className="text-sm tabular-nums">
                  {formatPrice(getDeliveryCost(method))}
                </span>
              </label>
            ))}
          </div>
          <FormField label={t("city")} errorCode={errors.city?.message}>
            {(field) => (
              <Input
                {...field}
                {...register("city")}
                autoComplete="address-level2"
              />
            )}
          </FormField>
          <FormField
            label={t("address")}
            hint={t("addressHint")}
            errorCode={errors.address?.message}
          >
            {(field) => (
              <Input
                {...field}
                {...register("address")}
                autoComplete="street-address"
              />
            )}
          </FormField>
          <FormField label={t("comment")} errorCode={errors.comment?.message}>
            {(field) => <Textarea {...field} {...register("comment")} />}
          </FormField>
        </fieldset>

        <section>
          <h2 className="mb-3 text-xl">{t("payment")}</h2>
          <p className="flex items-center gap-3 rounded-sm bg-secondary px-4 py-3.5">
            <Banknote aria-hidden className="size-5" strokeWidth={1.75} />
            {t("cashOnDelivery")}
          </p>
        </section>
      </div>

      <section className="grid gap-5 self-start rounded-lg bg-secondary p-5 lg:sticky lg:top-32 lg:p-8">
        <h2 className="text-xl">{t("order")}</h2>
        <ul className="grid gap-3 text-sm">
          {cart.items.map((line) => (
            <li
              key={line.variantId}
              className="grid grid-cols-[3.5rem_1fr_auto] items-center gap-3"
            >
              <span className="relative aspect-square overflow-hidden rounded-sm bg-muted">
                <Photo src={line.imageUrl} alt="" sizes="56px" />
              </span>
              <span>
                {line.name[locale]} × {line.quantity}
                {line.quantity > line.maxQuantity && (
                  <span className="block text-destructive">
                    {t("lineShort", { count: line.maxQuantity })}
                  </span>
                )}
              </span>
              <span className="whitespace-nowrap tabular-nums">
                {formatPrice(line.price * line.quantity)}
              </span>
            </li>
          ))}
        </ul>
        <dl className="grid grid-cols-[1fr_auto] gap-y-2 border-t border-foreground/15 pt-4 tabular-nums [&>dd]:text-right">
          <dt>{t("subtotal")}</dt>
          <dd>{formatPrice(cart.subtotal)}</dd>
          <dt>{t("deliveryCost")}</dt>
          <dd>{formatPrice(deliveryCost)}</dd>
          <dt className="pt-2 text-lg font-medium">{t("total")}</dt>
          <dd className="pt-2 text-lg font-medium">{formatPrice(total)}</dd>
        </dl>
        {hasShortage ? (
          <Button asChild variant="outline">
            <Link href="/cart">{t("fixCart")}</Link>
          </Button>
        ) : (
          <Button
            type="submit"
            variant="main"
            disabled={isSubmitting || isSubmitSuccessful}
            className="min-h-13 text-base"
          >
            {isSubmitting ? t("sending") : t("submit")}
          </Button>
        )}
      </section>
    </form>
  );
}
