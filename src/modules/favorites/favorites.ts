import "server-only";
import { query } from "@/lib/db";
import {
  listProductsByIds,
  type ProductCard,
} from "@/modules/catalog/products";

export type Favorites = {
  productIds: number[];
  /** Products that are still on sale. */
  items: ProductCard[];
};

export async function describeFavorites(
  productIds: number[],
): Promise<Favorites> {
  return { productIds, items: await listProductsByIds(productIds) };
}

export async function getFavorites(userId: number): Promise<Favorites> {
  const rows = await query<{ productId: number }>(
    `SELECT product_id AS "productId" FROM favorites
     WHERE user_id = $1 ORDER BY created_at DESC, product_id DESC`,
    [userId],
  );
  return describeFavorites(rows.map((row) => row.productId));
}

/** Products that are already saved or do not exist are skipped. */
export async function addFavorites(
  userId: number,
  productIds: number[],
): Promise<void> {
  await query(
    `INSERT INTO favorites (user_id, product_id)
     SELECT $1, id FROM products WHERE id = ANY($2::bigint[])
     ON CONFLICT DO NOTHING`,
    [userId, productIds],
  );
}

export async function removeFavorite(
  userId: number,
  productId: number,
): Promise<void> {
  await query("DELETE FROM favorites WHERE user_id = $1 AND product_id = $2", [
    userId,
    productId,
  ]);
}
