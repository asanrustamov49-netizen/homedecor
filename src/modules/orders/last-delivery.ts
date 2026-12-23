import "server-only";
import { query } from "@/lib/db";
import type { DeliveryMethod } from "./delivery";

export type Delivery = {
  phone: string;
  city: string;
  address: string;
  deliveryMethod: DeliveryMethod;
};

/** Where the previous order went, so nobody types the same twice. */
export async function getLastDelivery(
  userId: number,
): Promise<Delivery | null> {
  const [delivery] = await query<Delivery>(
    `SELECT phone, city, address, delivery_method AS "deliveryMethod" FROM orders
     WHERE user_id = $1 ORDER BY created_at DESC, id DESC LIMIT 1`,
    [userId],
  );
  return delivery ?? null;
}
