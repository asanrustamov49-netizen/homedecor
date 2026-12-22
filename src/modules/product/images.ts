import "server-only";
import { query, withTransaction } from "@/lib/db";
import { isReferencedError } from "@/lib/db/errors";
import { AppError } from "@/lib/http/app-error";
import { getImageStorage } from "@/lib/storage";
import { detectImageType } from "@/lib/storage/image-type";
import { revalidateCatalog } from "@/modules/catalog/revalidate";
import { MAX_IMAGE_BYTES } from "./image-limits";
import type { ProductImage } from "./product";

const IMAGE_COLUMNS = `id, image_url AS url, variant_id AS "variantId"`;

export async function addProductImage(
  productId: number,
  file: File,
): Promise<ProductImage> {
  if (file.size > MAX_IMAGE_BYTES) {
    throw new AppError("image_too_large", 413, "Файл больше 4 МБ");
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  const extension = detectImageType(bytes);
  if (!extension) {
    throw new AppError(
      "image_type",
      415,
      "Нужен файл JPEG, PNG, WebP или AVIF",
    );
  }

  const storage = getImageStorage();
  const url = await storage.save(bytes, extension);

  try {
    const [image] = await query<ProductImage>(
      `INSERT INTO product_images (product_id, image_url, sort_order)
       SELECT $1, $2, COALESCE(MAX(sort_order) + 1, 0)
       FROM product_images WHERE product_id = $1
       RETURNING ${IMAGE_COLUMNS}`,
      [productId, url],
    );
    revalidateCatalog();
    return image;
  } catch (error) {
    await storage.remove(url);
    if (isReferencedError(error)) {
      throw new AppError("not_found", 404, "Товар не найден");
    }
    throw error;
  }
}

/** Unknown ids are ignored, photos that are not listed keep their place. */
export async function reorderImages(
  productId: number,
  imageIds: number[],
): Promise<void> {
  await query(
    `UPDATE product_images image SET sort_order = position.number - 1
     FROM unnest($2::bigint[]) WITH ORDINALITY AS position (id, number)
     WHERE image.id = position.id AND image.product_id = $1`,
    [productId, imageIds],
  );
  revalidateCatalog();
}

/** A photo without a variant is shown for all variants. */
export async function setImageVariant(
  imageId: number,
  variantId: number | null,
): Promise<ProductImage> {
  const [image] = await query<ProductImage>(
    `UPDATE product_images image SET variant_id = $2
     WHERE id = $1 AND ($2::bigint IS NULL OR EXISTS (
       SELECT 1 FROM product_variants
       WHERE id = $2 AND product_id = image.product_id
     ))
     RETURNING ${IMAGE_COLUMNS}`,
    [imageId, variantId],
  );
  if (!image) {
    throw new AppError("not_found", 404, "Фото или вариант не найдены");
  }
  revalidateCatalog();
  return image;
}

export async function deleteImage(imageId: number): Promise<void> {
  const unusedUrl = await withTransaction(async (client) => {
    const { rows } = await client.query<{ url: string }>(
      "DELETE FROM product_images WHERE id = $1 RETURNING image_url AS url",
      [imageId],
    );
    if (rows.length === 0) {
      throw new AppError("not_found", 404, "Фото не найдено");
    }

    // Old orders keep showing the photo they were made with.
    const { rowCount } = await client.query(
      `SELECT 1 FROM order_items WHERE image_url = $1
       UNION ALL
       SELECT 1 FROM product_images WHERE image_url = $1
       LIMIT 1`,
      [rows[0].url],
    );
    return rowCount ? null : rows[0].url;
  });

  revalidateCatalog();
  if (unusedUrl) {
    await getImageStorage().remove(unusedUrl);
  }
}
