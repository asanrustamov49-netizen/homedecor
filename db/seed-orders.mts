import { randomBytes, randomUUID } from "node:crypto";
import { Client } from "pg";
import { demoOrders } from "./seeds/orders.mts";

// The same account as in src/modules/auth/demo.ts.
const DEMO_CUSTOMER = {
  name: "Айбек Демо",
  email: "demo-customer@homedecor.invalid",
};
const DELIVERY_COST = { bishkek: 500_00, regions: 2_500_00 };
const NEXT_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
];

if (process.env.NODE_ENV === "production" || process.env.VERCEL) {
  throw new Error("Demo data must not be written to production");
}

const connectionString = process.env.DATABASE_URL_UNPOOLED;

if (!connectionString) {
  throw new Error("DATABASE_URL_UNPOOLED is not set. See .env.example.");
}

const client = new Client({ connectionString });
await client.connect();

/** A random key instead of a derived one: no password fits this account. */
function createUnusableHash() {
  const salt = randomBytes(16).toString("base64");
  const key = randomBytes(32).toString("base64");
  return ["scrypt", 2 ** 15, 8, 3, salt, key].join("$");
}

try {
  await client.query("BEGIN");
  await client.query(
    `INSERT INTO users (name, email, password_hash, role)
     VALUES ($1, $2, $3, 'customer') ON CONFLICT (email) DO NOTHING`,
    [DEMO_CUSTOMER.name, DEMO_CUSTOMER.email, createUnusableHash()],
  );
  // The lock keeps two runs from adding the orders twice.
  const { rows } = await client.query<{ id: string }>(
    "SELECT id FROM users WHERE email = $1 FOR UPDATE",
    [DEMO_CUSTOMER.email],
  );
  const userId = rows[0].id;
  const existing = await client.query(
    "SELECT 1 FROM orders WHERE user_id = $1 LIMIT 1",
    [userId],
  );
  const orders = existing.rowCount ? [] : demoOrders;

  for (const order of orders) {
    const deliveryCost = DELIVERY_COST[order.delivery];
    const created = await client.query<{ id: string }>(
      `INSERT INTO orders (
         user_id, idempotency_key, status, customer_name, phone, city, address,
         delivery_method, subtotal, delivery_cost, total, created_at, updated_at
       ) VALUES ($1, $2, $3, $4, '+996555000000', $5, $6, $7, 0, $8, $8,
                 now() - make_interval(hours => $9), now())
       RETURNING id`,
      [
        userId,
        randomUUID(),
        order.status,
        DEMO_CUSTOMER.name,
        order.city,
        order.address,
        order.delivery,
        deliveryCost,
        order.hoursAgo,
      ],
    );
    const orderId = created.rows[0].id;

    for (const [sku, quantity] of order.items) {
      const taken = await client.query(
        `WITH variant AS (
           UPDATE product_variants
           SET stock_quantity = stock_quantity - $3
           WHERE sku = $2 AND stock_quantity >= $3
           RETURNING id, product_id, color, sku, price
         )
         INSERT INTO order_items (
           order_id, variant_id, product_name_ru, product_name_ky, color, sku,
           image_url, unit_price, quantity
         )
         SELECT $1, v.id, p.name_ru, p.name_ky, v.color, v.sku,
                (SELECT image_url FROM product_images
                 WHERE product_id = p.id ORDER BY sort_order, id LIMIT 1),
                v.price, $4
         FROM variant v JOIN products p ON p.id = v.product_id`,
        // A cancelled order has already returned its goods.
        [orderId, sku, order.status === "cancelled" ? 0 : quantity, quantity],
      );

      if (taken.rowCount !== 1) {
        throw new Error(`Not enough stock for ${sku}. Run db:seed first.`);
      }
    }

    await client.query(
      `UPDATE orders o SET subtotal = s.sum, total = s.sum + o.delivery_cost
       FROM (SELECT sum(line_total) AS sum FROM order_items WHERE order_id = $1) s
       WHERE o.id = $1`,
      [orderId],
    );

    const path =
      order.status === "cancelled"
        ? ["pending", "cancelled"]
        : NEXT_STATUSES.slice(0, NEXT_STATUSES.indexOf(order.status) + 1);

    for (const [step, status] of path.entries()) {
      // Steps are spread evenly between the order and the present.
      await client.query(
        `INSERT INTO order_status_history
           (order_id, from_status, to_status, changed_by, created_at)
         VALUES ($1, $2, $3, $4, now() - make_interval(mins => $5))`,
        [
          orderId,
          path[step - 1] ?? null,
          status,
          userId,
          Math.round(order.hoursAgo * 60 * (1 - step / path.length)),
        ],
      );
    }
  }

  await client.query("COMMIT");
  console.log(`Demo orders added: ${orders.length}`);
} catch (error) {
  await client.query("ROLLBACK");
  throw error;
} finally {
  await client.end();
}
