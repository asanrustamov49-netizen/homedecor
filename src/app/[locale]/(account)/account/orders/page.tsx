import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import { EmptyState } from "@/components/shared/empty-state";
import { Pagination } from "@/components/shared/pagination";
import { Button } from "@/components/ui/button";
import { requirePageUser } from "@/lib/auth/access";
import { paginationSchema } from "@/lib/http/pagination";
import { Link } from "@/lib/i18n/navigation";
import { formatPrice } from "@/lib/utils/price";
import { OrderPhotos } from "@/modules/orders/components/order-photos";
import { OrderStatus } from "@/modules/orders/components/order-status";
import { listOrders } from "@/modules/orders/orders";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Orders");
  return { title: t("title"), robots: { index: false } };
}

export default async function OrdersPage({
  searchParams,
}: PageProps<"/[locale]/account/orders">) {
  const user = await requirePageUser("/account/orders");
  const { page } = paginationSchema.parse(await searchParams);
  const [t, format, orders] = await Promise.all([
    getTranslations("Orders"),
    getFormatter(),
    listOrders({ userId: user.id }, { page, limit: 10 }),
  ]);

  return (
    <div>
      <h1 className="mb-8 text-3xl">{t("title")}</h1>
      {orders.items.length === 0 ? (
        <EmptyState title={t("emptyTitle")} text={t("emptyText")}>
          <Button asChild>
            <Link href="/catalog">{t("toCatalog")}</Link>
          </Button>
        </EmptyState>
      ) : (
        <ul className="border-t border-border">
          {orders.items.map((order) => (
            <li
              key={order.id}
              className="relative flex flex-wrap items-center justify-between gap-x-5 gap-y-2 border-b border-border py-5 hover:bg-secondary/50"
            >
              <OrderPhotos photos={order.photos} />
              <div className="mr-auto">
                <Link
                  href={`/account/orders/${order.id}`}
                  className="font-medium after:absolute after:inset-0"
                >
                  {order.orderNumber}
                </Link>
                <p className="text-sm text-muted-foreground">
                  {format.dateTime(new Date(order.createdAt), {
                    dateStyle: "long",
                  })}{" "}
                  · {t("itemCount", { count: order.itemCount })}
                </p>
              </div>
              <div className="flex items-center gap-6">
                <OrderStatus status={order.status} />
                <span className="tabular-nums">{formatPrice(order.total)}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Pagination
        page={orders.page}
        limit={orders.limit}
        total={orders.total}
        hrefForPage={(target) => `/account/orders?page=${target}`}
      />
    </div>
  );
}
