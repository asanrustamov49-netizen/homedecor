import { cn } from "cn";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { Photo } from "@/components/shared/photo";
import { requirePageAdmin } from "@/lib/auth/access";
import { Link } from "@/lib/i18n/navigation";
import { formatPrice } from "@/lib/utils/price";
import { PageHeader } from "@/modules/admin/components/page-header";
import { listAllCategories } from "@/modules/catalog/manage-categories";
import { OrderPhotos } from "@/modules/orders/components/order-photos";
import { OrderStatus } from "@/modules/orders/components/order-status";
import { QuickStatus } from "@/modules/orders/components/quick-status";
import { STATUS_ICONS } from "@/modules/orders/components/status-icons";
import { listOrders } from "@/modules/orders/orders";
import { ORDER_STATUSES } from "@/modules/orders/status";
import { getShopSummary } from "@/modules/orders/summary";
import { NewProductButton } from "@/modules/product/components/new-product-button";
import { StockLevel } from "@/modules/product/components/stock-level";

export default async function AdminPage() {
  await requirePageAdmin("/admin");
  const [
    t,
    statusName,
    colorName,
    format,
    locale,
    summary,
    orders,
    categories,
  ] = await Promise.all([
    getTranslations("Admin"),
    getTranslations("OrderStatus"),
    getTranslations("Colors"),
    getFormatter(),
    getLocale(),
    getShopSummary(),
    listOrders({ isOpen: true }, { page: 1, limit: 6 }),
    listAllCategories(),
  ]);
  const newOrders = summary.ordersByStatus.pending ?? 0;

  return (
    <div className="grid grid-cols-1 gap-6">
      <PageHeader
        title={t("summary")}
        text={
          newOrders > 0
            ? t("ordersWaiting", { count: newOrders })
            : t("noOrdersWaiting")
        }
      >
        <NewProductButton categories={categories} />
      </PageHeader>
      <ul
        aria-label={t("orders")}
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6"
      >
        {ORDER_STATUSES.map((status) => {
          const Icon = STATUS_ICONS[status];
          const isWaiting = status === "pending" && newOrders > 0;
          return (
            <li
              key={status}
              className={cn(
                "relative rounded-lg p-4 transition-colors",
                isWaiting
                  ? "bg-primary text-white hover:bg-footer"
                  : "bg-card hover:bg-accent",
              )}
            >
              <Icon aria-hidden className="size-6" strokeWidth={1.75} />
              <p className="mt-3 font-display text-3xl font-semibold tabular-nums">
                {summary.ordersByStatus[status] ?? 0}
              </p>
              <Link
                href={`/admin/orders?status=${status}`}
                className="text-sm after:absolute after:inset-0"
              >
                {statusName(status)}
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="grid items-start gap-6 xl:grid-cols-[3fr_2fr]">
        <div className="grid grid-cols-1 gap-6">
          <Panel
            title={t("todo")}
            action={
              <Link
                href="/admin/orders"
                className="inline-flex min-h-11 items-center text-sm text-primary underline underline-offset-4"
              >
                {t("allOrders")}
              </Link>
            }
          >
            {orders.items.length === 0 ? (
              <p className="text-muted-foreground">{t("todoEmpty")}</p>
            ) : (
              <ul>
                {orders.items.map((order) => (
                  <Row key={order.id}>
                    <OrderPhotos photos={order.photos} />
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="font-medium after:absolute after:inset-0"
                      >
                        {order.customerName}
                      </Link>
                      <p className="text-sm text-muted-foreground tabular-nums">
                        {formatPrice(order.total)},{" "}
                        {format.dateTime(new Date(order.createdAt), {
                          day: "numeric",
                          month: "long",
                        })}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 max-sm:w-full max-sm:justify-between">
                      <OrderStatus status={order.status} />
                      <QuickStatus order={order} />
                    </div>
                  </Row>
                ))}
              </ul>
            )}
          </Panel>
          <Panel title={t("sales")} text={t("salesText")}>
            <dl className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {summary.sales.map(({ days, count, total }) => (
                <div
                  key={days}
                  className="flex flex-wrap items-baseline justify-between gap-x-4 sm:block"
                >
                  <dt className="text-sm text-muted-foreground">
                    {t("days", { days })}
                  </dt>
                  <dd className="text-right sm:text-left">
                    <span className="font-display text-xl font-semibold tabular-nums">
                      {formatPrice(total)}
                    </span>
                    <span className="block text-sm text-muted-foreground">
                      {t("ordersCount", { count })}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
          </Panel>
        </div>
        <Panel title={t("lowStock")}>
          {summary.lowStock.length === 0 ? (
            <p className="text-muted-foreground">{t("lowStockEmpty")}</p>
          ) : (
            <ul>
              {" "}
              {summary.lowStock.map((variant) => (
                <Row key={variant.sku}>
                  <div className="relative size-14 shrink-0 overflow-hidden rounded-md bg-muted">
                    <Photo src={variant.imageUrl} alt="" sizes="56px" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/admin/products/${variant.productId}`}
                      className="font-medium after:absolute after:inset-0"
                    >
                      {variant.name[locale]}
                    </Link>
                    <p className="text-sm wrap-anywhere text-muted-foreground">
                      {colorName(variant.color)}, {variant.sku}
                    </p>
                  </div>
                  <StockLevel quantity={variant.stockQuantity} />
                </Row>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}

type PanelProps = {
  title: string;
  text?: string;
  /** A link next to the title. */
  action?: ReactNode;
  children: ReactNode;
};

function Panel({ title, text, action, children }: PanelProps) {
  return (
    <section className="rounded-lg bg-card p-5">
      <div className="mb-2 flex min-h-11 flex-wrap items-center justify-between gap-x-4">
        <h2 className="text-xl">{title}</h2>
        {text && <p className="text-sm text-muted-foreground">{text}</p>}
        {action}
      </div>
      {children}
    </section>
  );
}

function Row({ children }: { children: ReactNode }) {
  return (
    <li className="relative -mx-2 flex flex-wrap items-center gap-3 rounded-md px-2 py-2.5 text-sm transition-colors hover:bg-secondary sm:gap-4 sm:text-base">
      {children}
    </li>
  );
}
