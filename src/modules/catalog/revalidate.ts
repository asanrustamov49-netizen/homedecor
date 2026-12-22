import "server-only";
import { revalidateTag } from "next/cache";
import { CATALOG_TAG } from "./categories";

/** The next visitor sees the change at once, not after the cache expires. */
export function revalidateCatalog() {
  revalidateTag(CATALOG_TAG, { expire: 0 });
}
