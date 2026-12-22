import { requireUser } from "@/lib/auth/access";
import { parseId } from "@/lib/http/params";
import { readJson, routeHandler } from "@/lib/http/route-handler";
import { removeFromCart, setCartQuantity } from "@/modules/cart/cart";
import { cartQuantitySchema } from "@/modules/cart/schemas";

type Context = RouteContext<"/api/v1/cart/[variantId]">;

export const PATCH = routeHandler<Context>(async (request, { params }) => {
  const user = await requireUser();
  const variantId = parseId((await params).variantId);
  const { quantity } = await readJson(request, cartQuantitySchema);
  return Response.json(await setCartQuantity(user.id, { variantId, quantity }));
});

export const DELETE = routeHandler<Context>(async (_request, { params }) => {
  const user = await requireUser();
  const variantId = parseId((await params).variantId);
  return Response.json(await removeFromCart(user.id, variantId));
});
