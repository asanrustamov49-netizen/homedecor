import {
  CircleCheck,
  CircleX,
  Inbox,
  PackageCheck,
  PackageOpen,
  Truck,
  type LucideIcon,
} from "lucide-react";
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
import { listOrders } from "@/modules/orders/orders";
import {
  ORDER_STATUSES,
  type OrderStatus as Status,
} from "@/modules/orders/status";
import { getShopSummary } from "@/modules/orders/summary";
import { NewProductButton } from "@/modules/product/components/new-product-button";
import { StockLevel } from "@/modules/product/components/stock-level";

const STATUS_ICONS: Record<Status, LucideIcon> = {
  pending: Inbox,
  confirmed: CircleCheck,
  processing: PackageOpen,
  shipped: Truck,
  delivered: PackageCheck,
  cancelled: CircleX,
};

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
    listOrders({}, { page: 1, limit: 5 }),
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
      <div className="grid items-start gap-6 xl:grid-cols-2">
        <Panel
          title={t("latestOrders")}
          empty={orders.items.length === 0 && t("noOrders")}
        >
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
              <OrderStatus status={order.status} />
            </Row>
          ))}
        </Panel>
        <Panel
          title={t("lowStock")}
          empty={summary.lowStock.length === 0 && t("lowStockEmpty")}
        >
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
        </Panel>
      </div>
    </div>
  );
}

type PanelProps = {
  title: string;
  /** Shown instead of the list. */
  empty: string | false;
  children: ReactNode;
};

function Panel({ title, empty, children }: PanelProps) {
  return (
    <section className="rounded-lg bg-card p-5">
      <h2 className="mb-2 text-xl">{title}</h2>
      {empty ? (
        <p className="text-muted-foreground">{empty}</p>
      ) : (
        <ul>{children}</ul>
      )}
    </section>
  );
}

function Row({ children }: { children: ReactNode }) {
  return (
    <li className="relative -mx-2 flex items-center gap-3 rounded-md px-2 py-2 text-sm transition-colors hover:bg-secondary sm:gap-4 sm:text-base">
      {children}
    </li>
  );
}
