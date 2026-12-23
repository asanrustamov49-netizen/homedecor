"use client";

import { useTranslations } from "next-intl";
import { FormError } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import type { OrderSummary } from "../orders";
import { getNextStatuses } from "../status";
import { useChangeStatus } from "../use-change-status";

type QuickStatusProps = {
  order: Pick<OrderSummary, "id" | "orderNumber" | "status">;
};

/** Moves an order one step on without opening it. Cancelling is on its page. */
export function QuickStatus({ order }: QuickStatusProps) {
  const t = useTranslations("Admin");
  const { change, isPending, errorCode } = useChangeStatus(order.id);
  const next = getNextStatuses(order.status).find(
    (status) => status !== "cancelled",
  );

  if (!next) {
    return null;
  }

  // Above the link that covers the whole row.
  return (
    <div className="relative z-1 grid gap-2">
      <Button
        type="button"
        variant="outline"
        size="small"
        disabled={isPending}
        aria-label={`${t(`statusActions.${next}`)}: ${order.orderNumber}`}
        onClick={() => void change(next)}
        className="min-h-11 whitespace-nowrap"
      >
        {t(`statusActions.${next}`)}
      </Button>
      <FormError code={errorCode} />
    </div>
  );
}
