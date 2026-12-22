import { requireUser } from "@/lib/auth/access";
import { readJson, routeHandler } from "@/lib/http/route-handler";
import { addToCart, getCart } from "@/modules/cart/cart";
import { cartItemSchema } from "@/modules/cart/schemas";

export const GET = routeHandler(async () => {
  const user = await requireUser();
  return Response.json(await getCart(user.id));
});

export const POST = routeHandler(async (request) => {
  const user = await requireUser();
  const item = await readJson(request, cartItemSchema);
  return Response.json(await addToCart(user.id, item));
});
