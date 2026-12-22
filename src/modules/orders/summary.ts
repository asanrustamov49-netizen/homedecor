import "server-only";
import { query } from "@/lib/db";
import type { LocalizedText } from "@/lib/i18n/localized";
import type { Color } from "@/modules/catalog/attributes";
import type { OrderStatus } from "./status";

const LOW_STOCK = 3;

export type LowStockVariant = {
  productId: number;
  name: LocalizedText;
  color: Color;
  sku: string;
  stockQuantity: number;
};

/** The start page of the administrator. */
export async function getShopSummary() {
  const [statuses, variants] = await Promise.all([
    query<{ status: OrderStatus; count: number }>(
      "SELECT status, count(*) AS count FROM orders GROUP BY status",
    ),
    query<Omit<LowStockVariant, "name"> & { nameRu: string; nameKy: string }>(
      `SELECT p.id AS "productId", p.name_ru AS "nameRu", p.name_ky AS "nameKy",
              v.color, v.sku, v.stock_quantity AS "stockQuantity"
       FROM product_variants v JOIN products p ON p.id = v.product_id
       WHERE v.is_active AND p.is_active AND v.stock_quantity <= $1
       ORDER BY v.stock_quantity, v.id
       LIMIT 10`,
      [LOW_STOCK],
    ),
  ]);

  return {
    ordersByStatus: Object.fromEntries(
      statuses.map(({ status, count }) => [status, count]),
    ) as Partial<Record<OrderStatus, number>>,
    lowStock: variants.map(({ nameRu, nameKy, ...variant }) => ({
      ...variant,
      name: { ru: nameRu, ky: nameKy },
    })) satisfies LowStockVariant[],
  };
}
