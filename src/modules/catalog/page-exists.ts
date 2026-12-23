import "server-only";
import { query } from "@/lib/db";

const REFRESH_AFTER_MS = 5 * 60 * 1000;

let known: { paths: Set<string>; loadedAt: number } | undefined;
let loading: Promise<Set<string>> | undefined;

async function loadPaths(): Promise<Set<string>> {
  const rows = await query<{ path: string }>(`
    SELECT '/catalog/' || slug AS path FROM categories WHERE is_active
    UNION ALL
    SELECT '/product/' || p.slug FROM products p
    JOIN categories c ON c.id = p.category_id AND c.is_active
    WHERE p.is_active AND EXISTS (
      SELECT 1 FROM product_variants WHERE product_id = p.id AND is_active
    )
  `);
  const paths = new Set(rows.map((row) => row.path));
  known = { paths, loadedAt: Date.now() };
  return paths;
}

/**
 * Whether a "/product/…" or "/catalog/…" page can be shown. An unknown path is
 * always looked up again: the product may have been added a moment ago.
 */
export async function pageExists(path: string): Promise<boolean> {
  if (
    known?.paths.has(path) &&
    Date.now() - known.loadedAt < REFRESH_AFTER_MS
  ) {
    return true;
  }

  loading ??= loadPaths().finally(() => {
    loading = undefined;
  });

  return (await loading).has(path);
}
