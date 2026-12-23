import { cn } from "cn";
import { useTranslations } from "next-intl";
import type { OrderStatus as Status } from "../status";

export function OrderStatus({ status }: { status: Status }) {
  const t = useTranslations("OrderStatus");
  const hint = useTranslations("OrderStatusHint");

  return (
    <span
      data-hint={hint(status)}
      className={cn(
        "inline-block rounded-full px-3 py-1 text-sm whitespace-nowrap",
        status === "cancelled"
          ? "bg-muted text-muted-foreground"
          : status === "delivered"
            ? "bg-primary text-primary-foreground"
            : "bg-accent text-primary",
      )}
    >
      {t(status)}
    </span>
  );
}
