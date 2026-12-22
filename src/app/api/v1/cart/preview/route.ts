import { readJson, routeHandler } from "@/lib/http/route-handler";
import { describeCart } from "@/modules/cart/cart";
import { cartItemsSchema } from "@/modules/cart/schemas";

/** Prices and stock for a guest cart. Nothing is saved. */
export const POST = routeHandler(async (request) => {
  const { items } = await readJson(request, cartItemsSchema);
  return Response.json(await describeCart(items));
});
