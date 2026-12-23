import { getFormatter, getTranslations } from "next-intl/server";
import { Pagination } from "@/components/shared/pagination";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/field";
import { requirePageAdmin } from "@/lib/auth/access";
import { paginationSchema } from "@/lib/http/pagination";
import { Link } from "@/lib/i18n/navigation";
import { formatPrice } from "@/lib/utils/price";
import { AdminTable } from "@/modules/admin/components/admin-table";
import { PageHeader } from "@/modules/admin/components/page-header";
import { OrderPhotos } from "@/modules/orders/components/order-photos";
import { OrderStatus } from "@/modules/orders/components/order-status";
import { listOrders } from "@/modules/orders/orders";
import { adminOrderFiltersSchema } from "@/modules/orders/schemas";
import { ORDER_STATUSES } from "@/modules/orders/status";

export default async function AdminOrdersPage({
  searchParams,
}: PageProps<"/[locale]/admin/orders">) {
  await requirePageAdmin("/admin/orders");
  const params = await searchParams;
  const filters = adminOrderFiltersSchema.parse(params);
  const { page } = paginationSchema.parse(params);
  const [t, statusName, format, orders] = await Promise.all([
    getTranslations("Admin"),
    getTranslations("OrderStatus"),
    getFormatter(),
    listOrders(filters, { page, limit: 20 }),
  ]);

  return (
    <div className="grid grid-cols-1 gap-6">
      <PageHeader title={t("orders")} text={t("ordersText")} />
      <form role="search" className="flex flex-wrap gap-3">
        <Input
          type="search"
          name="q"
          defaultValue={filters.q}
          aria-label={t("searchOrders")}
          placeholder={t("searchOrders")}
          className="sm:w-80"
        />
        <Select
          name="status"
          defaultValue={filters.status ?? ""}
          aria-label={t("state")}
          className="sm:w-52"
        >
          <option value="">{t("allStatuses")}</option>
          {ORDER_STATUSES.map((status) => (
            <option key={status} value={status}>
              {statusName(status)}
            </option>
          ))}
        </Select>
        <Button type="submit" variant="outline">
          {t("find")}
        </Button>
      </form>
      {orders.items.length === 0 ? (
        <p className="text-muted-foreground">{t("nothingFound")}</p>
      ) : (
        <AdminTable
          headers={[
            <span key="photo" className="sr-only">
              {t("photos")}
            </span>,
            t("number"),
            t("date"),
            t("customer"),
            t("total"),
            t("state"),
          ]}
        >
          {orders.items.map((order) => (
            <tr key={order.id}>
              <td data-photo className="md:w-32">
                <OrderPhotos photos={order.photos} />
              </td>
              <td>
                <Link
                  href={`/admin/orders/${order.id}`}
                  className="underline underline-offset-4"
                >
                  {order.orderNumber}
                </Link>
              </td>
              <td
                data-label={t("date")}
                className="tabular-nums md:whitespace-nowrap"
              >
                {format.dateTime(new Date(order.createdAt), {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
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
            </tr>
          ))}
        </AdminTable>
      )}
      <Pagination
        page={orders.page}
        limit={orders.limit}
        total={orders.total}
        hrefForPage={(target) =>
          `/admin/orders?${new URLSearchParams({
            q: filters.q ?? "",
            status: filters.status ?? "",
            page: String(target),
          })}`
        }
      />
    </div>
  );
}
