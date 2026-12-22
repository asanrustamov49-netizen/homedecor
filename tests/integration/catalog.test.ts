import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { GET as getProduct } from "@/app/api/v1/products/[slug]/route";
import { GET as getProducts } from "@/app/api/v1/products/route";
import { GET as search } from "@/app/api/v1/search/route";
import { closePool, query } from "@/lib/db";
import { listRelatedProducts } from "@/modules/catalog/products";
import { resetDatabase } from "./helpers";

beforeAll(async () => {
  await resetDatabase();
  await query(`
    INSERT INTO categories (slug, name_ru, name_ky, parent_id, is_active) VALUES
      ('furniture', 'Мебель', 'Эмерек', NULL, true),
      ('sofas', 'Диваны', 'Дивандар', 1, true),
      ('hidden', 'Скрытая', 'Жашыруун', NULL, false)
  `);
  await query(`
    INSERT INTO products (category_id, slug, name_ru, name_ky, material, is_featured, is_active) VALUES
      (2, 'oak-sofa', 'Диван Дуб', 'Эмен диван', 'oak', false, true),
      (2, 'velvet-sofa', 'Диван Бархат', 'Баркыт диван', 'velvet', true, true),
      (1, 'table', 'Стол 100%', 'Үстөл', 'oak', false, true),
      (1, 'archived', 'Архив', 'Архив', 'oak', false, false),
      (3, 'in-hidden', 'Скрытый', 'Жашыруун', 'oak', false, true),
      (1, 'no-variants', 'Без вариантов', 'Вариантсыз', 'oak', false, true)
  `);
  await query(`
    INSERT INTO product_variants (product_id, sku, color, price, stock_quantity, is_active) VALUES
      (1, 'A1', 'black', 100000, 0, false),
      (1, 'A2', 'black', 300000, 0, true),
      (1, 'A3', 'green', 400000, 5, true),
      (2, 'B1', 'green', 500000, 0, true),
      (3, 'C1', 'natural', 200000, 3, true),
      (4, 'D1', 'black', 1, 1, true),
      (5, 'E1', 'black', 1, 1, true)
  `);
});

afterAll(closePool);

async function slugs(queryString: string) {
  const response = await getProducts(
    new Request(`http://localhost/api/v1/products?${queryString}`),
    undefined,
  );
  expect(response.status).toBe(200);
  const body = await response.json();
  return body.items.map((item: { slug: string }) => item.slug);
}

describe("GET /products", () => {
  it("shows only visible products, featured first", async () => {
    expect(await slugs("")).toEqual(["velvet-sofa", "table", "oak-sofa"]);
  });

  it.each([
    ["category=furniture&sort=price_asc", ["table", "oak-sofa", "velvet-sofa"]],
    ["category=sofas&sort=price_desc", ["velvet-sofa", "oak-sofa"]],
    ["material=oak&sort=price_asc", ["table", "oak-sofa"]],
    ["color=black", ["oak-sofa"]],
    ["color=black&inStock=1", []],
    ["inStock=1&sort=price_asc", ["table", "oak-sofa"]],
    ["priceMin=2500&priceMax=3500", ["oak-sofa"]],
    ["material=oak&color=green&inStock=1&category=sofas", ["oak-sofa"]],
    ["category=missing", []],
  ])("filters by %s", async (queryString, expected) => {
    expect(await slugs(queryString)).toEqual(expected);
  });

  it("uses the cheapest active variant as the price", async () => {
    const response = await getProducts(
      new Request("http://localhost/api/v1/products?q=дуб"),
      undefined,
    );
    const { items } = await response.json();

    expect(items[0]).toMatchObject({ price: 300000, hasPriceRange: true });
  });

  it("splits pages without repeats and keeps the total", async () => {
    const pages = await Promise.all(
      [1, 2, 3].map((page) => slugs(`limit=1&page=${page}`)),
    );
    expect(new Set(pages.flat()).size).toBe(3);

    const response = await getProducts(
      new Request("http://localhost/api/v1/products?page=50"),
      undefined,
    );
    expect(await response.json()).toMatchObject({ items: [], total: 3 });
  });

  it("answers 400 to an invalid parameter", async () => {
    const response = await getProducts(
      new Request("http://localhost/api/v1/products?page=-1"),
      undefined,
    );
    expect(response.status).toBe(400);
  });
});

describe("GET /search", () => {
  it.each([
    ["ДИВАН", 2],
    ["үстөл", 1],
    ["100%", 1],
    ["%", 1],
    ["_", 0],
    ["' OR 1=1 --", 0],
    ["", 0],
  ])("finds %j", async (text, total) => {
    const response = await search(
      new Request(
        `http://localhost/api/v1/search?q=${encodeURIComponent(text)}`,
      ),
      undefined,
    );
    expect((await response.json()).total).toBe(total);
  });
});

describe("GET /products/[slug]", () => {
  const get = (slug: string) =>
    getProduct(new Request("http://localhost"), {
      params: Promise.resolve({ slug }),
    });

  it("returns active variants only", async () => {
    const response = await get("oak-sofa");
    const body = await response.json();

    expect(body.name).toEqual({ ru: "Диван Дуб", ky: "Эмен диван" });
    expect(body.variants.map((item: { sku: string }) => item.sku)).toEqual([
      "A2",
      "A3",
    ]);
  });

  it.each(["archived", "in-hidden", "no-variants", "missing", "BAD\0"])(
    "answers 404 for %j",
    async (slug) => {
      expect((await get(slug)).status).toBe(404);
    },
  );
});

it("suggests products of the same category", async () => {
  const related = await listRelatedProducts(1, 4);
  expect(related.map((item) => item.slug)).toEqual(["velvet-sofa"]);
});
