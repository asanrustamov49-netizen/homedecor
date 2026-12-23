import { getLocale, getTranslations } from "next-intl/server";
import { requirePageAdmin } from "@/lib/auth/access";
import { Link } from "@/lib/i18n/navigation";
import { AdminTable } from "@/modules/admin/components/admin-table";
import { ORDER_STATUSES } from "@/modules/orders/status";
import { getShopSummary } from "@/modules/orders/summary";

export default async function AdminPage() {
  await requirePageAdmin("/admin");
  const [t, statusName, colorName, locale, summary] = await Promise.all([
    getTranslations("Admin"),
    getTranslations("OrderStatus"),
    getTranslations("Colors"),
    getLocale(),
    getShopSummary(),
  ]);

  return (
    <div className="grid grid-cols-1 gap-12">
      <h1 className="text-3xl">{t("summary")}</h1>
      <section>
        <h2 className="mb-4 text-xl">{t("orders")}</h2>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {ORDER_STATUSES.map((status) => (
            <li
              key={status}
              className="relative rounded-md bg-secondary p-4 transition-colors hover:bg-accent"
            >
              <Link
                href={`/admin/orders?status=${status}`}
                className="text-sm after:absolute after:inset-0"
              >
                {statusName(status)}
              </Link>
              <p className="mt-1 text-3xl tabular-nums">
                {summary.ordersByStatus[status] ?? 0}
              </p>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="mb-4 text-xl">{t("lowStock")}</h2>
        {summary.lowStock.length === 0 ? (
          <p className="text-muted-foreground">{t("lowStockEmpty")}</p>
        ) : (
          <AdminTable
            headers={[t("product"), t("color"), t("sku"), t("stock")]}
          >
            {summary.lowStock.map((variant) => (
              <tr key={variant.sku}>
                <td>
                  <Link
                    href={`/admin/products/${variant.productId}`}
                    className="underline underline-offset-4"
                  >
                    {variant.name[locale]}
                  </Link>
                </td>
                <td data-label={t("color")}>{colorName(variant.color)}</td>
                <td data-label={t("sku")}>{variant.sku}</td>
                <td data-label={t("stock")} className="tabular-nums">
                  {variant.stockQuantity}
                </td>
              </tr>
            ))}
          </AdminTable>
        )}
      </section>
    </div>
  );
}
