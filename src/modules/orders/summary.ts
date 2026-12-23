import "server-only";
import { query } from "@/lib/db";
import type { LocalizedText } from "@/lib/i18n/localized";
import type { Color } from "@/modules/catalog/attributes";
import { LOW_STOCK } from "@/modules/product/low-stock";
import type { OrderStatus } from "./status";

export type LowStockVariant = {
  productId: number;
  name: LocalizedText;
  color: Color;
  sku: string;
  stockQuantity: number;
  imageUrl: string | null;
};

/** Orders of the last `days` without the cancelled ones. */
export type Sales = { days: number; count: number; total: number };

export async function countNewOrders(): Promise<number> {
  const [{ count }] = await query<{ count: number }>(
    "SELECT count(*) AS count FROM orders WHERE status = 'pending'",
  );
  return count;
}

export async function countOrdersByStatus(): Promise<
  Partial<Record<OrderStatus, number>>
> {
  const rows = await query<{ status: OrderStatus; count: number }>(
    "SELECT status, count(*) AS count FROM orders GROUP BY status",
  );
  return Object.fromEntries(rows.map(({ status, count }) => [status, count]));
}

/** Today by the clock of the shop, then the last 7 and 30 days. */
async function getSales(): Promise<Sales[]> {
  return query<Sales>(
    `SELECT period.days, count(o.id) AS count,
            COALESCE(SUM(o.total), 0)::bigint AS total
     FROM (VALUES (1), (7), (30)) AS period (days)
     LEFT JOIN orders o ON o.status <> 'cancelled'
       AND o.created_at >= (
         date_trunc('day', now() AT TIME ZONE 'Asia/Bishkek')
         - (period.days - 1) * interval '1 day'
       ) AT TIME ZONE 'Asia/Bishkek'
     GROUP BY period.days ORDER BY period.days`,
  );
}

/** The start page of the administrator. */
export async function getShopSummary() {
  const [ordersByStatus, sales, variants] = await Promise.all([
    countOrdersByStatus(),
    getSales(),
    query<Omit<LowStockVariant, "name"> & { nameRu: string; nameKy: string }>(
      `SELECT p.id AS "productId", p.name_ru AS "nameRu", p.name_ky AS "nameKy",
              v.color, v.sku, v.stock_quantity AS "stockQuantity",
              (SELECT image_url FROM product_images WHERE product_id = p.id
               ORDER BY variant_id IS NOT DISTINCT FROM v.id DESC,
                        sort_order, id
               LIMIT 1) AS "imageUrl"
       FROM product_variants v JOIN products p ON p.id = v.product_id
       WHERE v.is_active AND p.is_active AND v.stock_quantity <= $1
       ORDER BY v.stock_quantity, v.id
       LIMIT 6`,
      [LOW_STOCK],
    ),
  ]);

  return {
    ordersByStatus,
    sales,
    lowStock: variants.map(({ nameRu, nameKy, ...variant }) => ({
      ...variant,
      name: { ru: nameRu, ky: nameKy },
    })) satisfies LowStockVariant[],
  };
}
