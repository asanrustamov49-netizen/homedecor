import { getFormatter, getTranslations } from "next-intl/server";
import { Pagination } from "@/components/shared/pagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { requirePageAdmin } from "@/lib/auth/access";
import { paginationSchema } from "@/lib/http/pagination";
import { Link } from "@/lib/i18n/navigation";
import { formatPrice } from "@/lib/utils/price";
import { AdminTable } from "@/modules/admin/components/admin-table";
import { FilterTabs } from "@/modules/admin/components/filter-tabs";
import { PageHeader } from "@/modules/admin/components/page-header";
import { OrderPhotos } from "@/modules/orders/components/order-photos";
import { OrderStatus } from "@/modules/orders/components/order-status";
import { QuickStatus } from "@/modules/orders/components/quick-status";
import { listOrders } from "@/modules/orders/orders";
import { adminOrderFiltersSchema } from "@/modules/orders/schemas";
import {
  ORDER_STATUSES,
  type OrderStatus as Status,
} from "@/modules/orders/status";
import { countOrdersByStatus } from "@/modules/orders/summary";

type Filters = { status?: Status; q?: string; page?: number };

function hrefFor({ status, q, page }: Filters) {
  const params = new URLSearchParams();
  if (status) params.set("status", status);
  if (q) params.set("q", q);
  if (page) params.set("page", String(page));
  const search = params.toString();
  return search ? `/admin/orders?${search}` : "/admin/orders";
}

export default async function AdminOrdersPage({
  searchParams,
}: PageProps<"/[locale]/admin/orders">) {
  await requirePageAdmin("/admin/orders");
  const params = await searchParams;
  const filters = adminOrderFiltersSchema.parse(params);
  const { page } = paginationSchema.parse(params);
  const [t, statusName, format, counts, orders] = await Promise.all([
    getTranslations("Admin"),
    getTranslations("OrderStatus"),
    getFormatter(),
    countOrdersByStatus(),
    listOrders(filters, { page, limit: 20 }),
  ]);

  const allCount = Object.values(counts).reduce((sum, count) => sum + count, 0);

  return (
    <div className="grid grid-cols-1 gap-6">
      <PageHeader title={t("orders")} text={t("ordersText")} />
      <FilterTabs
        label={t("state")}
        tabs={[undefined, ...ORDER_STATUSES].map((status) => ({
          href: hrefFor({ status }),
          name: status ? statusName(status) : t("all"),
          count: status ? (counts[status] ?? 0) : allCount,
          isCurrent: status === filters.status,
        }))}
      />
      <form role="search" className="flex flex-wrap gap-3">
        <Input
          type="search"
          name="q"
          defaultValue={filters.q}
          aria-label={t("searchOrders")}
          placeholder={t("searchOrders")}
          className="flex-1 sm:max-w-80"
        />
        {filters.status && (
          <input type="hidden" name="status" value={filters.status} />
        )}
        <Button type="submit" variant="outline">
          {t("find")}
        </Button>
        {filters.q && (
          <Button asChild variant="ghost">
            <Link href={hrefFor({ status: filters.status })}>
              {t("resetSearch")}
            </Link>
          </Button>
        )}
      </form>
      {orders.items.length === 0 ? (
        <p className="text-muted-foreground">
          {allCount === 0 ? t("noOrders") : t("nothingFound")}
        </p>
      ) : (
        <AdminTable
          headers={[
            <span key="photo" className="sr-only">
              {t("photos")}
            </span>,
            t("number"),
            t("customer"),
            t("total"),
            t("state"),
            t("nextStep"),
          ]}
        >
          {orders.items.map((order) => (
            <tr key={order.id}>
              <td data-photo className="md:w-20 xl:w-32">
                <OrderPhotos photos={order.photos} />
              </td>
              <td>
                <Link
                  href={`/admin/orders/${order.id}`}
                  className="underline underline-offset-4"
                >
                  {order.orderNumber}
                </Link>
                <span className="block text-sm font-normal text-muted-foreground tabular-nums md:whitespace-nowrap">
                  {format.dateTime(new Date(order.createdAt), {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </span>
              </td>
              <td data-label={t("customer")}>{order.customerName}</td>
              <td
                data-label={t("total")}
                className="whitespace-nowrap tabular-nums"
              >
                {formatPrice(order.total)}
              </td>
              <td data-label={t("state")}>
                <OrderStatus status={order.status} />
              </td>
              <td data-action>
                <QuickStatus order={order} />
              </td>
            </tr>
          ))}
        </AdminTable>
      )}
      <Pagination
        page={orders.page}
        limit={orders.limit}
        total={orders.total}
        hrefForPage={(target) => hrefFor({ ...filters, page: target })}
      />
    </div>
  );
}
