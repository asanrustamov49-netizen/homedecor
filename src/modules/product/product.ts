import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { query } from "@/lib/db";
import type { LocalizedText } from "@/lib/i18n/localized";
import type { Color, Material } from "@/modules/catalog/attributes";
import { CATALOG_TAG } from "@/modules/catalog/categories";
import { slugSchema } from "@/modules/catalog/filters";

export type ProductImage = {
  id: number;
  url: string;
  variantId: number | null;
};

export type ProductContent = {
  id: number;
  slug: string;
  name: LocalizedText;
  description: LocalizedText;
  category: { slug: string; name: LocalizedText };
  material: Material;
  widthCm: number | null;
  heightCm: number | null;
  depthCm: number | null;
  images: ProductImage[];
};

export type ProductVariant = {
  id: number;
  sku: string;
  color: Color;
  price: number;
  compareAtPrice: number | null;
  stockQuantity: number;
};

export type Product = ProductContent & { variants: ProductVariant[] };

type ProductRow = {
  id: number;
  slug: string;
  name_ru: string;
  name_ky: string;
  description_ru: string;
  description_ky: string;
  category_slug: string;
  category_name_ru: string;
  category_name_ky: string;
  material: Material;
  width_cm: number | null;
  height_cm: number | null;
  depth_cm: number | null;
};

/** Text and photos. Prices and stock are never cached: see listVariants. */
export async function getProductContent(
  slug: string,
): Promise<ProductContent | null> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");

  if (!slugSchema.safeParse(slug).success) {
    return null;
  }

  const [row] = await query<ProductRow>(
    `
      SELECT p.id, p.slug, p.name_ru, p.name_ky,
             p.description_ru, p.description_ky, p.material,
             p.width_cm, p.height_cm, p.depth_cm,
             c.slug AS category_slug,
             c.name_ru AS category_name_ru, c.name_ky AS category_name_ky
      FROM products p
      JOIN categories c ON c.id = p.category_id AND c.is_active
      WHERE p.slug = $1 AND p.is_active
    `,
    [slug],
  );

  if (!row) {
    return null;
  }

  const images = await query<ProductImage>(
    `
      SELECT id, image_url AS url, variant_id AS "variantId"
      FROM product_images
      WHERE product_id = $1
      ORDER BY sort_order, id
    `,
    [row.id],
  );

  return {
    id: row.id,
    slug: row.slug,
    name: { ru: row.name_ru, ky: row.name_ky },
    description: { ru: row.description_ru, ky: row.description_ky },
    category: {
      slug: row.category_slug,
      name: { ru: row.category_name_ru, ky: row.category_name_ky },
    },
    material: row.material,
    widthCm: row.width_cm,
    heightCm: row.height_cm,
    depthCm: row.depth_cm,
    images,
  };
}

export function listVariants(productId: number): Promise<ProductVariant[]> {
  return query<ProductVariant>(
    `
      SELECT id, sku, color, price,
             compare_at_price AS "compareAtPrice",
             stock_quantity AS "stockQuantity"
      FROM product_variants
      WHERE product_id = $1 AND is_active
      ORDER BY id
    `,
    [productId],
  );
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const content = await getProductContent(slug);

  if (!content) {
    return null;
  }

  const variants = await listVariants(content.id);
  return variants.length > 0 ? { ...content, variants } : null;
}

/** Addresses of all visible products, for the sitemap. */
export async function listProductSlugs(): Promise<string[]> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");

  const rows = await query<{ slug: string }>(`
    SELECT p.slug FROM products p
    JOIN categories c ON c.id = p.category_id AND c.is_active
    WHERE p.is_active AND EXISTS (
      SELECT 1 FROM product_variants WHERE product_id = p.id AND is_active
    )
    ORDER BY p.id
  `);
  return rows.map((row) => row.slug);
}
