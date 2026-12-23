import "server-only";
import type { PoolClient } from "pg";
import { query, withTransaction } from "@/lib/db";
import { getUniqueViolation, isReferencedError } from "@/lib/db/errors";
import { AppError } from "@/lib/http/app-error";
import type { CategoryInput } from "./admin-schemas";
import { revalidateCatalog } from "./revalidate";

export type AdminCategory = CategoryInput & {
  id: number;
  productCount: number;
  /** Its own photo or the photo of one of its products. */
  imageUrl: string | null;
};

type CategoryRow = Omit<AdminCategory, "name" | "description"> & {
  nameRu: string;
  nameKy: string;
  descriptionRu: string;
  descriptionKy: string;
};

/** All categories, hidden ones too. */
export async function listAllCategories(): Promise<AdminCategory[]> {
  const rows = await query<CategoryRow>(`
    SELECT id, slug, parent_id AS "parentId", sort_order AS "sortOrder",
           is_active AS "isActive", name_ru AS "nameRu", name_ky AS "nameKy",
           description_ru AS "descriptionRu", description_ky AS "descriptionKy",
           (SELECT count(*) FROM products WHERE category_id = c.id)
             AS "productCount",
           COALESCE(image_url, (
             SELECT i.image_url FROM product_images i
             JOIN products p ON p.id = i.product_id
             WHERE p.category_id = c.id AND p.is_active
             ORDER BY p.id, i.sort_order, i.id LIMIT 1
           )) AS "imageUrl"
    FROM categories c
    ORDER BY sort_order, id
  `);

  return rows.map(
    ({ nameRu, nameKy, descriptionRu, descriptionKy, ...category }) => ({
      ...category,
      name: { ru: nameRu, ky: nameKy },
      description: { ru: descriptionRu, ky: descriptionKy },
    }),
  );
}

export function createCategory(input: CategoryInput): Promise<{ id: number }> {
  return saveCategory(input, async (client, values) => {
    const { rows } = await client.query<{ id: number }>(
      `INSERT INTO categories (
         slug, parent_id, name_ru, name_ky, description_ru, description_ky,
         sort_order, is_active
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id`,
      values,
    );
    return rows[0];
  });
}

export function updateCategory(
  id: number,
  input: CategoryInput,
): Promise<{ id: number }> {
  return saveCategory(input, async (client, values) => {
    await assertNoCycle(client, id, input.parentId);
    const { rows } = await client.query<{ id: number }>(
      `UPDATE categories SET
         slug = $1, parent_id = $2, name_ru = $3, name_ky = $4,
         description_ru = $5, description_ky = $6, sort_order = $7,
         is_active = $8
       WHERE id = $9
       RETURNING id`,
      [...values, id],
    );
    return rows[0];
  });
}

export async function deleteCategory(id: number): Promise<void> {
  try {
    const rows = await query(
      "DELETE FROM categories WHERE id = $1 RETURNING id",
      [id],
    );
    if (rows.length === 0) {
      throw categoryNotFound();
    }
  } catch (error) {
    if (isReferencedError(error)) {
      throw new AppError(
        "category_in_use",
        409,
        "В категории есть товары или подкатегории",
      );
    }
    throw error;
  }
  revalidateCatalog();
}

async function saveCategory(
  input: CategoryInput,
  save: (
    client: PoolClient,
    values: unknown[],
  ) => Promise<{ id: number } | undefined>,
): Promise<{ id: number }> {
  try {
    const saved = await withTransaction(async (client) => {
      // Two parallel moves could form a loop that neither of them sees.
      await client.query("LOCK TABLE categories IN SHARE ROW EXCLUSIVE MODE");
      if (input.parentId !== null) {
        await assertParentExists(client, input.parentId);
      }
      return save(client, [
        input.slug,
        input.parentId,
        input.name.ru,
        input.name.ky,
        input.description.ru,
        input.description.ky,
        input.sortOrder,
        input.isActive,
      ]);
    });
    if (!saved) {
      throw categoryNotFound();
    }
    revalidateCatalog();
    return saved;
  } catch (error) {
    if (getUniqueViolation(error)) {
      throw new AppError("slug_taken", 409, "Такой адрес уже занят", {
        slug: ["slug_taken"],
      });
    }
    throw error;
  }
}

function categoryNotFound() {
  return new AppError("not_found", 404, "Категория не найдена");
}

function invalidParent() {
  return new AppError("invalid_parent", 409, "Недопустимый родитель", {
    parentId: ["invalid_parent"],
  });
}

async function assertParentExists(client: PoolClient, parentId: number) {
  const { rowCount } = await client.query(
    "SELECT 1 FROM categories WHERE id = $1",
    [parentId],
  );
  if (!rowCount) {
    throw invalidParent();
  }
}

/** A category cannot be placed into itself or into its own descendant. */
async function assertNoCycle(
  client: PoolClient,
  id: number,
  parentId: number | null,
) {
  const { rowCount } = await client.query(
    `WITH RECURSIVE ancestors AS (
       SELECT id, parent_id FROM categories WHERE id = $2
       UNION
       SELECT c.id, c.parent_id FROM categories c
       JOIN ancestors a ON c.id = a.parent_id
     )
     SELECT 1 FROM ancestors WHERE id = $1`,
    [id, parentId],
  );
  if (rowCount) {
    throw invalidParent();
  }
}
