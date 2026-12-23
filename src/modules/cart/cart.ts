import "server-only";
import { query } from "@/lib/db";
import { AppError } from "@/lib/http/app-error";
import type { LocalizedText } from "@/lib/i18n/localized";
import type { Color } from "@/modules/catalog/attributes";
import { MAX_QUANTITY } from "./limits";
import type { CartItem } from "./schemas";

export type CartLine = CartItem & {
  slug: string;
  name: LocalizedText;
  color: Color;
  imageUrl: string | null;
  /** The current price of one piece, in tyiyn. */
  price: number;
  /** How many can be ordered now. 0 means the line cannot be ordered. */
  maxQuantity: number;
};

export type Cart = {
  items: CartLine[];
  /** Pieces in the cart, including unavailable ones. */
  count: number;
  /** The sum of lines that can be ordered. */
  subtotal: number;
};

const SELLABLE_VARIANTS = `
  product_variants v
  JOIN products p ON p.id = v.product_id AND p.is_active
  JOIN categories c ON c.id = p.category_id AND c.is_active
`;

type CartLineRow = Omit<CartLine, "name"> & {
  nameRu: string;
  nameKy: string;
};

/** Reads current prices and stock. Unknown variants are skipped. */
export async function describeCart(items: CartItem[]): Promise<Cart> {
  const rows = await query<CartLineRow>(
    `SELECT v.id AS "variantId", item.quantity::int AS quantity,
            p.slug, p.name_ru AS "nameRu", p.name_ky AS "nameKy",
            v.color, v.price, image.image_url AS "imageUrl",
            CASE WHEN v.is_active AND p.is_active AND c.is_active
              THEN LEAST(v.stock_quantity, $3) ELSE 0 END AS "maxQuantity"
     FROM unnest($1::bigint[], $2::int[]) WITH ORDINALITY
       AS item (variant_id, quantity, position)
     JOIN product_variants v ON v.id = item.variant_id
     JOIN products p ON p.id = v.product_id
     JOIN categories c ON c.id = p.category_id
     LEFT JOIN LATERAL (
       SELECT image_url FROM product_images
       WHERE product_id = p.id AND (variant_id IS NULL OR variant_id = v.id)
       ORDER BY variant_id NULLS LAST, sort_order, id
       LIMIT 1
     ) image ON true
     ORDER BY item.position`,
    [
      items.map((item) => item.variantId),
      items.map((item) => item.quantity),
      MAX_QUANTITY,
    ],
  );
  const lines = rows.map(({ nameRu, nameKy, ...line }) => ({
    ...line,
    name: { ru: nameRu, ky: nameKy },
  }));

  return {
    items: lines,
    count: lines.reduce((sum, line) => sum + line.quantity, 0),
    subtotal: lines
      .filter((line) => line.quantity <= line.maxQuantity)
      .reduce((sum, line) => sum + line.price * line.quantity, 0),
  };
}

export async function getCart(userId: number): Promise<Cart> {
  const items = await query<CartItem>(
    `SELECT variant_id AS "variantId", quantity FROM cart_items
     WHERE user_id = $1 ORDER BY created_at, variant_id`,
    [userId],
  );
  return describeCart(items);
}

function assertChanged(rows: unknown[]) {
  if (rows.length === 0) {
    throw new AppError("not_enough_stock", 409, "Столько товара нет в наличии");
  }
}

/** Adds pieces to those already in the cart, but not more than the stock. */
export async function addToCart(
  userId: number,
  { variantId, quantity }: CartItem,
): Promise<Cart> {
  assertChanged(
    await query(
      `INSERT INTO cart_items (user_id, variant_id, quantity)
       SELECT $1, v.id, $3 FROM ${SELLABLE_VARIANTS}
       WHERE v.id = $2 AND v.is_active AND $3 <= v.stock_quantity
       ON CONFLICT (user_id, variant_id) DO UPDATE
         SET quantity = cart_items.quantity + EXCLUDED.quantity
         WHERE cart_items.quantity + EXCLUDED.quantity <= LEAST($4, (
           SELECT stock_quantity FROM product_variants WHERE id = $2
         ))
       RETURNING variant_id`,
      [userId, variantId, quantity, MAX_QUANTITY],
    ),
  );
  return getCart(userId);
}

export async function setCartQuantity(
  userId: number,
  { variantId, quantity }: CartItem,
): Promise<Cart> {
  assertChanged(
    await query(
      `UPDATE cart_items SET quantity = $3
       WHERE user_id = $1 AND variant_id = $2 AND EXISTS (
         SELECT 1 FROM ${SELLABLE_VARIANTS}
         WHERE v.id = $2 AND v.is_active AND $3 <= v.stock_quantity
       )
       RETURNING variant_id`,
      [userId, variantId, quantity],
    ),
  );
  return getCart(userId);
}

export async function removeFromCart(
  userId: number,
  variantId: number,
): Promise<Cart> {
  await query("DELETE FROM cart_items WHERE user_id = $1 AND variant_id = $2", [
    userId,
    variantId,
  ]);
  return getCart(userId);
}

/** Adds a guest cart. Quantities are summed and cut down to the stock. */
export async function mergeCart(
  userId: number,
  items: CartItem[],
): Promise<Cart> {
  await query(
    `INSERT INTO cart_items (user_id, variant_id, quantity)
     SELECT $1, v.id, LEAST(item.quantity, v.stock_quantity, $4)
     FROM (
       SELECT variant_id, SUM(quantity) AS quantity
       FROM unnest($2::bigint[], $3::int[]) AS line (variant_id, quantity)
       GROUP BY variant_id
     ) item
     JOIN (${SELLABLE_VARIANTS}) ON v.id = item.variant_id
     WHERE v.is_active AND v.stock_quantity > 0
     ORDER BY v.id
     ON CONFLICT (user_id, variant_id) DO UPDATE
       SET quantity = LEAST(
         cart_items.quantity + EXCLUDED.quantity,
         GREATEST(cart_items.quantity, (
           SELECT LEAST(stock_quantity, $4) FROM product_variants
           WHERE id = EXCLUDED.variant_id
         ))
       )`,
    [
      userId,
      items.map((item) => item.variantId),
      items.map((item) => item.quantity),
      MAX_QUANTITY,
    ],
  );
  return getCart(userId);
}
