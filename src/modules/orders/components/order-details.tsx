import { useFormatter, useLocale, useTranslations } from "next-intl";
import { Photo } from "@/components/shared/photo";
import { formatPrice } from "@/lib/utils/price";
import type { Order } from "../orders";

/** The content of an order for the customer and for the administrator. */
export function OrderDetails({ order }: { order: Order }) {
  const t = useTranslations("Orders");
  const checkout = useTranslations("Checkout");
  const colorName = useTranslations("Colors");
  const statusName = useTranslations("OrderStatus");
  const format = useFormatter();
  const locale = useLocale();
  const contacts = [
    [t("recipient"), order.customerName],
    [t("phone"), order.phone],
    [t("address"), `${order.city}, ${order.address}`],
    [t("delivery"), checkout(`methods.${order.deliveryMethod}`)],
    [t("payment"), checkout("cashOnDelivery")],
    [t("comment"), order.comment],
  ];

  return (
    <div className="grid gap-10">
      <section>
        <h2 className="mb-2 text-xl">{t("items")}</h2>
        <ul>
          {order.items.map((item) => (
            <li
              key={item.id}
              className="grid grid-cols-[5rem_1fr] items-center gap-x-4 gap-y-1 sm:grid-cols-[5rem_1fr_auto] border-b border-border py-4"
            >
              <div className="relative aspect-4/3 overflow-hidden rounded-sm bg-muted max-sm:row-span-2">
                <Photo src={item.imageUrl} alt="" sizes="80px" />
              </div>
              <div>
                <p>{item.name[locale]}</p>
                <p className="text-sm text-muted-foreground">
                  {colorName(item.color)} · {item.quantity} ×{" "}
                  {formatPrice(item.unitPrice)}
                </p>
              </div>
              <p className="font-medium tabular-nums max-sm:col-start-2">
                {formatPrice(item.lineTotal)}
              </p>
            </li>
          ))}
        </ul>
        <dl className="mt-4 ml-auto grid max-w-xs grid-cols-[1fr_auto] gap-y-1.5 tabular-nums [&>dd]:text-right">
          <dt>{checkout("subtotal")}</dt>
          <dd>{formatPrice(order.subtotal)}</dd>
          <dt>{checkout("deliveryCost")}</dt>
          <dd>{formatPrice(order.deliveryCost)}</dd>
          <dt className="font-medium">{checkout("total")}</dt>
          <dd className="font-medium">{formatPrice(order.total)}</dd>
        </dl>
      </section>

      <div className="grid gap-10 md:grid-cols-2">
        <section>
          <h2 className="mb-4 text-xl">{t("details")}</h2>
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
            {contacts
              .filter(([, value]) => value)
              .map(([label, value]) => (
                <div key={label} className="contents">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="wrap-anywhere">{value}</dd>
                </div>
              ))}
          </dl>
        </section>
        <section>
          <h2 className="mb-4 text-xl">{t("history")}</h2>
          <ol className="grid gap-2 text-sm">
            {order.history.map((entry) => (
              <li key={entry.toStatus} className="flex justify-between gap-4">
                <span>{statusName(entry.toStatus)}</span>
                <time
                  dateTime={entry.createdAt}
                  className="text-muted-foreground tabular-nums"
                >
                  {format.dateTime(new Date(entry.createdAt), {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </time>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
