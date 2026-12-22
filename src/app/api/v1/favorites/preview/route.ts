import { readJson, routeHandler } from "@/lib/http/route-handler";
import { describeFavorites } from "@/modules/favorites/favorites";
import { productIdsSchema } from "@/modules/favorites/schemas";

/** Products for favorites of a guest. Nothing is saved. */
export const POST = routeHandler(async (request) => {
  const { productIds } = await readJson(request, productIdsSchema);
  return Response.json(await describeFavorites(productIds));
});
