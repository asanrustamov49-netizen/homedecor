import { randomUUID } from "node:crypto";
import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import { revalidateTag } from "next/cache";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { createSession } from "@/lib/auth/session";
import { closePool, query } from "@/lib/db";
import { addToCart } from "@/modules/cart/cart";
import type { CategoryInput } from "@/modules/catalog/admin-schemas";
import {
  createCategory,
  deleteCategory,
  updateCategory,
} from "@/modules/catalog/manage-categories";
import { changeOrderStatus } from "@/modules/orders/change-status";
import { createOrder } from "@/modules/orders/create-order";
import { getLastDelivery } from "@/modules/orders/last-delivery";
import { getOrder, listOrders } from "@/modules/orders/orders";
import { getShopSummary } from "@/modules/orders/summary";
import {
  productInputSchema,
  type ProductInput,
} from "@/modules/product/admin-schemas";
import {
  addProductImage,
  deleteImage,
  reorderImages,
  setImageVariant,
} from "@/modules/product/images";
import {
  archiveProduct,
  countProductsByState,
  createProduct,
  getEditableProduct,
  listAdminProducts,
  updateProduct,
} from "@/modules/product/manage-products";
import { getProductBySlug } from "@/modules/product/product";
import { resetDatabase } from "./helpers";
import { clearCookies, jsonRequest } from "./request-mocks";

const [CUSTOMER, ADMIN] = [1, 2];
const UPLOADS = "node_modules/.cache/homedecor-uploads";

const category = (slug: string, parentId: number | null = null) =>
  ({
    slug,
    parentId,
    name: { ru: slug, ky: slug },
    description: { ru: "", ky: "" },
    sortOrder: 0,
    isActive: true,
  }) satisfies CategoryInput;

const variant = (sku: string, changes = {}) => ({
  sku,
  color: "black" as const,
  price: 100_000,
  compareAtPrice: null,
  stockQuantity: 5,
  knownStockQuantity: 0,
  isActive: true,
  ...changes,
});

const product = (changes: Partial<ProductInput> = {}): ProductInput => ({
  categoryId: 1,
  slug: "table",
  name: { ru: "Стол", ky: "Үстөл" },
  description: { ru: "", ky: "" },
  material: "oak",
  widthCm: 120,
  heightCm: null,
  depthCm: null,
  isFeatured: false,
  isActive: true,
  variants: [variant("T-1")],
  ...changes,
});

/** The saved product in the shape the edit form sends back. */
async function openForm(id: number): Promise<ProductInput> {
  const { variants, ...fields } = await getEditableProduct(id);
  return productInputSchema.parse({
    ...fields,
    variants: variants.map((item) => ({
      ...item,
      knownStockQuantity: item.stockQuantity,
    })),
  });
}

async function orderPieces(variantId: number, quantity: number) {
  await addToCart(CUSTOMER, { variantId, quantity });
  const { order } = await createOrder(
    CUSTOMER,
    {
      customerName: "Аида",
      phone: "+996555123456",
      city: "Бишкек",
      address: "ул. Токтогула, 1",
      deliveryMethod: "bishkek",
      comment: "",
      expectedTotal: 100_000 * quantity + 500_00,
    },
    randomUUID(),
  );
  return order;
}

beforeEach(async () => {
  await resetDatabase();
  clearCookies();
  await query(`
    INSERT INTO users (name, email, password_hash, role) VALUES
      ('Аида', 'aida@example.com', 'x', 'customer'),
      ('Админ', 'admin@example.com', 'x', 'admin')`);
  await createCategory(category("tables"));
});

afterAll(closePool);

describe("access", () => {
  const files = readdirSync("src/app/api/v1/admin", { recursive: true })
    .map(String)
    .filter((file) => path.basename(file) === "route.ts");

  it.each(files)("%s rejects a guest and a customer", async (file) => {
    const route = await import(
      /* @vite-ignore */ path.resolve("src/app/api/v1/admin", file)
    );
    const methods = Object.keys(route).filter((name) =>
      ["GET", "POST", "PUT", "PATCH", "DELETE"].includes(name),
    );
    expect(methods.length).toBeGreaterThan(0);

    const send = async (method: string) => {
      const response = await route[method](
        jsonRequest(method, "/api/v1/admin", method === "GET" ? undefined : {}),
        { params: Promise.resolve({ id: "1" }) },
      );
      return response.status;
    };

    for (const method of methods) {
      clearCookies();
      expect(await send(method)).toBe(401);
      await createSession(CUSTOMER);
      expect(await send(method)).toBe(403);
    }
  });
});

describe("categories", () => {
  it("does not allow loops", async () => {
    const child = await createCategory(category("desks", 1));
    const grandchild = await createCategory(category("small", child.id));

    for (const parentId of [1, child.id, grandchild.id, 999]) {
      await expect(
        updateCategory(1, category("tables", parentId)),
      ).rejects.toMatchObject({ code: "invalid_parent" });
    }
    await updateCategory(grandchild.id, category("small", 1));
  });

  it("does not delete a category in use", async () => {
    const child = await createCategory(category("desks", 1));
    await createProduct(product({ categoryId: child.id }));

    for (const id of [1, child.id]) {
      await expect(deleteCategory(id)).rejects.toMatchObject({
        code: "category_in_use",
      });
    }
    const empty = await createCategory(category("empty"));
    await deleteCategory(empty.id);
    await expect(createCategory(category("desks"))).rejects.toMatchObject({
      code: "slug_taken",
    });
  });
});

describe("products", () => {
  it("creates a product that is visible at once", async () => {
    vi.mocked(revalidateTag).mockClear();
    const { id } = await createProduct(
      product({ variants: [variant("T-1"), variant("T-2", { price: 1 })] }),
    );

    expect(revalidateTag).toHaveBeenCalledWith("catalog", { expire: 0 });
    expect((await getProductBySlug("table"))?.variants).toHaveLength(2);
    expect((await listAdminProducts("t-2", { page: 1, limit: 20 })).total).toBe(
      1,
    );
    expect(
      (await listAdminProducts("100%", { page: 1, limit: 20 })).total,
    ).toBe(0);

    await archiveProduct(id);
    expect(await getProductBySlug("table")).toBeNull();
    expect(
      (await listAdminProducts("", { page: 1, limit: 20 })).items[0],
    ).toMatchObject({
      id,
      isActive: false,
    });
  });

  it("saves nothing when one variant is rejected", async () => {
    await createProduct(product());
    await expect(
      createProduct(
        product({ slug: "other", variants: [variant("NEW"), variant("T-1")] }),
      ),
    ).rejects.toMatchObject({ code: "sku_taken" });
    expect((await listAdminProducts("", { page: 1, limit: 20 })).total).toBe(1);
    await expect(
      createProduct(product({ variants: [variant("X")] })),
    ).rejects.toMatchObject({ code: "slug_taken" });
  });

  it("requires a variant and a higher old price", () => {
    const codes = (input: ProductInput) =>
      productInputSchema.safeParse(input).error?.issues.map((i) => i.message);
    expect(codes(product({ variants: [] }))).toEqual(["variant_required"]);
    expect(
      codes(product({ variants: [variant("A", { compareAtPrice: 100_000 })] })),
    ).toEqual(["old_price"]);
  });

  it("keeps the stock taken by an order during the edit", async () => {
    const { id } = await createProduct(product());
    const form = await openForm(id);
    await orderPieces(1, 2);

    form.variants[0].stockQuantity = 15;
    await updateProduct(id, form);
    expect((await getEditableProduct(id)).variants[0].stockQuantity).toBe(13);
  });

  it("does not let an edit push the stock below zero", async () => {
    const { id } = await createProduct(product());
    const form = await openForm(id);
    await orderPieces(1, 4);

    form.variants[0].stockQuantity = 0;
    await expect(updateProduct(id, form)).rejects.toMatchObject({
      code: "stock_changed",
    });
  });

  it("survives an order placed at the same moment as an edit", async () => {
    const { id } = await createProduct(product());
    const form = await openForm(id);
    form.variants[0].stockQuantity = 8;
    await Promise.all([orderPieces(1, 2), updateProduct(id, form)]);
    expect((await getEditableProduct(id)).variants[0].stockQuantity).toBe(6);
  });

  it("disables an ordered variant and deletes an unused one", async () => {
    const { id } = await createProduct(
      product({ variants: [variant("A"), variant("B"), variant("C")] }),
    );
    await orderPieces(1, 1);
    const form = await openForm(id);
    form.variants = form.variants.filter((item) => item.sku === "C");
    await updateProduct(id, form);

    const { variants } = await getEditableProduct(id);
    expect(variants.map((item) => [item.sku, item.isActive])).toEqual([
      ["A", false],
      ["C", true],
    ]);
  });

  it("rejects a variant of another product", async () => {
    await createProduct(product());
    const { id } = await createProduct(
      product({ slug: "other", variants: [variant("O")] }),
    );
    const form = await openForm(id);
    form.variants[0].id = 1;
    await expect(updateProduct(id, form)).rejects.toMatchObject({
      code: "variants_changed",
    });
  });
});

describe("photos", () => {
  const jpeg = (name = "photo.jpg") =>
    new File([new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1])], name);
  const stored = (url: string) =>
    existsSync(path.join(UPLOADS, path.basename(url)));

  it("saves, orders, binds and deletes photos", async () => {
    const { id } = await createProduct(product());
    const first = await addProductImage(id, jpeg());
    const second = await addProductImage(id, jpeg("wrong-name.png"));
    expect(second.url).toMatch(/^\/uploads\/[0-9a-f-]{36}\.jpg$/);

    await reorderImages(id, [second.id, first.id]);
    await setImageVariant(first.id, 1);
    expect((await getEditableProduct(id)).images).toEqual([
      second,
      { ...first, variantId: 1 },
    ]);
    await expect(setImageVariant(first.id, 999)).rejects.toMatchObject({
      status: 404,
    });

    expect(stored(first.url)).toBe(true);
    await deleteImage(first.id);
    await deleteImage(second.id);
    expect(stored(first.url)).toBe(false);
    expect((await getEditableProduct(id)).images).toEqual([]);
  });

  it("rejects another content under the name of a photo", async () => {
    const { id } = await createProduct(product());
    await expect(
      addProductImage(id, new File(["<script>alert(1)</script>"], "a.jpg")),
    ).rejects.toMatchObject({ code: "image_type" });
    await expect(
      addProductImage(
        id,
        new File([new Uint8Array(4 * 1024 * 1024 + 1)], "a.jpg"),
      ),
    ).rejects.toMatchObject({ code: "image_too_large" });
  });

  it("removes the file when the product does not exist", async () => {
    const before = existsSync(UPLOADS) ? readdirSync(UPLOADS).length : 0;
    await expect(addProductImage(999, jpeg())).rejects.toMatchObject({
      status: 404,
    });
    expect(readdirSync(UPLOADS)).toHaveLength(before);
  });

  it("keeps the file while an order shows it", async () => {
    const { id } = await createProduct(product());
    const image = await addProductImage(id, jpeg());
    const order = await orderPieces(1, 1);
    await deleteImage(image.id);

    expect((await getOrder(order.id)).items[0].imageUrl).toBe(image.url);
    expect(stored(image.url)).toBe(true);
  });
});

it("summarizes orders and low stock", async () => {
  await createProduct(product());
  await orderPieces(1, 3);
  expect(await getShopSummary()).toMatchObject({
    ordersByStatus: { pending: 1 },
    sales: [
      { days: 1, count: 1 },
      { days: 7, count: 1 },
      { days: 30, count: 1 },
    ],
    lowStock: [{ sku: "T-1", stockQuantity: 2 }],
  });
});

it("counts sales without cancelled and old orders", async () => {
  await createProduct(product());
  await orderPieces(1, 1);
  const old = await orderPieces(1, 1);
  await query(
    "UPDATE orders SET created_at = now() - interval '10 days' WHERE id = $1",
    [old.id],
  );
  const cancelled = await orderPieces(1, 1);
  await changeOrderStatus(cancelled.id, "cancelled", ADMIN);

  const { sales } = await getShopSummary();
  expect(sales.map(({ count }) => count)).toEqual([1, 1, 2]);
  expect(sales[2].total).toBe(sales[0].total * 2);
});

it("starts a new day of sales at midnight in Bishkek", async () => {
  await createProduct(product());
  const today = await orderPieces(1, 1);
  const yesterday = await orderPieces(1, 1);
  await query(
    `UPDATE orders SET created_at =
       date_trunc('day', now() AT TIME ZONE 'Asia/Bishkek')
         AT TIME ZONE 'Asia/Bishkek'
       - CASE id WHEN $1 THEN interval '1 second' ELSE interval '0' END
     WHERE id IN ($1, $2)`,
    [yesterday.id, today.id],
  );

  const { sales } = await getShopSummary();
  expect(sales.map(({ count }) => count)).toEqual([1, 2, 2]);
});

it("finds products by state", async () => {
  const page = { page: 1, limit: 20 };
  const { id } = await createProduct(product());
  expect(await countProductsByState()).toEqual({ all: 1, low: 0, hidden: 0 });
  await orderPieces(1, 3);
  expect((await listAdminProducts("", page, "low")).total).toBe(1);

  await archiveProduct(id);
  expect(await countProductsByState()).toEqual({ all: 1, low: 0, hidden: 1 });
  expect((await listAdminProducts("", page, "hidden")).items[0].id).toBe(id);
});

it("lists open orders from the oldest", async () => {
  await createProduct(product());
  expect(await getLastDelivery(CUSTOMER)).toBeNull();
  const first = await orderPieces(1, 1);
  const second = await orderPieces(1, 1);
  const cancelled = await orderPieces(1, 1);
  await changeOrderStatus(cancelled.id, "cancelled", ADMIN);

  const open = await listOrders({ isOpen: true }, { page: 1, limit: 20 });
  expect(open.items.map(({ id }) => id)).toEqual([first.id, second.id]);
  expect(await getLastDelivery(CUSTOMER)).toEqual({
    phone: "+996555123456",
    city: "Бишкек",
    address: "ул. Токтогула, 1",
    deliveryMethod: "bishkek",
  });
});
