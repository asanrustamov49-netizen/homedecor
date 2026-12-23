"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { ConfirmButton } from "@/components/shared/confirm-button";
import { FormError } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { api, ApiError } from "@/lib/http/client";
import { useRouter } from "@/lib/i18n/navigation";
import { getNextStatuses, type OrderStatus } from "../status";

type StatusActionsProps = { orderId: number; status: OrderStatus };

export function StatusActions({ orderId, status }: StatusActionsProps) {
  const t = useTranslations("Admin");
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);
  const [errorCode, setErrorCode] = useState<string>();
  const next = getNextStatuses(status);

  async function change(toStatus: OrderStatus) {
    setIsPending(true);
    setErrorCode(undefined);
    try {
      await api.patch(`/admin/orders/${orderId}/status`, { status: toStatus });
    } catch (error) {
      setErrorCode(error instanceof ApiError ? error.code : "network_error");
    }
    // After a conflict the page shows the status set by somebody else.
    router.refresh();
    setIsPending(false);
  }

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
