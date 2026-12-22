import { requireUser } from "@/lib/auth/access";
import { readJson, routeHandler } from "@/lib/http/route-handler";
import { mergeCart } from "@/modules/cart/cart";
import { cartItemsSchema } from "@/modules/cart/schemas";

export const POST = routeHandler(async (request) => {
  const user = await requireUser();
  const { items } = await readJson(request, cartItemsSchema);
  return Response.json(await mergeCart(user.id, items));
});
