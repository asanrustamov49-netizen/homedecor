import { routeHandler } from "@/lib/http/route-handler";
import { listCategories } from "@/modules/catalog/categories";

export const GET = routeHandler(async () =>
  Response.json({ items: await listCategories() }),
);
