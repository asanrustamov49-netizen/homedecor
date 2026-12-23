"use client";

import { useTranslations } from "next-intl";
import { ConfirmButton } from "@/components/shared/confirm-button";
import { FormError } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { getNextStatuses, type OrderStatus } from "../status";
import { useChangeStatus } from "../use-change-status";

type StatusActionsProps = { orderId: number; status: OrderStatus };

export function StatusActions({ orderId, status }: StatusActionsProps) {
  const t = useTranslations("Admin");
  const { change, isPending, errorCode } = useChangeStatus(orderId);
  const next = getNextStatuses(status);

  return (
    <div className="grid gap-3">
      <FormError code={errorCode} />
      <div className="flex flex-wrap gap-3">
        {next.map((toStatus) =>
          toStatus === "cancelled" ? (
            <ConfirmButton
              key={toStatus}
              variant="outline"
              disabled={isPending}
              title={t("cancelOrderTitle")}
              text={t("cancelOrderText")}
              confirmLabel={t("statusActions.cancelled")}
              onConfirm={() => void change(toStatus)}
            >
              {t("statusActions.cancelled")}
            </ConfirmButton>
          ) : (
            <Button
              key={toStatus}
              type="button"
              variant="main"
              disabled={isPending}
              onClick={() => void change(toStatus)}
            >
              {t(`statusActions.${toStatus}`)}
            </Button>
          ),
        )}
      </div>
    </div>
  );
}
