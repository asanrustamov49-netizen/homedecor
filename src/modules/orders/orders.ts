import "server-only";
import { query } from "@/lib/db";
import { AppError } from "@/lib/http/app-error";
import type { LocalizedText } from "@/lib/i18n/localized";
import type { Color } from "@/modules/catalog/attributes";
import type { DeliveryMethod } from "./delivery";
import type { OrderStatus } from "./status";

export type OrderSummary = {
  id: number;
  orderNumber: string;
  status: OrderStatus;
  total: number;
  /** Pieces in the order. */
  itemCount: number;
  customerName: string;
  /** Up to three photos of what was ordered. */
  photos: string[];
  createdAt: string;
};

export type OrderItem = {
  id: number;
  name: LocalizedText;
  color: Color;
  sku: string;
  imageUrl: string | null;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
};

export type Order = OrderSummary & {
  phone: string;
  email: string;
  city: string;
  address: string;
  comment: string;
  deliveryMethod: DeliveryMethod;
  subtotal: number;
  deliveryCost: number;
  items: OrderItem[];
  history: { toStatus: OrderStatus; createdAt: string }[];
};

export type OrderPage = {
  items: OrderSummary[];
  page: number;
  limit: number;
  total: number;
};

type OrderFilter = {
  userId?: number;
  status?: OrderStatus;
  /** Only orders the shop still works on, the oldest first. */
  isOpen?: boolean;
  /** Part of an order number, a phone or a customer name. */
  q?: string;
};

const SUMMARY_COLUMNS = `
  o.id, o.order_number AS "orderNumber", o.status, o.total,
  o.customer_name AS "customerName", o.created_at AS "createdAt",
  (SELECT COALESCE(SUM(quantity), 0) FROM order_items WHERE order_id = o.id)
    AS "itemCount",
  ARRAY(
    SELECT image_url FROM order_items
    WHERE order_id = o.id AND image_url IS NOT NULL ORDER BY id LIMIT 3
  ) AS photos
`;

type WithDate<Row> = Omit<Row, "createdAt"> & { createdAt: Date };

function withIsoDate<Row extends { createdAt: Date }>(row: Row) {
  return { ...row, createdAt: row.createdAt.toISOString() };
}

export async function listOrders(
  { userId, status, isOpen, q }: OrderFilter,
  { page, limit }: { page: number; limit: number },
): Promise<OrderPage> {
  const params: unknown[] = [];
  const conditions = ["true"];
  const bind = (value: unknown) => `$${params.push(value)}`;

  if (userId !== undefined) {
    conditions.push(`o.user_id = ${bind(userId)}`);
  }
  if (status) {
    conditions.push(`o.status = ${bind(status)}`);
  }
  if (isOpen) {
    conditions.push("o.status NOT IN ('delivered', 'cancelled')");
  }
  if (q) {
    const pattern = bind(`%${q.replace(/[\\%_]/g, "\\$&")}%`);
    conditions.push(`(o.order_number ILIKE ${pattern}
      OR o.phone LIKE ${pattern} OR o.customer_name ILIKE ${pattern})`);
  }

  const where = conditions.join(" AND ");
  const direction = isOpen ? "ASC" : "DESC";
  const [[{ total }], rows] = await Promise.all([
    query<{ total: number }>(
      `SELECT count(*) AS total FROM orders o WHERE ${where}`,
      params,
    ),
    query<WithDate<OrderSummary>>(
      `SELECT ${SUMMARY_COLUMNS} FROM orders o WHERE ${where}
       ORDER BY o.created_at ${direction}, o.id ${direction}
       LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, limit, (page - 1) * limit],
    ),
  ]);

  return { items: rows.map(withIsoDate), page, limit, total };
}

/** With `userId`, an order of another customer looks like a missing one. */
export async function getOrder(
  orderId: number,
  { userId }: { userId?: number } = {},
): Promise<Order> {
  const [order] = await query<WithDate<Omit<Order, "items" | "history">>>(
    `SELECT ${SUMMARY_COLUMNS}, o.phone, u.email, o.city, o.address, o.comment,
            o.delivery_method AS "deliveryMethod", o.subtotal,
            o.delivery_cost AS "deliveryCost"
     FROM orders o JOIN users u ON u.id = o.user_id
     WHERE o.id = $1 AND ($2::bigint IS NULL OR o.user_id = $2)`,
    [orderId, userId ?? null],
  );

  if (!order) {
    throw new AppError("not_found", 404, "Заказ не найден");
  }

  const [items, history] = await Promise.all([
    query<Omit<OrderItem, "name"> & { nameRu: string; nameKy: string }>(
      `SELECT id, product_name_ru AS "nameRu", product_name_ky AS "nameKy",
              color, sku, image_url AS "imageUrl", unit_price AS "unitPrice",
              quantity, line_total AS "lineTotal"
       FROM order_items WHERE order_id = $1 ORDER BY id`,
      [orderId],
    ),
    query<{ toStatus: OrderStatus; createdAt: Date }>(
      `SELECT to_status AS "toStatus", created_at AS "createdAt"
       FROM order_status_history WHERE order_id = $1 ORDER BY id`,
      [orderId],
    ),
  ]);

  return {
    ...withIsoDate(order),
    items: items.map(({ nameRu, nameKy, ...item }) => ({
      ...item,
      name: { ru: nameRu, ky: nameKy },
    })),
    history: history.map(withIsoDate),
  };
}
