"use client";

import { useState } from "react";
import { api, ApiError } from "@/lib/http/client";
import { useRouter } from "@/lib/i18n/navigation";
import type { OrderStatus } from "./status";

export function useChangeStatus(orderId: number) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);
  const [errorCode, setErrorCode] = useState<string>();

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

  return { change, isPending, errorCode };
}
