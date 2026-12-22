import "server-only";
import { withTransaction } from "@/lib/db";
import { AppError } from "@/lib/http/app-error";
import { getOrder, type Order } from "./orders";
import { getNextStatuses, type OrderStatus } from "./status";

/** Cancelling returns the goods to the stock exactly once. */
export async function changeOrderStatus(
  orderId: number,
  toStatus: OrderStatus,
  adminId: number,
): Promise<Order> {
  await withTransaction(async (client) => {
    // The lock makes a parallel change wait and then see the new status.
    const { rows } = await client.query<{ status: OrderStatus }>(
      "SELECT status FROM orders WHERE id = $1 FOR UPDATE",
      [orderId],
    );
    const fromStatus = rows[0]?.status;

    if (!fromStatus) {
      throw new AppError("not_found", 404, "Заказ не найден");
    }
    if (!getNextStatuses(fromStatus).some((status) => status === toStatus)) {
      throw new AppError(
        "invalid_status",
        409,
        `Нельзя перевести заказ из ${fromStatus} в ${toStatus}`,
      );
    }

    await client.query(
      "UPDATE orders SET status = $2, updated_at = now() WHERE id = $1",
      [orderId, toStatus],
    );
    await client.query(
      `INSERT INTO order_status_history (order_id, from_status, to_status, changed_by)
       VALUES ($1, $2, $3, $4)`,
      [orderId, fromStatus, toStatus, adminId],
    );

    if (toStatus === "cancelled") {
      // Locks variants in the order of ids, like the creation of an order.
      await client.query(
        `SELECT 1 FROM product_variants
         WHERE id IN (SELECT variant_id FROM order_items WHERE order_id = $1)
         ORDER BY id FOR UPDATE`,
        [orderId],
      );
      await client.query(
        `UPDATE product_variants v
         SET stock_quantity = v.stock_quantity + item.quantity
         FROM order_items item
         WHERE item.order_id = $1 AND v.id = item.variant_id`,
        [orderId],
      );
    }
  });

  return getOrder(orderId);
}
