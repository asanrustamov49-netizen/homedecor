import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { EmptyState } from "@/components/shared/empty-state";
import { Pagination } from "@/components/shared/pagination";
import { Button } from "@/components/ui/button";
import { requirePageUser } from "@/lib/auth/access";
import { paginationSchema } from "@/lib/http/pagination";
import { Link } from "@/lib/i18n/navigation";
import { OrderCard } from "@/modules/orders/components/order-card";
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
  const [t, orders] = await Promise.all([
    getTranslations("Orders"),
    listOrders({ userId: user.id }, { page, limit: 10 }),
  ]);

  return (
    <div>
      <h1 className="mb-6 text-3xl">{t("title")}</h1>
      {orders.items.length === 0 ? (
        <div className="rounded-lg bg-card px-5">
          <EmptyState title={t("emptyTitle")} text={t("emptyText")}>
            <Button asChild>
              <Link href="/catalog">{t("toCatalog")}</Link>
            </Button>
          </EmptyState>
        </div>
      ) : (
        <ul className="grid gap-3">
          {orders.items.map((order) => (
            <li
              key={order.id}
              className="rounded-lg bg-card p-4 transition-colors hover:bg-accent sm:p-5"
            >
              <OrderCard order={order} />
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
