import { randomUUID } from "node:crypto";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { GET as getOrderRoute } from "@/app/api/v1/orders/[id]/route";
import { POST as postOrder } from "@/app/api/v1/orders/route";
import { createSession } from "@/lib/auth/session";
import { closePool, query } from "@/lib/db";
import {
  addToCart,
  describeCart,
  getCart,
  mergeCart,
  setCartQuantity,
} from "@/modules/cart/cart";
import {
  addFavorites,
  getFavorites,
  removeFavorite,
} from "@/modules/favorites/favorites";
import { changeOrderStatus } from "@/modules/orders/change-status";
import { createOrder } from "@/modules/orders/create-order";
import { getOrder, listOrders } from "@/modules/orders/orders";
import type { CreateOrderInput } from "@/modules/orders/schemas";
import { resetDatabase } from "./helpers";
import { clearCookies, jsonRequest } from "./request-mocks";

const [AIDA, BAKYT, ADMIN] = [1, 2, 3];
// Variants: 1 costs 1000 som, 2 costs 2000 som, 3 costs 3000 som.
const DELIVERY = 500_00;

const input = (expectedTotal: number): CreateOrderInput => ({
  customerName: "Аида",
  phone: "+996555123456",
  city: "Бишкек",
  address: "ул. Токтогула, 1",
  deliveryMethod: "bishkek",
  comment: "",
  expectedTotal,
});

async function stock() {
  const rows = await query<{ stock_quantity: number }>(
    "SELECT stock_quantity FROM product_variants ORDER BY id",
  );
  return rows.map((row) => row.stock_quantity);
}

async function countOrders() {
  const [{ count }] = await query<{ count: number }>(
    "SELECT count(*) AS count FROM orders",
  );
  return count;
}

function codes(results: PromiseSettledResult<unknown>[]) {
  return results
    .map((result) =>
      result.status === "fulfilled" ? "ok" : result.reason.code,
    )
    .sort();
}

beforeEach(async () => {
  await resetDatabase();
  clearCookies();
  await query(`
    INSERT INTO users (name, email, password_hash, role) VALUES
      ('Аида', 'aida@example.com', 'x', 'customer'),
      ('Бакыт', 'bakyt@example.com', 'x', 'customer'),
      ('Админ', 'admin@example.com', 'x', 'admin')`);
  await query(
    "INSERT INTO categories (slug, name_ru, name_ky) VALUES ('sofas', 'Диваны', 'Дивандар')",
  );
  await query(`
    INSERT INTO products (category_id, slug, name_ru, name_ky, material) VALUES
      (1, 'one', 'Первый', 'Биринчи', 'oak'),
      (1, 'two', 'Второй', 'Экинчи', 'oak')`);
  await query(`
    INSERT INTO product_variants (product_id, sku, color, price, stock_quantity) VALUES
      (1, 'A', 'black', 100000, 5), (1, 'B', 'green', 200000, 5),
      (2, 'C', 'black', 300000, 1)`);
});

afterAll(closePool);

describe("cart", () => {
  it("adds pieces up to the stock", async () => {
    await addToCart(AIDA, { variantId: 1, quantity: 3 });
    expect(await addToCart(AIDA, { variantId: 1, quantity: 2 })).toMatchObject({
      count: 5,
      subtotal: 500_000,
      items: [{ variantId: 1, quantity: 5, maxQuantity: 5 }],
    });
    await expect(
      addToCart(AIDA, { variantId: 1, quantity: 1 }),
    ).rejects.toMatchObject({ code: "not_enough_stock" });
    await expect(
      setCartQuantity(AIDA, { variantId: 1, quantity: 6 }),
    ).rejects.toMatchObject({ code: "not_enough_stock" });
    await expect(
      addToCart(AIDA, { variantId: 999, quantity: 1 }),
    ).rejects.toMatchObject({ code: "not_enough_stock" });
    expect((await getCart(BAKYT)).items).toEqual([]);
  });

  it("keeps an unavailable line but does not count its price", async () => {
    await addToCart(AIDA, { variantId: 1, quantity: 1 });
    await addToCart(AIDA, { variantId: 3, quantity: 1 });
    await query("UPDATE products SET is_active = false WHERE id = 2");

    expect(await getCart(AIDA)).toMatchObject({
      count: 2,
      subtotal: 100_000,
      items: [{ maxQuantity: 5 }, { variantId: 3, maxQuantity: 0 }],
    });
  });

  it("merges a guest cart within the stock and skips unknown variants", async () => {
    await addToCart(AIDA, { variantId: 1, quantity: 3 });
    const cart = await mergeCart(AIDA, [
      { variantId: 1, quantity: 4 },
      { variantId: 2, quantity: 1 },
      { variantId: 2, quantity: 1 },
      { variantId: 3, quantity: 9 },
      { variantId: 999, quantity: 1 },
    ]);

    expect(cart.items.map((item) => [item.variantId, item.quantity])).toEqual([
      [1, 5],
      [2, 2],
      [3, 1],
    ]);
  });

  it("shows a guest current prices", async () => {
    const cart = await describeCart([
      { variantId: 2, quantity: 2 },
      { variantId: 999, quantity: 1 },
    ]);
    expect(cart).toMatchObject({ count: 2, subtotal: 400_000 });
  });
});

it("saves favorites once and skips unknown products", async () => {
  await addFavorites(AIDA, [1, 1, 2, 999]);
  await addFavorites(AIDA, [1]);
  expect((await getFavorites(AIDA)).productIds.sort()).toEqual([1, 2]);

  await query("UPDATE products SET is_active = false WHERE id = 2");
  await removeFavorite(AIDA, 1);
  expect(await getFavorites(AIDA)).toEqual({ productIds: [2], items: [] });
});

describe("creating an order", () => {
  it("takes the stock, clears the cart and keeps a snapshot", async () => {
    await addToCart(AIDA, { variantId: 1, quantity: 2 });
    await addToCart(AIDA, { variantId: 3, quantity: 1 });
    const { order, isNew } = await createOrder(
      AIDA,
      input(500_000 + DELIVERY),
      randomUUID(),
    );

    expect(isNew).toBe(true);
    expect(order).toMatchObject({
      orderNumber: "HD-100001",
      status: "pending",
      itemCount: 3,
      subtotal: 500_000,
      deliveryCost: DELIVERY,
      total: 500_000 + DELIVERY,
      history: [{ toStatus: "pending" }],
    });
    expect(await stock()).toEqual([3, 5, 0]);
    expect((await getCart(AIDA)).items).toEqual([]);

    await query("UPDATE product_variants SET price = 1, sku = sku || '-new'");
    await query("UPDATE products SET name_ru = 'Другое', is_active = false");
    const saved = await getOrder(order.id);
    expect(saved.items[0]).toMatchObject({
      name: { ru: "Первый", ky: "Биринчи" },
      sku: "A",
      unitPrice: 100_000,
      lineTotal: 200_000,
    });
  });

  it("sells the last piece to only one of two customers", async () => {
    await addToCart(AIDA, { variantId: 3, quantity: 1 });
    await addToCart(BAKYT, { variantId: 3, quantity: 1 });
    const results = await Promise.allSettled(
      [AIDA, BAKYT].map((user) =>
        createOrder(user, input(300_000 + DELIVERY), randomUUID()),
      ),
    );

    expect(codes(results)).toEqual(["ok", "out_of_stock"]);
    expect((await stock())[2]).toBe(0);
    expect(await countOrders()).toBe(1);
  });

  it("creates one order for parallel requests with one key", async () => {
    await addToCart(AIDA, { variantId: 1, quantity: 2 });
    const key = randomUUID();
    const results = await Promise.all(
      [1, 2, 3].map(() => createOrder(AIDA, input(200_000 + DELIVERY), key)),
    );

    expect(new Set(results.map(({ order }) => order.id)).size).toBe(1);
    expect(results.filter(({ isNew }) => isNew)).toHaveLength(1);
    expect((await stock())[0]).toBe(3);
  });

  it("does not order the same cart from two tabs", async () => {
    await addToCart(AIDA, { variantId: 1, quantity: 2 });
    const results = await Promise.allSettled(
      [1, 2].map(() =>
        createOrder(AIDA, input(200_000 + DELIVERY), randomUUID()),
      ),
    );

    expect(codes(results)).toEqual(["cart_empty", "ok"]);
    expect((await stock())[0]).toBe(3);
  });

  it("changes nothing when one line of three is short", async () => {
    for (const variantId of [1, 2, 3]) {
      await addToCart(AIDA, { variantId, quantity: 1 });
    }
    await query("UPDATE product_variants SET stock_quantity = 0 WHERE id = 2");
    const key = randomUUID();

    await expect(
      createOrder(AIDA, input(600_000 + DELIVERY), key),
    ).rejects.toMatchObject({ code: "out_of_stock", fields: { items: ["2"] } });
    expect(await stock()).toEqual([5, 0, 1]);
    expect((await getCart(AIDA)).items).toHaveLength(3);
    expect(await countOrders()).toBe(0);

    // The same attempt succeeds after the goods arrive.
    await query("UPDATE product_variants SET stock_quantity = 1 WHERE id = 2");
    const { isNew } = await createOrder(AIDA, input(600_000 + DELIVERY), key);
    expect(isNew).toBe(true);
  });

  it("does not silently use a new price", async () => {
    await addToCart(AIDA, { variantId: 1, quantity: 1 });
    await query("UPDATE product_variants SET price = 150000 WHERE id = 1");

    await expect(
      createOrder(AIDA, input(100_000 + DELIVERY), randomUUID()),
    ).rejects.toMatchObject({ code: "price_changed" });
    expect(await countOrders()).toBe(0);
  });

  it("rejects an empty cart and an archived product", async () => {
    await expect(
      createOrder(AIDA, input(DELIVERY), randomUUID()),
    ).rejects.toMatchObject({ code: "cart_empty" });

    await addToCart(AIDA, { variantId: 3, quantity: 1 });
    await query("UPDATE products SET is_active = false WHERE id = 2");
    await expect(
      createOrder(AIDA, input(300_000 + DELIVERY), randomUUID()),
    ).rejects.toMatchObject({ code: "out_of_stock" });
  });
});

describe("order status", () => {
  async function orderTwo() {
    await addToCart(AIDA, { variantId: 1, quantity: 2 });
    const { order } = await createOrder(
      AIDA,
      input(200_000 + DELIVERY),
      randomUUID(),
    );
    return order.id;
  }

  it("goes forward step by step and writes the history", async () => {
    const id = await orderTwo();
    await expect(changeOrderStatus(id, "shipped", ADMIN)).rejects.toMatchObject(
      { code: "invalid_status" },
    );
    for (const status of [
      "confirmed",
      "processing",
      "shipped",
      "delivered",
    ] as const) {
      await changeOrderStatus(id, status, ADMIN);
    }

    const order = await getOrder(id);
    expect(order.history.map((entry) => entry.toStatus)).toEqual([
      "pending",
      "confirmed",
      "processing",
      "shipped",
      "delivered",
    ]);
    await expect(
      changeOrderStatus(id, "cancelled", ADMIN),
    ).rejects.toMatchObject({ code: "invalid_status" });
    expect((await stock())[0]).toBe(3);
  });

  it("returns the stock once for two parallel cancellations", async () => {
    const id = await orderTwo();
    const results = await Promise.allSettled(
      [1, 2].map(() => changeOrderStatus(id, "cancelled", ADMIN)),
    );

    expect(codes(results)).toEqual(["invalid_status", "ok"]);
    expect((await stock())[0]).toBe(5);
  });
});

describe("orders API", () => {
  const openOrder = (id: string) =>
    getOrderRoute(jsonRequest("GET", `/api/v1/orders/${id}`), {
      params: Promise.resolve({ id }),
    });
  const sendOrder = (body: unknown, headers?: Record<string, string>) =>
    postOrder(jsonRequest("POST", "/api/v1/orders", body, headers), {});

  it("requires a session and an idempotency key", async () => {
    expect((await sendOrder(input(1))).status).toBe(401);
    await createSession(AIDA);
    const response = await sendOrder(input(1));
    expect(response.status).toBe(400);
    expect((await response.json()).error.code).toBe("invalid_idempotency_key");
  });

  it("answers 201 for a new order and 200 for a repeated request", async () => {
    await createSession(AIDA);
    await addToCart(AIDA, { variantId: 1, quantity: 1 });
    const headers = { "idempotency-key": randomUUID() };
    const body = input(100_000 + DELIVERY);

    expect((await sendOrder(body, headers)).status).toBe(201);
    expect((await sendOrder(body, headers)).status).toBe(200);
    expect(
      (await listOrders({ userId: AIDA }, { page: 1, limit: 20 })).total,
    ).toBe(1);
  });

  it("hides an order from another customer", async () => {
    await addToCart(AIDA, { variantId: 1, quantity: 1 });
    const { order } = await createOrder(
      AIDA,
      input(100_000 + DELIVERY),
      randomUUID(),
    );

    await createSession(BAKYT);
    expect((await openOrder(String(order.id))).status).toBe(404);
    expect((await openOrder("abc")).status).toBe(404);
    await createSession(AIDA);
    expect((await openOrder(String(order.id))).status).toBe(200);
  });
});
