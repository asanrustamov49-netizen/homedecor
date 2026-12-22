import { routeHandler } from "@/lib/http/route-handler";
import { parseFilters, toRawSearchParams } from "@/modules/catalog/filters";
import { listProducts } from "@/modules/catalog/products";

export const GET = routeHandler(async (request) => {
  const { searchParams } = new URL(request.url);
  const filters = parseFilters(toRawSearchParams(searchParams));

  if (!filters.q) {
    const { page, limit } = filters;
    return Response.json({ items: [], page, limit, total: 0 });
  }

  return Response.json(await listProducts(filters));
});
