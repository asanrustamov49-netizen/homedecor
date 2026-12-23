import "server-only";
import type { PoolClient } from "pg";
import { query, withTransaction } from "@/lib/db";
import { getUniqueViolation, isReferencedError } from "@/lib/db/errors";
import { AppError } from "@/lib/http/app-error";
import type { LocalizedText } from "@/lib/i18n/localized";
import { revalidateCatalog } from "@/modules/catalog/revalidate";
import { LOW_STOCK } from "./low-stock";
import type { ProductInput, VariantInput } from "./admin-schemas";
import type { ProductImage } from "./product";

export type AdminProductSummary = {
  id: number;
  slug: string;
  name: LocalizedText;
  categoryName: LocalizedText;
  minPrice: number | null;
  stockQuantity: number;
  isActive: boolean;
  imageUrl: string | null;
};

type EditableVariant = Omit<VariantInput, "id" | "knownStockQuantity"> & {
  id: number;
};

export type EditableProduct = Omit<ProductInput, "variants"> & {
  id: number;
  variants: EditableVariant[];
  images: ProductImage[];
};

export const PRODUCT_STATES = ["all", "low", "hidden"] as const;
export type ProductState = (typeof PRODUCT_STATES)[number];

const STATE_CONDITIONS: Record<ProductState, string> = {
  all: "true",
  low: `p.is_active AND EXISTS (
    SELECT 1 FROM product_variants WHERE product_id = p.id
    AND is_active AND stock_quantity <= ${LOW_STOCK})`,
  hidden: "NOT p.is_active",
};

export async function countProductsByState(): Promise<
  Record<ProductState, number>
> {
  const columns = PRODUCT_STATES.map(
    (state) => `count(*) FILTER (WHERE ${STATE_CONDITIONS[state]}) AS ${state}`,
  );
  const [counts] = await query<Record<ProductState, number>>(
    `SELECT ${columns.join(", ")} FROM products p`,
  );
  return counts;
}

/** Products of any status, new ones first. */
export async function listAdminProducts(
  q: string,
  { page, limit }: { page: number; limit: number },
  state: ProductState = "all",
) {
  const pattern = `%${q.replace(/[\\%_]/g, "\\$&")}%`;
  const where = `${STATE_CONDITIONS[state]} AND ($1 = '%%' OR p.search_text ILIKE $1 OR p.slug ILIKE $1
    OR EXISTS (SELECT 1 FROM product_variants
               WHERE product_id = p.id AND sku ILIKE $1))`;
  const [[{ total }], rows] = await Promise.all([
    query<{ total: number }>(
      `SELECT count(*) AS total FROM products p WHERE ${where}`,
      [pattern],
    ),
    query<
      Omit<AdminProductSummary, "name" | "categoryName"> & {
        nameRu: string;
        nameKy: string;
        categoryRu: string;
        categoryKy: string;
      }
    >(
      `SELECT p.id, p.slug, p.name_ru AS "nameRu", p.name_ky AS "nameKy",
              c.name_ru AS "categoryRu", c.name_ky AS "categoryKy",
              p.is_active AS "isActive", offer.min_price AS "minPrice",
              offer.stock AS "stockQuantity",
              (SELECT image_url FROM product_images WHERE product_id = p.id
               ORDER BY sort_order, id LIMIT 1) AS "imageUrl"
       FROM products p
       JOIN categories c ON c.id = p.category_id
       JOIN LATERAL (
         SELECT MIN(price) AS min_price,
                COALESCE(SUM(stock_quantity), 0) AS stock
         FROM product_variants WHERE product_id = p.id AND is_active
       ) offer ON true
       WHERE ${where}
       ORDER BY p.created_at DESC, p.id DESC
       LIMIT $2 OFFSET $3`,
      [pattern, limit, (page - 1) * limit],
    ),
  ]);

  return {
    items: rows.map(
      ({ nameRu, nameKy, categoryRu, categoryKy, ...row }) =>
        ({
          ...row,
          name: { ru: nameRu, ky: nameKy },
          categoryName: { ru: categoryRu, ky: categoryKy },
        }) satisfies AdminProductSummary,
    ),
    page,
    limit,
    total,
  };
}

export async function getEditableProduct(id: number): Promise<EditableProduct> {
  const [product] = await query<
    Omit<EditableProduct, "name" | "description" | "variants" | "images"> & {
      nameRu: string;
      nameKy: string;
      descriptionRu: string;
      descriptionKy: string;
    }
  >(
    `SELECT id, category_id AS "categoryId", slug, material,
            name_ru AS "nameRu", name_ky AS "nameKy",
            description_ru AS "descriptionRu",
            description_ky AS "descriptionKy",
            width_cm AS "widthCm", height_cm AS "heightCm",
            depth_cm AS "depthCm", is_featured AS "isFeatured",
            is_active AS "isActive"
     FROM products WHERE id = $1`,
    [id],
  );

  if (!product) {
    throw productNotFound();
  }

  const [variants, images] = await Promise.all([
    query<EditableVariant>(
      `SELECT id, sku, color, price, compare_at_price AS "compareAtPrice",
              stock_quantity AS "stockQuantity", is_active AS "isActive"
       FROM product_variants WHERE product_id = $1 ORDER BY id`,
      [id],
    ),
    query<ProductImage>(
      `SELECT id, image_url AS url, variant_id AS "variantId"
       FROM product_images WHERE product_id = $1 ORDER BY sort_order, id`,
      [id],
    ),
  ]);
  const { nameRu, nameKy, descriptionRu, descriptionKy, ...fields } = product;

  return {
    ...fields,
    name: { ru: nameRu, ky: nameKy },
    description: { ru: descriptionRu, ky: descriptionKy },
    variants,
    images,
  };
}

export function createProduct(input: ProductInput): Promise<{ id: number }> {
  return saveProduct(async (client) => {
    const { rows } = await client.query<{ id: number }>(
      `INSERT INTO products (
         category_id, slug, name_ru, name_ky, description_ru, description_ky,
         material, width_cm, height_cm, depth_cm, is_featured, is_active
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       RETURNING id`,
      productValues(input),
    );
    await insertVariants(client, rows[0].id, input.variants);
    return rows[0];
  });
}

export function updateProduct(
  id: number,
  input: ProductInput,
): Promise<{ id: number }> {
  return saveProduct(async (client) => {
    const { rowCount } = await client.query(
      `UPDATE products SET
         category_id = $1, slug = $2, name_ru = $3, name_ky = $4,
         description_ru = $5, description_ky = $6, material = $7,
         width_cm = $8, height_cm = $9, depth_cm = $10,
         is_featured = $11, is_active = $12, updated_at = now()
       WHERE id = $13`,
      [...productValues(input), id],
    );
    if (!rowCount) {
      throw productNotFound();
    }
    await syncVariants(client, id, input.variants);
    return { id };
  });
}

/** Orders refer to products, so a product is hidden and not deleted. */
export async function archiveProduct(id: number): Promise<void> {
  const rows = await query(
    `UPDATE products SET is_active = false, updated_at = now()
     WHERE id = $1 RETURNING id`,
    [id],
  );
  if (rows.length === 0) {
    throw productNotFound();
  }
  revalidateCatalog();
}

function productNotFound() {
  return new AppError("not_found", 404, "Товар не найден");
}

function productValues(input: ProductInput): unknown[] {
  return [
    input.categoryId,
    input.slug,
    input.name.ru,
    input.name.ky,
    input.description.ru,
    input.description.ky,
    input.material,
    input.widthCm,
    input.heightCm,
    input.depthCm,
    input.isFeatured,
    input.isActive,
  ];
}

async function saveProduct(
  save: (client: PoolClient) => Promise<{ id: number }>,
): Promise<{ id: number }> {
  try {
    const saved = await withTransaction(save);
    revalidateCatalog();
    return saved;
  } catch (error) {
    const constraint = getUniqueViolation(error);
    if (constraint === "products_slug_key") {
      throw new AppError("slug_taken", 409, "Такой адрес уже занят", {
        slug: ["slug_taken"],
      });
    }
    if (constraint === "product_variants_sku_key") {
      throw new AppError("sku_taken", 409, "Такой артикул уже есть");
    }
    if (isReferencedError(error)) {
      throw new AppError("invalid_category", 409, "Категория не найдена", {
        categoryId: ["required"],
      });
    }
    throw error;
  }
}

async function insertVariants(
  client: PoolClient,
  productId: number,
  variants: VariantInput[],
) {
  for (const variant of variants) {
    await client.query(
      `INSERT INTO product_variants (
         product_id, sku, color, price, compare_at_price, stock_quantity,
         is_active
       ) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        productId,
        variant.sku,
        variant.color,
        variant.price,
        variant.compareAtPrice,
        variant.stockQuantity,
        variant.isActive,
      ],
    );
  }
}

async function syncVariants(
  client: PoolClient,
  productId: number,
  variants: VariantInput[],
) {
  // The same order of locks as in orders: by id.
  const { rows } = await client.query<{ id: number }>(
    `SELECT id FROM product_variants WHERE product_id = $1
     ORDER BY id FOR UPDATE`,
    [productId],
  );
  const currentIds = rows.map((row) => row.id);
  const kept = variants.filter((variant) => variant.id !== undefined);

  if (kept.some(({ id }) => !currentIds.includes(id as number))) {
    throw new AppError("variants_changed", 409, "Варианты уже изменились");
  }

  await removeVariants(
    client,
    currentIds.filter((id) => !kept.some((variant) => variant.id === id)),
  );
  for (const variant of kept) {
    await updateVariant(client, variant);
  }
  await insertVariants(
    client,
    productId,
    variants.filter((variant) => variant.id === undefined),
  );
}

async function removeVariants(client: PoolClient, ids: number[]) {
  await client.query(
    `UPDATE product_variants SET is_active = false WHERE id = ANY($1::bigint[])`,
    [ids],
  );
  await client.query(
    `DELETE FROM product_variants v WHERE id = ANY($1::bigint[])
     AND NOT EXISTS (SELECT 1 FROM order_items WHERE variant_id = v.id)`,
    [ids],
  );
}

async function updateVariant(client: PoolClient, variant: VariantInput) {
  const { rowCount } = await client.query(
    `UPDATE product_variants SET
       sku = $2, color = $3, price = $4, compare_at_price = $5,
       stock_quantity = stock_quantity + $6, is_active = $7
     WHERE id = $1 AND stock_quantity + $6 >= 0`,
    [
      variant.id,
      variant.sku,
      variant.color,
      variant.price,
      variant.compareAtPrice,
      variant.stockQuantity - variant.knownStockQuantity,
      variant.isActive,
    ],
  );
  if (!rowCount) {
    throw new AppError("stock_changed", 409, "Остаток изменился");
  }
}
