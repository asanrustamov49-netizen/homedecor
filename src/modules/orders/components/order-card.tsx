import { useFormatter, useTranslations } from "next-intl";
import { Link } from "@/lib/i18n/navigation";
import { formatPrice } from "@/lib/utils/price";
import type { OrderSummary } from "../orders";
import { OrderPhotos } from "./order-photos";
import { OrderStatus } from "./order-status";

/** An order in the lists of a customer. Its place decides about the frame. */
export function OrderCard({ order }: { order: OrderSummary }) {
  const t = useTranslations("Orders");
  const format = useFormatter();

  return (
    <article className="relative flex flex-wrap items-center gap-x-5 gap-y-3">
      <OrderPhotos photos={order.photos} isLarge />
      <div className="mr-auto">
        <Link
          href={`/account/orders/${order.id}`}
          className="font-medium after:absolute after:inset-0"
        >
          {order.orderNumber}
        </Link>
        <p className="text-sm text-muted-foreground">
          {format.dateTime(new Date(order.createdAt), { dateStyle: "long" })}
        </p>
        <p className="text-sm text-muted-foreground">
          {t("itemCount", { count: order.itemCount })}
        </p>
      </div>
      <div className="flex items-center gap-x-5 gap-y-2 max-sm:w-full max-sm:justify-between sm:flex-col sm:items-end">
        <OrderStatus status={order.status} />
        <span className="font-medium tabular-nums">
          {formatPrice(order.total)}
        </span>
      </div>
    </article>
  );
}
