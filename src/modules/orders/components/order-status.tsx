import { cn } from "cn";
import { useTranslations } from "next-intl";
import type { OrderStatus as Status } from "../status";

export function OrderStatus({ status }: { status: Status }) {
  const t = useTranslations("OrderStatus");

  return (
    <span
      className={cn(
        "inline-block rounded-sm px-2.5 py-1 text-sm whitespace-nowrap",
        status === "cancelled"
          ? "bg-muted text-muted-foreground"
          : status === "delivered"
            ? "bg-primary text-primary-foreground"
            : "bg-secondary",
      )}
    >
      {t(status)}
    </span>
  );
}
