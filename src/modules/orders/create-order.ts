import "server-only";
import type { PoolClient } from "pg";
import { withTransaction } from "@/lib/db";
import { AppError } from "@/lib/http/app-error";
import { getDeliveryCost } from "./delivery";
import { getOrder, type Order } from "./orders";
import type { CreateOrderInput } from "./schemas";

type OrderedVariant = {
  variantId: number;
  quantity: number;
  price: number;
  canBeSold: boolean;
};

/**
 * Creates an order from the server cart. Everything happens in one transaction:
 * a shortage of a single line leaves the stock, the cart and the orders as is.
 */
export async function createOrder(
  userId: number,
  input: CreateOrderInput,
  idempotencyKey: string,
): Promise<{ order: Order; isNew: boolean }> {
  const { orderId, isNew } = await withTransaction(async (client) => {
    const newId = await insertOrder(client, userId, input, idempotencyKey);
    if (newId === null) {
      return {
        orderId: await findOrderByKey(client, userId, idempotencyKey),
        isNew: false,
      };
    }

    const variants = await lockCart(client, userId);
    assertCanBeSold(variants);

    const subtotal = variants.reduce(
      (sum, variant) => sum + variant.price * variant.quantity,
      0,
    );
    const total = subtotal + getDeliveryCost(input.deliveryMethod);
    if (total !== input.expectedTotal) {
      throw new AppError("price_changed", 409, "Сумма заказа изменилась");
    }

    await client.query(
      "UPDATE orders SET subtotal = $2, total = $2 + delivery_cost WHERE id = $1",
      [newId, subtotal],
    );
    await copyLines(client, newId, userId);
    await takeFromStock(client, newId);
    await client.query(
      `INSERT INTO order_status_history (order_id, to_status, changed_by)
       VALUES ($1, 'pending', $2)`,
      [newId, userId],
    );
    await client.query("DELETE FROM cart_items WHERE user_id = $1", [userId]);

    return { orderId: newId, isNew: true };
  });

  return { order: await getOrder(orderId, { userId }), isNew };
}

/** Returns null when this key has already created an order. */
async function insertOrder(
  client: PoolClient,
  userId: number,
  input: CreateOrderInput,
  idempotencyKey: string,
): Promise<number | null> {
  // A parallel request with the same key waits here for the first one.
  const { rows } = await client.query<{ id: number }>(
    `INSERT INTO orders (
       user_id, idempotency_key, customer_name, phone, city, address, comment,
       delivery_method, subtotal, delivery_cost, total
     ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 0, $9, $9)
     ON CONFLICT (user_id, idempotency_key) DO NOTHING
     RETURNING id`,
    [
      userId,
      idempotencyKey,
      input.customerName,
      input.phone,
      input.city,
      input.address,
      input.comment,
      input.deliveryMethod,
      getDeliveryCost(input.deliveryMethod),
    ],
  );
  return rows[0]?.id ?? null;
}

async function findOrderByKey(
  client: PoolClient,
  userId: number,
  idempotencyKey: string,
): Promise<number> {
  const { rows } = await client.query<{ id: number }>(
    "SELECT id FROM orders WHERE user_id = $1 AND idempotency_key = $2",
    [userId, idempotencyKey],
  );
  return rows[0].id;
}

/**
 * Locks the cart, so a second tab cannot order it again, and then the variants
 * in the order of ids, so parallel orders do not block each other forever.
 */
async function lockCart(
  client: PoolClient,
  userId: number,
): Promise<OrderedVariant[]> {
  await client.query("SELECT 1 FROM cart_items WHERE user_id = $1 FOR UPDATE", [
    userId,
  ]);
  const { rows } = await client.query<OrderedVariant>(
    `SELECT v.id AS "variantId", item.quantity, v.price,
            v.is_active AND p.is_active AND c.is_active
              AND v.stock_quantity >= item.quantity AS "canBeSold"
     FROM cart_items item
     JOIN product_variants v ON v.id = item.variant_id
     JOIN products p ON p.id = v.product_id
     JOIN categories c ON c.id = p.category_id
     WHERE item.user_id = $1
     ORDER BY v.id
     FOR UPDATE OF v`,
    [userId],
  );
  return rows;
}

function assertCanBeSold(variants: OrderedVariant[]) {
  if (variants.length === 0) {
    throw new AppError("cart_empty", 409, "Корзина пуста");
  }

  const missing = variants.filter((variant) => !variant.canBeSold);
  if (missing.length > 0) {
    throw new AppError("out_of_stock", 409, "Части товаров нет в наличии", {
      items: missing.map((variant) => String(variant.variantId)),
    });
  }
}

async function copyLines(client: PoolClient, orderId: number, userId: number) {
  await client.query(
    `INSERT INTO order_items (
       order_id, variant_id, product_name_ru, product_name_ky, color, sku,
       image_url, unit_price, quantity
     )
     SELECT $1, v.id, p.name_ru, p.name_ky, v.color, v.sku,
            image.image_url, v.price, item.quantity
     FROM cart_items item
     JOIN product_variants v ON v.id = item.variant_id
     JOIN products p ON p.id = v.product_id
     LEFT JOIN LATERAL (
       SELECT image_url FROM product_images
       WHERE product_id = p.id AND (variant_id IS NULL OR variant_id = v.id)
       ORDER BY variant_id NULLS LAST, sort_order, id
       LIMIT 1
     ) image ON true
     WHERE item.user_id = $2
     ORDER BY item.created_at, v.id`,
    [orderId, userId],
  );
}

async function takeFromStock(client: PoolClient, orderId: number) {
  await client.query(
    `UPDATE product_variants v
     SET stock_quantity = v.stock_quantity - item.quantity
     FROM order_items item
     WHERE item.order_id = $1 AND v.id = item.variant_id`,
    [orderId],
  );
}
