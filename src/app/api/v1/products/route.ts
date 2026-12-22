import { routeHandler } from "@/lib/http/route-handler";
import { parseFilters, toRawSearchParams } from "@/modules/catalog/filters";
import { listProducts } from "@/modules/catalog/products";

export const GET = routeHandler(async (request) => {
  const { searchParams } = new URL(request.url);
  return Response.json(
    await listProducts(parseFilters(toRawSearchParams(searchParams))),
  );
});
