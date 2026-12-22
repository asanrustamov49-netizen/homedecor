import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { query } from "@/lib/db";
import type { LocalizedText } from "@/lib/i18n/localized";
import { slugSchema } from "./filters";

export const CATALOG_TAG = "catalog";

export type Category = {
  id: number;
  parentId: number | null;
  slug: string;
  name: LocalizedText;
  description: LocalizedText;
  imageUrl: string | null;
};

type CategoryRow = {
  id: number;
  parent_id: number | null;
  slug: string;
  name_ru: string;
  name_ky: string;
  description_ru: string;
  description_ky: string;
  image_url: string | null;
};

export async function listCategories(): Promise<Category[]> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");

  const rows = await query<CategoryRow>(`
    SELECT id, parent_id, slug, name_ru, name_ky,
           description_ru, description_ky, image_url
    FROM categories
    WHERE is_active
    ORDER BY sort_order, id
  `);

  return rows.map((row) => ({
    id: row.id,
    parentId: row.parent_id,
    slug: row.slug,
    name: { ru: row.name_ru, ky: row.name_ky },
    description: { ru: row.description_ru, ky: row.description_ky },
    imageUrl: row.image_url,
  }));
}

export async function getCategoryBySlug(
  slug: string,
): Promise<Category | undefined> {
  if (!slugSchema.safeParse(slug).success) {
    return undefined;
  }

  const categories = await listCategories();
  return categories.find((category) => category.slug === slug);
}
