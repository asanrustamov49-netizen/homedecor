import { Client } from "pg";
import { categories, products } from "./seeds/catalog.mts";

const TYIYN_IN_SOM = 100;

function photoUrl(photoId: string, crop = "") {
  return `https://images.unsplash.com/photo-${photoId}?fm=jpg&q=80&w=1600&h=1200&fit=crop${crop}`;
}

const DETAIL_CROP = "&crop=focalpoint&fp-x=0.5&fp-y=0.55&fp-z=1.9";

if (process.env.NODE_ENV === "production" || process.env.VERCEL) {
  throw new Error("Demo data must not be written to production");
}

const connectionString = process.env.DATABASE_URL_UNPOOLED;

if (!connectionString) {
  throw new Error("DATABASE_URL_UNPOOLED is not set. See .env.example.");
}

const client = new Client({ connectionString });
await client.connect();

try {
  await client.query("BEGIN");

  for (const [index, category] of categories.entries()) {
    await client.query(
      `INSERT INTO categories
         (slug, name_ru, name_ky, description_ru, description_ky, image_url, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (slug) DO NOTHING`,
      [
        category.slug,
        ...category.name,
        ...category.description,
        photoUrl(category.photo),
        index,
      ],
    );
  }

  let created = 0;

  for (const product of products) {
    const inserted = await client.query<{ id: string }>(
      `INSERT INTO products
         (category_id, slug, name_ru, name_ky, description_ru, description_ky,
          material, width_cm, height_cm, depth_cm, is_featured)
       SELECT id, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11
       FROM categories WHERE slug = $1
       ON CONFLICT (slug) DO NOTHING
       RETURNING id`,
      [
        product.category,
        product.slug,
        ...product.name,
        ...product.description,
        product.material,
        ...product.size,
        product.featured ?? false,
      ],
    );

    if (inserted.rowCount === 0) {
      continue;
    }

    created += 1;
    const productId = inserted.rows[0].id;

    for (const [color, soms, stock] of product.variants) {
      await client.query(
        `INSERT INTO product_variants (product_id, sku, color, price, stock_quantity)
         VALUES ($1, $2, $3, $4, $5)`,
        [
          productId,
          `${product.slug}-${color}`.toUpperCase(),
          color,
          soms * TYIYN_IN_SOM,
          stock,
        ],
      );
    }

    await client.query(
      `INSERT INTO product_images (product_id, image_url, sort_order)
       VALUES ($1, $2, 0), ($1, $3, 1)`,
      [
        productId,
        photoUrl(product.photo),
        photoUrl(product.photo, DETAIL_CROP),
      ],
    );
  }

  await client.query("COMMIT");
  console.log(`Demo products added: ${created}`);
} catch (error) {
  await client.query("ROLLBACK");
  throw error;
} finally {
  await client.end();
}
