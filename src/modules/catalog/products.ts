import "server-only";
import { query } from "@/lib/db";
import type { LocalizedText } from "@/lib/i18n/localized";
import type { Color, Material } from "./attributes";
import type { CatalogFilters } from "./filters";

export type ProductCard = {
  id: number;
  slug: string;
  name: LocalizedText;
  /** The lowest price among active variants, in tyiyn. */
  price: number;
  hasPriceRange: boolean;
  inStock: boolean;
  imageUrl: string | null;
};

export type ProductPage = {
  items: ProductCard[];
  page: number;
  limit: number;
  total: number;
};

type ProductCardRow = {
  id: number;
  slug: string;
  name_ru: string;
  name_ky: string;
  min_price: number;
  max_price: number;
  in_stock: boolean;
  image_url: string | null;
};

const VISIBLE_PRODUCTS = `
  FROM products p
  JOIN categories c ON c.id = p.category_id AND c.is_active
  JOIN LATERAL (
    SELECT MIN(price) AS min_price,
           MAX(price) AS max_price,
           BOOL_OR(stock_quantity > 0) AS in_stock
    FROM product_variants
    WHERE product_id = p.id AND is_active
    HAVING COUNT(*) > 0
  ) offer ON true
`;

const SORT_SQL: Record<CatalogFilters["sort"], string> = {
  featured: "p.is_featured DESC, p.created_at DESC, p.id DESC",
  newest: "p.created_at DESC, p.id DESC",
  price_asc: "offer.min_price, p.id",
  price_desc: "offer.min_price DESC, p.id",
};

async function selectCards(
  where: string,
  params: unknown[],
  tail: string,
): Promise<ProductCard[]> {
  const rows = await query<ProductCardRow>(
    `
      SELECT p.id, p.slug, p.name_ru, p.name_ky,
             offer.min_price, offer.max_price, offer.in_stock, image.image_url
      ${VISIBLE_PRODUCTS}
      LEFT JOIN LATERAL (
        SELECT image_url FROM product_images
        WHERE product_id = p.id
        ORDER BY sort_order, id
        LIMIT 1
      ) image ON true
      WHERE p.is_active AND ${where}
      ${tail}
    `,
    params,
  );

  return rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    name: { ru: row.name_ru, ky: row.name_ky },
    price: row.min_price,
    hasPriceRange: row.max_price > row.min_price,
    inStock: row.in_stock,
    imageUrl: row.image_url,
  }));
}

function escapeLike(text: string) {
  return text.replace(/[\\%_]/g, "\\$&");
}

function buildConditions(filters: CatalogFilters) {
  const params: unknown[] = [];
  const conditions = ["true"];
  const bind = (value: unknown) => `$${params.push(value)}`;

  if (filters.category) {
    conditions.push(`p.category_id IN (
      WITH RECURSIVE tree AS (
        SELECT id FROM categories WHERE slug = ${bind(filters.category)}
        UNION
        SELECT child.id FROM categories child JOIN tree ON child.parent_id = tree.id
      )
      SELECT id FROM tree
    )`);
  }
  if (filters.q) {
    conditions.push(
      `p.search_text ILIKE ${bind(`%${escapeLike(filters.q)}%`)}`,
    );
  }
  if (filters.priceMin !== undefined) {
    conditions.push(`offer.min_price >= ${bind(filters.priceMin)}`);
  }
  if (filters.priceMax !== undefined) {
    conditions.push(`offer.min_price <= ${bind(filters.priceMax)}`);
  }
  if (filters.material.length > 0) {
    conditions.push(`p.material = ANY(${bind(filters.material)})`);
  }
  if (filters.color.length > 0) {
    // "Black" and "in stock" together mean that the black variant is in stock.
    conditions.push(`EXISTS (
      SELECT 1 FROM product_variants v
      WHERE v.product_id = p.id AND v.is_active
        AND v.color = ANY(${bind(filters.color)})
        ${filters.inStock ? "AND v.stock_quantity > 0" : ""}
    )`);
  } else if (filters.inStock) {
    conditions.push("offer.in_stock");
  }

  return { where: conditions.join(" AND "), params };
}

export async function listProducts(
  filters: CatalogFilters,
): Promise<ProductPage> {
  const { page, limit } = filters;
  const { where, params } = buildConditions(filters);

  const [items, [{ total }]] = await Promise.all([
    selectCards(
      where,
      [...params, limit, (page - 1) * limit],
      `ORDER BY ${SORT_SQL[filters.sort]}
       LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
    ),
    query<{ total: number }>(
      `SELECT COUNT(*) AS total ${VISIBLE_PRODUCTS} WHERE p.is_active AND ${where}`,
      params,
    ),
  ]);

  return { items, page, limit, total };
}

export function listFeaturedProducts(limit: number): Promise<ProductCard[]> {
  return selectCards(
    "p.is_featured",
    [limit],
    `ORDER BY ${SORT_SQL.featured} LIMIT $1`,
  );
}

export function listRelatedProducts(
  productId: number,
  limit: number,
): Promise<ProductCard[]> {
  return selectCards(
    `p.id <> $1
     AND p.category_id = (SELECT category_id FROM products WHERE id = $1)`,
    [productId, limit],
    "ORDER BY offer.in_stock DESC, p.is_featured DESC, p.id LIMIT $2",
  );
}

export function listProductsByIds(ids: number[]): Promise<ProductCard[]> {
  return selectCards(
    "p.id = ANY($1)",
    [ids],
    "ORDER BY array_position($1::bigint[], p.id)",
  );
}

export type FilterOptions = { materials: Material[]; colors: Color[] };

/** Only the attributes that visible products have. */
export async function listFilterOptions(): Promise<FilterOptions> {
  const [row] = await query<FilterOptions>(`
    SELECT COALESCE(array_agg(DISTINCT p.material), '{}') AS materials,
           COALESCE(array_agg(DISTINCT v.color), '{}') AS colors
    FROM products p
    JOIN categories c ON c.id = p.category_id AND c.is_active
    JOIN product_variants v ON v.product_id = p.id AND v.is_active
    WHERE p.is_active
  `);

  return row;
}
